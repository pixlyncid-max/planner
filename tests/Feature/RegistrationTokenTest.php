<?php

namespace Tests\Feature;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\RegistrationTokenStatus;
use App\Enums\Role;
use App\Features\Auth\Actions\CheckRedeemCode;
use App\Features\Auth\Actions\RedeemRegistrationToken;
use App\Models\ActivityLog;
use App\Models\AppSetting;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\PlanPrice;
use App\Models\RegistrationToken;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Auth\Notifications\ResetPassword as ResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class RegistrationTokenTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_supports_email_and_username_case_insensitively(): void
    {
        $user = User::factory()->create([
            'username' => 'budi.santoso',
            'email' => 'budi@example.com',
            'password' => 'secret123',
        ]);

        // Login with uppercase username
        $this->post('/login', [
            'email' => 'BUDI.SANTOSO',
            'password' => 'secret123',
        ])->assertRedirect('/konten');

        $this->assertAuthenticatedAs($user);
        $this->post('/logout');

        // Login with uppercase email
        $this->post('/login', [
            'email' => 'BUDI@EXAMPLE.COM',
            'password' => 'secret123',
        ])->assertRedirect('/konten');

        $this->assertAuthenticatedAs($user);
    }

    public function test_valid_redeem_code_registers_one_workspace_owner_period_and_marks_token(): void
    {
        $plan = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create(['code' => 'pro', 'name' => 'Pro']);
        $token = RegistrationToken::factory()->create([
            'code' => 'CP-ABCD-EFGH-JKLM',
            'plan_id' => $plan->id,
            'billing_cycle' => BillingCycle::Monthly,
            'months' => 1,
        ]);

        $this->post('/daftar/cek-kode', ['code' => ' cp abcd efgh jklm '])
            ->assertRedirect()
            ->assertSessionHas('redeem_token.token_id', $token->id);

        $this->post('/daftar', [
            'name' => 'Siti Aminah',
            'brand_name' => 'Studio Siti',
            'username' => 'siti.aminah',
            'email' => 'siti@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'terms_accepted' => '1',
        ])->assertRedirect('/dashboard');

        $user = User::query()->where('email', 'siti@example.com')->firstOrFail();
        $this->assertAuthenticatedAs($user);
        $this->assertSame(Role::Owner, $user->role);
        $this->assertSame('siti.aminah', $user->username);

        $workspace = Workspace::query()->findOrFail($user->workspace_id);
        $this->assertSame('Studio Siti', $workspace->name);
        $this->assertSame($plan->id, $workspace->plan_id);

        $this->assertDatabaseHas('subscription_periods', [
            'workspace_id' => $workspace->id,
            'plan_id' => $plan->id,
            'months' => 1,
        ]);

        $token->refresh();
        $this->assertSame(RegistrationTokenStatus::Redeemed, $token->status);
        $this->assertSame($user->id, $token->redeemed_by);
        $this->assertSame($workspace->id, $token->workspace_id);
        $this->assertNotNull($token->redeemed_at);
    }

    public function test_redeeming_same_token_twice_creates_only_one_account(): void
    {
        $plan = Plan::query()->where('code', 'starter')->first() ?? Plan::factory()->starter()->create();
        $token = RegistrationToken::factory()->create([
            'plan_id' => $plan->id,
        ]);

        $action = app(RedeemRegistrationToken::class);
        $user = $action->handle($token->id, [
            'name' => 'Pertama',
            'username' => 'pertama.user',
            'email' => 'pertama@example.com',
            'password' => 'password123',
        ]);

        $this->assertNotNull($user->id);

        $this->expectException(ValidationException::class);
        try {
            $action->handle($token->id, [
                'name' => 'Kedua',
                'username' => 'kedua.user',
                'email' => 'kedua@example.com',
                'password' => 'password123',
            ]);
        } finally {
            $this->assertDatabaseMissing('users', ['email' => 'kedua@example.com']);
            $this->assertSame(1, SubscriptionPeriod::query()->where('workspace_id', $user->workspace_id)->count());
        }
    }

    public function test_expired_revoked_and_wrong_codes_return_identical_error_message(): void
    {
        $plan = Plan::query()->where('code', 'starter')->first() ?? Plan::factory()->starter()->create();
        $expired = RegistrationToken::factory()->create([
            'plan_id' => $plan->id,
            'valid_until' => now()->subDay()->toDateString(),
        ]);
        $revoked = RegistrationToken::factory()->create([
            'plan_id' => $plan->id,
            'status' => RegistrationTokenStatus::Revoked,
        ]);

        $responses = [
            $this->post('/daftar/cek-kode', ['code' => 'CP-ZZZZ-ZZZZ-ZZZZ']),
            $this->post('/daftar/cek-kode', ['code' => $expired->code]),
            $this->post('/daftar/cek-kode', ['code' => $revoked->code]),
        ];

        foreach ($responses as $res) {
            $res->assertSessionHasErrors(['code' => CheckRedeemCode::UNIFORM_ERROR]);
        }

        $this->assertSame(3, ActivityLog::query()->where('event', 'token.check_failed')->count());
    }

    public function test_redeem_check_is_rate_limited_per_ip(): void
    {
        AppSetting::query()->updateOrCreate(['key' => 'token_max_attempts'], ['value' => '2']);
        AppSetting::query()->updateOrCreate(['key' => 'token_attempt_window_minutes'], ['value' => '10']);

        $this->post('/daftar/cek-kode', ['code' => 'CP-AAAA-BBBB-CCCC'])->assertSessionHasErrors('code');
        $this->post('/daftar/cek-kode', ['code' => 'CP-AAAA-BBBB-DDDD'])->assertSessionHasErrors('code');

        $third = $this->post('/daftar/cek-kode', ['code' => 'CP-AAAA-BBBB-EEEE']);
        $third->assertSessionHasErrors(['code', 'retry_after']);
    }

    public function test_email_or_username_collision_leaves_token_available_and_writes_nothing(): void
    {
        User::factory()->create(['username' => 'taken.user', 'email' => 'taken@example.com']);
        $plan = Plan::query()->where('code', 'starter')->first() ?? Plan::factory()->starter()->create();
        $token = RegistrationToken::factory()->create(['plan_id' => $plan->id]);

        $this->post('/daftar/cek-kode', ['code' => $token->code])->assertRedirect();

        $beforeWorkspaces = Workspace::query()->count();

        $this->post('/daftar', [
            'name' => 'Duplicate',
            'username' => 'TAKEN.USER',
            'email' => 'new@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'terms_accepted' => '1',
        ])->assertSessionHasErrors('username');

        $this->assertSame($beforeWorkspaces, Workspace::query()->count());
        $this->assertSame(RegistrationTokenStatus::Available, $token->fresh()->status);
    }

    public function test_registration_disabled_blocks_check_and_register(): void
    {
        AppSetting::query()->updateOrCreate(['key' => 'registration_enabled'], ['value' => '0']);

        $this->get('/daftar')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('registrationEnabled', false));

        $this->post('/daftar/cek-kode', ['code' => 'CP-AAAA-BBBB-CCCC'])
            ->assertSessionHasErrors(['code' => 'Pendaftaran sedang ditutup. Hubungi admin.']);
    }

    public function test_password_reset_flow_with_fake_notifications(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'username' => 'reset.user',
            'email' => 'reset@example.com',
        ]);

        $this->post('/lupa-sandi', ['identifier' => 'RESET.USER'])
            ->assertSessionHas('status');

        Notification::assertSentTo($user, ResetPasswordNotification::class);

        $token = Password::broker()->createToken($user);

        $this->post('/reset-sandi', [
            'token' => $token,
            'email' => 'reset@example.com',
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertRedirect('/login');

        $this->post('/login', [
            'email' => 'reset.user',
            'password' => 'new-password-123',
        ])->assertRedirect('/konten');
    }

    public function test_only_admin_can_generate_and_revoke_tokens_and_codes_match_format(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $plan = Plan::query()->where('code', 'starter')->first() ?? Plan::factory()->starter()->create();

        $this->actingAs($customer)
            ->post('/admin/tokens', [
                'plan_id' => $plan->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
                'token_count' => 1,
            ])->assertForbidden();

        $this->actingAs($admin)
            ->post('/admin/tokens', [
                'plan_id' => $plan->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
                'token_count' => 5,
                'label' => 'Batch Test',
            ])->assertRedirect();

        $tokens = RegistrationToken::query()->where('label', 'Batch Test')->get();
        $this->assertCount(5, $tokens);
        $this->assertCount(5, $tokens->pluck('code')->unique());

        foreach ($tokens as $t) {
            $this->assertMatchesRegularExpression('/^CP-[2-9A-HJ-KM-NP-Z]{4}-[2-9A-HJ-KM-NP-Z]{4}-[2-9A-HJ-KM-NP-Z]{4}$/', $t->code);
        }

        // Revoke available token
        $this->actingAs($admin)
            ->post("/admin/tokens/{$tokens[0]->id}/revoke", ['reason' => 'Batal'])
            ->assertRedirect();
        $this->assertSame(RegistrationTokenStatus::Revoked, $tokens[0]->fresh()->status);

        // Redeemed token cannot be revoked
        $tokens[1]->update(['status' => RegistrationTokenStatus::Redeemed, 'redeemed_at' => now()]);
        $this->actingAs($admin)
            ->post("/admin/tokens/{$tokens[1]->id}/revoke", ['reason' => 'Coba'])
            ->assertSessionHasErrors('token');
    }

    public function test_token_payment_lifecycle_from_creation_to_redeem_and_revoke(): void
    {
        $admin = User::factory()->admin()->create();
        $plan = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create(['code' => 'pro', 'name' => 'Pro']);
        PlanPrice::query()->updateOrCreate(
            ['plan_id' => $plan->id, 'billing_cycle' => BillingCycle::Monthly->value],
            ['price' => 149000, 'member_pack_price' => 50000, 'is_active' => true],
        );

        // Create 2 tokens with payment recorded upfront
        $this->actingAs($admin)
            ->post('/admin/tokens', [
                'plan_id' => $plan->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
                'token_count' => 2,
                'label' => 'Prepaid Batch',
                'record_payment' => true,
                'payment_method' => PaymentMethod::Transfer->value,
                'paid_at' => now()->toDateString(),
            ])->assertRedirect();

        $tokens = RegistrationToken::query()->where('label', 'Prepaid Batch')->orderBy('id')->get();
        $this->assertCount(2, $tokens);

        $payment0 = Payment::query()->where('registration_token_id', $tokens[0]->id)->firstOrFail();
        $this->assertNull($payment0->workspace_id);
        $this->assertSame(149000, $payment0->total_amount);
        $this->assertSame(PaymentStatus::Paid, $payment0->status);

        // Redeem token 0 as guest: links workspace_id to payment and period
        $this->post('/logout');
        $this->post('/daftar/cek-kode', ['code' => $tokens[0]->code])->assertRedirect();
        $this->post('/daftar', [
            'name' => 'Prepaid User',
            'username' => 'prepaid.user',
            'email' => 'prepaid@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'terms_accepted' => '1',
        ])->assertRedirect('/dashboard');

        $user = User::query()->where('email', 'prepaid@example.com')->firstOrFail();
        $this->assertSame($user->workspace_id, $payment0->fresh()->workspace_id);
        $this->assertDatabaseHas('subscription_periods', [
            'workspace_id' => $user->workspace_id,
            'payment_id' => $payment0->id,
        ]);

        // Revoke token 1 with void_payment=true: voids its pre-recorded payment
        $this->actingAs($admin)
            ->post("/admin/tokens/{$tokens[1]->id}/revoke", [
                'reason' => 'Refund pembeli',
                'void_payment' => true,
            ])->assertRedirect();

        $payment1 = Payment::query()->where('registration_token_id', $tokens[1]->id)->firstOrFail();
        $this->assertSame(PaymentStatus::Void, $payment1->status);
        $this->assertSame('Token dicabut: Refund pembeli', $payment1->void_reason);
    }
}
