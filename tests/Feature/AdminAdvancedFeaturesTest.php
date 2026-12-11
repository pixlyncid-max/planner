<?php

namespace Tests\Feature;

use App\Enums\AnnouncementLevel;
use App\Enums\BillingCycle;
use App\Enums\CouponType;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PlanCode;
use App\Enums\RegistrationTokenStatus;
use App\Enums\WorkspaceStatus;
use App\Features\Admin\BusinessSummary\Queries\BusinessMetricsQuery;
use App\Models\Announcement;
use App\Models\AppSetting;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\PlanPrice;
use App\Models\RegistrationToken;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AdminAdvancedFeaturesTest extends TestCase
{
    use RefreshDatabase;

    private function seedPlans(): array
    {
        $starter = Plan::query()->where('code', PlanCode::Starter->value)->first()
            ?? Plan::factory()->starter()->create();

        $pro = Plan::query()->where('code', PlanCode::Pro->value)->first()
            ?? Plan::factory()->create([
                'code' => PlanCode::Pro,
                'name' => 'Pro',
                'max_accounts' => 25,
                'max_contents' => 5000,
                'included_members' => 5,
                'can_add_members' => true,
                'member_pack_size' => 5,
                'sort_order' => 2,
                'is_active' => true,
            ]);

        PlanPrice::query()->updateOrCreate(
            ['plan_id' => $starter->id, 'billing_cycle' => BillingCycle::Monthly->value],
            ['price' => 100000, 'member_pack_price' => 0, 'is_active' => true],
        );
        PlanPrice::query()->updateOrCreate(
            ['plan_id' => $pro->id, 'billing_cycle' => BillingCycle::Yearly->value],
            ['price' => 1200000, 'member_pack_price' => 500000, 'is_active' => true],
        );

        return ['starter' => $starter, 'pro' => $pro];
    }

    public function test_non_admin_cannot_access_coupons_summary_announcements_or_settings(): void
    {
        $owner = User::factory()->create();

        $this->actingAs($owner)->get('/admin/coupons')->assertForbidden();
        $this->actingAs($owner)->post('/admin/coupons/apply', [])->assertForbidden();
        $this->actingAs($owner)->get('/admin/summary')->assertForbidden();
        $this->actingAs($owner)->get('/admin/announcements')->assertForbidden();
        $this->actingAs($owner)->get('/admin/settings')->assertForbidden();
        $this->actingAs($owner)->put('/admin/settings', [])->assertForbidden();
    }

    public function test_coupon_validation_rules_discount_calculation_and_free_days(): void
    {
        CarbonImmutable::setTestNow('2026-12-10 10:00:00');
        try {
            $plans = $this->seedPlans();
            $admin = User::factory()->admin()->create();
            $workspace = Workspace::factory()->create([
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'expires_on' => '2026-12-20',
            ]);

            // Expired coupon
            $expiredCoupon = Coupon::create([
                'code' => 'EXPIRED',
                'name' => 'Diskon Kedaluwarsa',
                'type' => CouponType::Fixed,
                'value' => 20000,
                'valid_until' => '2026-12-01',
                'one_per_workspace' => false,
                'is_active' => true,
            ]);

            $this->actingAs($admin)->postJson('/admin/coupons/apply', [
                'coupon_code' => $expiredCoupon->code,
                'workspace_id' => $workspace->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
            ])->assertStatus(422)->assertJsonValidationErrors('coupon_code');

            // Plan mismatch coupon
            $proOnlyCoupon = Coupon::create([
                'code' => 'PROONLY',
                'name' => 'Khusus Pro',
                'type' => CouponType::Percent,
                'value' => 25,
                'plan_id' => $plans['pro']->id,
                'one_per_workspace' => false,
                'is_active' => true,
            ]);

            $this->actingAs($admin)->postJson('/admin/coupons/apply', [
                'coupon_code' => $proOnlyCoupon->code,
                'workspace_id' => $workspace->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
            ])->assertStatus(422)->assertJsonValidationErrors('coupon_code');

            // Valid 20% discount coupon with max_redemptions = 1 and one_per_workspace = true
            $percentCoupon = Coupon::create([
                'code' => 'HEMAT20',
                'name' => 'Hemat 20 Persen',
                'type' => CouponType::Percent,
                'value' => 20,
                'max_redemptions' => 1,
                'one_per_workspace' => true,
                'is_active' => true,
            ]);

            $this->actingAs($admin)->postJson('/admin/coupons/apply', [
                'coupon_code' => 'hemat20',
                'workspace_id' => $workspace->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
            ])->assertOk()->assertJson([
                'code' => 'HEMAT20',
                'discountAmount' => 20000,
                'freeDays' => 0,
            ]);

            // Record payment with HEMAT20
            $this->actingAs($admin)->post("/admin/workspaces/{$workspace->id}/payments", [
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
                'method' => PaymentMethod::Transfer->value,
                'paid_at' => '2026-12-10',
                'coupon_code' => 'HEMAT20',
            ])->assertRedirect();

            $payment = Payment::query()->where('workspace_id', $workspace->id)->firstOrFail();
            $this->assertSame(20000, $payment->discount_amount);
            $this->assertSame(80000, $payment->total_amount);
            $this->assertSame($percentCoupon->id, $payment->coupon_id);
            $this->assertDatabaseHas('coupon_redemptions', [
                'coupon_id' => $percentCoupon->id,
                'workspace_id' => $workspace->id,
                'payment_id' => $payment->id,
                'discount_amount' => 20000,
            ]);

            // Quota exhausted / already used on second attempt
            $otherWorkspace = Workspace::factory()->create([
                'plan_id' => $plans['starter']->id,
                'expires_on' => '2026-12-01',
            ]);
            $this->actingAs($admin)->postJson('/admin/coupons/apply', [
                'coupon_code' => 'HEMAT20',
                'workspace_id' => $otherWorkspace->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
            ])->assertStatus(422)->assertJsonValidationErrors('coupon_code');

            // Free days coupon adds days to new expires_on
            Coupon::create([
                'code' => 'BONUS10',
                'name' => 'Bonus 10 Hari',
                'type' => CouponType::FreeDays,
                'value' => 10,
                'one_per_workspace' => true,
                'is_active' => true,
            ]);

            $this->actingAs($admin)->post("/admin/workspaces/{$otherWorkspace->id}/payments", [
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
                'method' => PaymentMethod::Transfer->value,
                'paid_at' => '2026-12-10',
                'coupon_code' => 'BONUS10',
            ])->assertRedirect();

            // 2026-12-10 + 1 month (2027-01-10) + 10 days = 2027-01-20
            $this->assertSame('2027-01-20', $otherWorkspace->fresh()->expires_on->format('Y-m-d'));
        } finally {
            CarbonImmutable::setTestNow();
        }
    }

    public function test_business_summary_calculates_metrics_mrr_and_churn_accurately(): void
    {
        CarbonImmutable::setTestNow('2026-12-10 10:00:00');
        try {
            $plans = $this->seedPlans();
            $admin = User::factory()->admin()->create();

            AppSetting::query()->updateOrCreate(['key' => 'grace_days'], ['value' => '3']);
            AppSetting::query()->updateOrCreate(['key' => 'expiring_soon_days'], ['value' => '30']);
            AppSetting::clearCache();

            // 1. Renewed workspace (ended 2026-11-20, renewed 2026-11-22 within 3 grace days) -> NOT churned, currently active Pro yearly (1,200,000 / 12 = 100,000 MRR)
            $wsRenewed = Workspace::factory()->create([
                'plan_id' => $plans['pro']->id,
                'billing_cycle' => BillingCycle::Yearly,
                'status' => WorkspaceStatus::Active,
                'expires_on' => '2027-11-21',
            ]);
            SubscriptionPeriod::create([
                'workspace_id' => $wsRenewed->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'months' => 1,
                'starts_on' => '2026-10-21',
                'ends_on' => '2026-11-20',
                'created_at' => now(),
            ]);
            $payPro = Payment::factory()->create([
                'workspace_id' => $wsRenewed->id,
                'plan_id' => $plans['pro']->id,
                'billing_cycle' => BillingCycle::Yearly,
                'months' => 12,
                'total_amount' => 1200000,
                'is_complimentary' => false,
                'status' => PaymentStatus::Paid,
                'paid_at' => '2026-11-22 10:00:00',
            ]);
            SubscriptionPeriod::create([
                'workspace_id' => $wsRenewed->id,
                'plan_id' => $plans['pro']->id,
                'billing_cycle' => BillingCycle::Yearly,
                'months' => 12,
                'starts_on' => '2026-11-22',
                'ends_on' => '2027-11-21',
                'payment_id' => $payPro->id,
                'created_at' => now(),
            ]);

            // 2. Churned workspace (ended 2026-11-15, not renewed) -> CHURNED, currently expired
            $wsChurned = Workspace::factory()->create([
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'status' => WorkspaceStatus::Active,
                'expires_on' => '2026-11-15',
            ]);
            SubscriptionPeriod::create([
                'workspace_id' => $wsChurned->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'months' => 1,
                'starts_on' => '2026-10-16',
                'ends_on' => '2026-11-15',
                'created_at' => now(),
            ]);

            // 3. Active monthly workspace expiring soon (2026-12-25) paid this month (100,000 MRR)
            $wsExpiring = Workspace::factory()->create([
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'status' => WorkspaceStatus::Active,
                'expires_on' => '2026-12-25',
            ]);
            $payStarter = Payment::factory()->create([
                'workspace_id' => $wsExpiring->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'months' => 1,
                'total_amount' => 100000,
                'is_complimentary' => false,
                'status' => PaymentStatus::Paid,
                'paid_at' => '2026-12-05 10:00:00',
            ]);
            SubscriptionPeriod::create([
                'workspace_id' => $wsExpiring->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'months' => 1,
                'starts_on' => '2026-11-25',
                'ends_on' => '2026-12-25',
                'payment_id' => $payStarter->id,
                'created_at' => now(),
            ]);

            // 4. Complimentary active workspace -> excluded from paidActive & MRR = 0
            $wsComp = Workspace::factory()->create([
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'status' => WorkspaceStatus::Active,
                'expires_on' => '2027-01-30',
            ]);
            $payComp = Payment::factory()->create([
                'workspace_id' => $wsComp->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'months' => 1,
                'total_amount' => 0,
                'is_complimentary' => true,
                'status' => PaymentStatus::Paid,
                'paid_at' => '2026-12-06 10:00:00',
            ]);
            SubscriptionPeriod::create([
                'workspace_id' => $wsComp->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'months' => 1,
                'starts_on' => '2026-12-06',
                'ends_on' => '2027-01-30',
                'payment_id' => $payComp->id,
                'created_at' => now(),
            ]);

            $metrics = app(BusinessMetricsQuery::class)->handle();

            $this->assertSame(2, $metrics['paidActive']);
            $this->assertSame(1, $metrics['expiringSoon']);
            $this->assertSame(1, $metrics['expired']);
            $this->assertSame(100000, $metrics['revenueThisMonth']);
            $this->assertSame(1200000, $metrics['revenueLastMonth']);
            $this->assertSame(200000, $metrics['mrr']);
            $this->assertSame(2, $metrics['churnDueCount']);
            $this->assertSame(1, $metrics['churnedCount']);
            $this->assertSame(50.0, $metrics['churnRate']);

            $this->actingAs($admin)->get('/admin/summary')
                ->assertOk()
                ->assertInertia(fn (AssertableInertia $page) => $page
                    ->component('Admin/Summary/Index')
                    ->where('metrics.mrr', 200000)
                    ->where('metrics.churnRate', 50)
                    ->has('series', 12)
                    ->has('expiringWorkspaces', 1)
                    ->has('tokenStats'),
                );
        } finally {
            CarbonImmutable::setTestNow();
        }
    }

    public function test_announcements_target_customers_and_mark_read_dismisses_banner(): void
    {
        $plans = $this->seedPlans();
        $admin = User::factory()->admin()->create();

        $wsStarter = Workspace::factory()->create(['plan_id' => $plans['starter']->id]);
        $userStarter = User::factory()->create(['workspace_id' => $wsStarter->id]);

        $wsPro = Workspace::factory()->create(['plan_id' => $plans['pro']->id]);
        $userPro = User::factory()->create(['workspace_id' => $wsPro->id]);

        // Important announcement targeted to Pro plan only
        $this->actingAs($admin)->post('/admin/announcements', [
            'title' => 'Pemeliharaan Pro',
            'body' => 'Jadwal pembaruan fitur Pro malam ini.',
            'level' => AnnouncementLevel::Important->value,
            'target' => 'plan',
            'target_plan_id' => $plans['pro']->id,
            'is_active' => true,
        ])->assertRedirect();

        $announcement = Announcement::query()->firstOrFail();

        // Starter user does not see it
        $this->actingAs($userStarter)->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('importantAnnouncements', 0),
            );

        // Pro user sees banner
        $this->actingAs($userPro)->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('importantAnnouncements', 1)
                ->where('importantAnnouncements.0.title', 'Pemeliharaan Pro'),
            );

        // Pro user marks as read
        $this->actingAs($userPro)
            ->post("/pengumuman/{$announcement->id}/baca")
            ->assertRedirect();

        $this->actingAs($userPro)->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('importantAnnouncements', 0),
            );

        // Admin sees 1 reader
        $this->actingAs($admin)->get('/admin/announcements')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('announcements.0.readsCount', 1),
            );
    }

    public function test_admin_can_update_system_settings_and_refresh_cache(): void
    {
        $admin = User::factory()->admin()->create();

        // Prime cache
        $this->assertSame('3', AppSetting::getValue('grace_days', '3'));

        $this->actingAs($admin)->put('/admin/settings', [
            'expiry_notice_days' => '14,7,3,1',
            'grace_days' => 5,
            'expiring_soon_days' => 45,
            'contact_whatsapp' => '628111222333',
            'contact_email' => 'support@example.com',
            'deletion_purge_days' => 60,
            'registration_enabled' => false,
            'token_max_attempts' => 8,
            'token_attempt_window_minutes' => 20,
        ])->assertRedirect();

        $this->assertSame('5', AppSetting::getValue('grace_days'));
        $this->assertSame('14,7,3,1', AppSetting::getValue('expiry_notice_days'));
        $this->assertSame('45', AppSetting::getValue('expiring_soon_days'));
        $this->assertSame('60', AppSetting::getValue('deletion_purge_days'));
        $this->assertSame('0', AppSetting::getValue('registration_enabled'));
        $this->assertSame('8', AppSetting::getValue('token_max_attempts'));
        $this->assertSame('20', AppSetting::getValue('token_attempt_window_minutes'));

        auth()->logout();

        $this->get('/daftar')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('registrationEnabled', false),
            );
    }

    public function test_admin_summary_includes_accurate_token_status_counts(): void
    {
        $plans = $this->seedPlans();
        $admin = User::factory()->admin()->create();
        $today = now()->toDateString();

        RegistrationToken::factory()->create([
            'plan_id' => $plans['starter']->id,
            'status' => RegistrationTokenStatus::Available,
            'valid_until' => now()->addDays(5)->toDateString(),
        ]);
        RegistrationToken::factory()->create([
            'plan_id' => $plans['starter']->id,
            'status' => RegistrationTokenStatus::Available,
            'valid_until' => now()->subDay()->toDateString(),
        ]);
        RegistrationToken::factory()->create([
            'plan_id' => $plans['starter']->id,
            'status' => RegistrationTokenStatus::Redeemed,
            'redeemed_at' => now(),
        ]);
        RegistrationToken::factory()->create([
            'plan_id' => $plans['starter']->id,
            'status' => RegistrationTokenStatus::Revoked,
            'revoked_at' => now(),
            'revoke_reason' => 'Batal',
        ]);

        $this->actingAs($admin)->get('/admin/summary')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('tokenStats.available', 1)
                ->where('tokenStats.expired', 1)
                ->where('tokenStats.redeemed', 1)
                ->where('tokenStats.revoked', 1),
            );
    }

    public function test_admin_can_generate_prepaid_token_with_coupon_and_free_days_extends_subscription_on_redeem(): void
    {
        $plans = $this->seedPlans();
        $admin = User::factory()->admin()->create();

        Coupon::query()->create([
            'name' => 'Diskon 20 Persen',
            'code' => 'HEMAT20',
            'type' => CouponType::Percent,
            'value' => 20,
            'is_active' => true,
        ]);

        Coupon::query()->create([
            'name' => 'Bonus 7 Hari',
            'code' => 'BONUS7',
            'type' => CouponType::FreeDays,
            'value' => 7,
            'is_active' => true,
        ]);

        // 1. Prepaid token with percent discount
        $this->actingAs($admin)->post('/admin/tokens', [
            'plan_id' => $plans['starter']->id,
            'billing_cycle' => BillingCycle::Monthly->value,
            'quantity' => 1,
            'extra_member_packs' => 0,
            'token_count' => 1,
            'record_payment' => true,
            'payment_method' => PaymentMethod::Transfer->value,
            'paid_at' => now()->toDateString(),
            'coupon_code' => 'HEMAT20',
        ])->assertRedirect();

        $discountPayment = Payment::query()->latest('id')->firstOrFail();
        $this->assertSame(20000, $discountPayment->discount_amount);
        $this->assertSame(80000, $discountPayment->total_amount);

        // 2. Prepaid token with free_days coupon, then redeemed by new customer
        $this->actingAs($admin)->post('/admin/tokens', [
            'plan_id' => $plans['starter']->id,
            'billing_cycle' => BillingCycle::Monthly->value,
            'quantity' => 1,
            'extra_member_packs' => 0,
            'token_count' => 1,
            'record_payment' => true,
            'payment_method' => PaymentMethod::Transfer->value,
            'paid_at' => now()->toDateString(),
            'coupon_code' => 'BONUS7',
        ])->assertRedirect();

        $freeDaysToken = RegistrationToken::query()->latest('id')->firstOrFail();

        auth()->logout();

        $this->from('/daftar')->post('/daftar/cek-kode', ['code' => $freeDaysToken->code])
            ->assertRedirect('/daftar');

        $this->post('/daftar', [
            'name' => 'Sari Kusuma',
            'username' => 'sarikusuma',
            'email' => 'sari@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'terms_accepted' => '1',
        ])->assertRedirect('/dashboard');

        $workspace = Workspace::query()->where('name', 'Sari Kusuma')->firstOrFail();
        $expectedEndsOn = now()->addMonthsNoOverflow(1)->addDays(7)->toDateString();

        $this->assertSame($expectedEndsOn, $workspace->expires_on?->toDateString());
        $this->assertDatabaseHas('coupon_redemptions', [
            'workspace_id' => $workspace->id,
            'payment_id' => Payment::query()->where('registration_token_id', $freeDaysToken->id)->value('id'),
        ]);
    }
}
