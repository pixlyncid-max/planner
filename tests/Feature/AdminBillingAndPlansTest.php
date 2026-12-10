<?php

namespace Tests\Feature;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\PlanCode;
use App\Models\AppSetting;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\PlanPrice;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminBillingAndPlansTest extends TestCase
{
    use RefreshDatabase;

    private function seedPlansWithPrices(): array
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
            ['price' => 49000, 'member_pack_price' => 0, 'is_active' => true],
        );
        PlanPrice::query()->updateOrCreate(
            ['plan_id' => $starter->id, 'billing_cycle' => BillingCycle::Yearly->value],
            ['price' => 490000, 'member_pack_price' => 0, 'is_active' => true],
        );
        PlanPrice::query()->updateOrCreate(
            ['plan_id' => $pro->id, 'billing_cycle' => BillingCycle::Monthly->value],
            ['price' => 99000, 'member_pack_price' => 49000, 'is_active' => true],
        );
        PlanPrice::query()->updateOrCreate(
            ['plan_id' => $pro->id, 'billing_cycle' => BillingCycle::Yearly->value],
            ['price' => 990000, 'member_pack_price' => 490000, 'is_active' => true],
        );

        return ['starter' => $starter, 'pro' => $pro];
    }

    public function test_non_admin_cannot_access_admin_payments_plans_or_proofs(): void
    {
        $plans = $this->seedPlansWithPrices();
        $owner = User::factory()->create();
        $admin = User::factory()->admin()->create();

        $payment = Payment::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'plan_id' => $plans['starter']->id,
            'proof_path' => 'payment-proofs/sample.pdf',
            'recorded_by' => $admin->id,
        ]);

        $this->actingAs($owner)->get('/admin/payments')->assertForbidden();
        $this->actingAs($owner)->get('/admin/plans')->assertForbidden();
        $this->actingAs($owner)->put("/admin/plans/{$plans['starter']->id}", [])->assertForbidden();
        $this->actingAs($owner)->post("/admin/workspaces/{$owner->workspace_id}/payments", [])->assertForbidden();
        $this->actingAs($owner)->post("/admin/payments/{$payment->id}/void", [])->assertForbidden();
        $this->actingAs($owner)->get("/admin/payments/{$payment->id}/proof")->assertForbidden();
    }

    public function test_record_payment_extends_from_existing_expiry_when_active_and_from_today_when_expired(): void
    {
        Storage::fake('local');
        CarbonImmutable::setTestNow('2026-12-10 10:00:00');
        try {
            $plans = $this->seedPlansWithPrices();
            $admin = User::factory()->admin()->create();

            // Active workspace expiring in the future (2026-12-20)
            $activeWorkspace = Workspace::factory()->create([
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'expires_on' => '2026-12-20',
            ]);

            $proof = UploadedFile::fake()->create('bukti.pdf', 100, 'application/pdf');

            $this->actingAs($admin)->post("/admin/workspaces/{$activeWorkspace->id}/payments", [
                'plan_id' => $plans['pro']->id,
                'billing_cycle' => BillingCycle::Yearly->value,
                'quantity' => 1,
                'extra_member_packs' => 2,
                'method' => PaymentMethod::Transfer->value,
                'paid_at' => '2026-12-10',
                'note' => 'Upgrade ke Pro',
                'proof' => $proof,
            ])->assertRedirect();

            $activeWorkspace->refresh();
            $this->assertSame('2027-12-20', $activeWorkspace->expires_on->format('Y-m-d'));
            $this->assertSame($plans['pro']->id, $activeWorkspace->plan_id);
            $this->assertSame(2, $activeWorkspace->extra_member_packs);

            $payment = Payment::query()->where('workspace_id', $activeWorkspace->id)->firstOrFail();
            $this->assertSame(990000, $payment->base_amount);
            $this->assertSame(980000, $payment->member_amount);
            $this->assertSame(1970000, $payment->total_amount);
            $this->assertNotNull($payment->proof_path);
            Storage::disk('local')->assertExists($payment->proof_path);

            $this->actingAs($admin)->get("/admin/payments/{$payment->id}/proof")->assertOk();

            $period = $payment->subscriptionPeriod;
            $this->assertNotNull($period);
            $this->assertSame('2026-12-21', $period->starts_on->format('Y-m-d'));
            $this->assertSame('2027-12-20', $period->ends_on->format('Y-m-d'));

            // Expired workspace (2026-11-01) -> starts from today (2026-12-10)
            $expiredWorkspace = Workspace::factory()->create([
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'expires_on' => '2026-11-01',
            ]);

            $this->actingAs($admin)->post("/admin/workspaces/{$expiredWorkspace->id}/payments", [
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
                'extra_member_packs' => 0,
                'method' => PaymentMethod::Qris->value,
                'paid_at' => '2026-12-10',
            ])->assertRedirect();

            $expiredWorkspace->refresh();
            $this->assertSame('2027-01-10', $expiredWorkspace->expires_on->format('Y-m-d'));
            $expiredPeriod = SubscriptionPeriod::query()
                ->where('workspace_id', $expiredWorkspace->id)
                ->firstOrFail();
            $this->assertSame('2026-12-10', $expiredPeriod->starts_on->format('Y-m-d'));
            $this->assertSame('2027-01-10', $expiredPeriod->ends_on->format('Y-m-d'));
        } finally {
            CarbonImmutable::setTestNow();
        }
    }

    public function test_void_payment_marks_void_deletes_period_and_recalculates_expires_on(): void
    {
        CarbonImmutable::setTestNow('2026-12-10 10:00:00');
        try {
            $plans = $this->seedPlansWithPrices();
            $admin = User::factory()->admin()->create();
            $workspace = Workspace::factory()->create([
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'expires_on' => '2026-12-31',
            ]);

            SubscriptionPeriod::create([
                'workspace_id' => $workspace->id,
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'months' => 1,
                'starts_on' => '2026-12-01',
                'ends_on' => '2026-12-31',
                'created_by' => $admin->id,
                'created_at' => now(),
            ]);

            // Record second payment extending to 2027-01-31
            $this->actingAs($admin)->post("/admin/workspaces/{$workspace->id}/payments", [
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
                'extra_member_packs' => 0,
                'method' => PaymentMethod::Transfer->value,
                'paid_at' => '2026-12-10',
            ])->assertRedirect();

            $payment = Payment::query()->where('workspace_id', $workspace->id)->firstOrFail();
            $this->assertSame('2027-01-31', $workspace->fresh()->expires_on->format('Y-m-d'));

            // Void without reason fails validation
            $this->actingAs($admin)
                ->post("/admin/payments/{$payment->id}/void", ['reason' => ''])
                ->assertSessionHasErrors('reason');

            // Void with reason reverts expires_on back to 2026-12-31
            $this->actingAs($admin)
                ->post("/admin/payments/{$payment->id}/void", ['reason' => 'Salah input nominal'])
                ->assertRedirect();

            $payment->refresh();
            $this->assertSame(PaymentStatus::Void, $payment->status);
            $this->assertSame('Salah input nominal', $payment->void_reason);
            $this->assertNull($payment->subscriptionPeriod);
            $this->assertSame('2026-12-31', $workspace->fresh()->expires_on->format('Y-m-d'));
        } finally {
            CarbonImmutable::setTestNow();
        }
    }

    public function test_complimentary_extension_requires_reason_and_sets_zero_total(): void
    {
        CarbonImmutable::setTestNow('2026-12-10 10:00:00');
        try {
            $plans = $this->seedPlansWithPrices();
            $admin = User::factory()->admin()->create();
            $workspace = Workspace::factory()->create([
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly,
                'expires_on' => '2026-12-15',
            ]);

            $this->actingAs($admin)->post("/admin/workspaces/{$workspace->id}/payments", [
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
                'method' => PaymentMethod::Other->value,
                'paid_at' => '2026-12-10',
                'is_complimentary' => true,
                'note' => '',
            ])->assertSessionHasErrors('note');

            $this->actingAs($admin)->post("/admin/workspaces/{$workspace->id}/payments", [
                'plan_id' => $plans['starter']->id,
                'billing_cycle' => BillingCycle::Monthly->value,
                'quantity' => 1,
                'method' => PaymentMethod::Other->value,
                'paid_at' => '2026-12-10',
                'is_complimentary' => true,
                'note' => 'Kompensasi maintenance',
            ])->assertRedirect();

            $payment = Payment::query()->where('workspace_id', $workspace->id)->firstOrFail();
            $this->assertTrue($payment->is_complimentary);
            $this->assertSame(0, $payment->total_amount);
            $this->assertSame('2027-01-15', $workspace->fresh()->expires_on->format('Y-m-d'));
        } finally {
            CarbonImmutable::setTestNow();
        }
    }

    public function test_updating_plan_prices_does_not_affect_existing_payment_snapshots(): void
    {
        $plans = $this->seedPlansWithPrices();
        $admin = User::factory()->admin()->create();
        $workspace = Workspace::factory()->create([
            'plan_id' => $plans['starter']->id,
            'billing_cycle' => BillingCycle::Monthly,
            'expires_on' => '2026-12-15',
        ]);

        $this->actingAs($admin)->post("/admin/workspaces/{$workspace->id}/payments", [
            'plan_id' => $plans['starter']->id,
            'billing_cycle' => BillingCycle::Monthly->value,
            'quantity' => 1,
            'method' => PaymentMethod::Transfer->value,
            'paid_at' => '2026-12-10',
        ])->assertRedirect();

        $payment = Payment::query()->where('workspace_id', $workspace->id)->firstOrFail();
        $this->assertSame(49000, $payment->total_amount);

        // Update starter monthly price to 75000
        $this->actingAs($admin)->put("/admin/plans/{$plans['starter']->id}", [
            'name' => 'Starter',
            'description' => 'Updated',
            'max_accounts' => 5,
            'max_contents' => 200,
            'included_members' => 1,
            'can_add_members' => false,
            'member_pack_size' => 5,
            'is_active' => true,
            'prices' => [
                [
                    'billing_cycle' => BillingCycle::Monthly->value,
                    'price' => 75000,
                    'member_pack_price' => 0,
                    'is_active' => true,
                ],
                [
                    'billing_cycle' => BillingCycle::Yearly->value,
                    'price' => 750000,
                    'member_pack_price' => 0,
                    'is_active' => true,
                ],
            ],
        ])->assertRedirect();

        $this->assertSame(75000, PlanPrice::query()
            ->where('plan_id', $plans['starter']->id)
            ->where('billing_cycle', BillingCycle::Monthly->value)
            ->value('price'));

        // Old payment snapshot remains 49000
        $this->assertSame(49000, $payment->fresh()->total_amount);
    }

    public function test_admin_can_soft_delete_customer_and_purge_command_cleans_up_expired_deletions(): void
    {
        $plans = $this->seedPlansWithPrices();
        $admin = User::factory()->admin()->create();

        AppSetting::query()->updateOrCreate(['key' => 'deletion_purge_days'], ['value' => '30']);

        $this->actingAs($admin)->post('/admin/users', [
            'name' => 'Kopi Hapus',
            'email' => 'hapus@example.com',
            'password' => 'secret123',
            'plan_id' => $plans['starter']->id,
            'billing_cycle' => BillingCycle::Monthly->value,
            'starts_on' => '2026-12-01',
            'expires_on' => '2027-01-01',
            'is_active' => true,
            'record_payment' => true,
            'payment_method' => PaymentMethod::Cash->value,
        ])->assertRedirect();

        $customer = User::query()->where('email', 'hapus@example.com')->firstOrFail();
        $workspaceId = $customer->workspace_id;

        $this->assertDatabaseHas('payments', [
            'workspace_id' => $workspaceId,
            'total_amount' => 49000,
        ]);

        // Soft delete
        $this->actingAs($admin)->delete("/admin/users/{$customer->id}")->assertRedirect();
        $this->assertSoftDeleted('users', ['id' => $customer->id]);
        $this->assertSoftDeleted('workspaces', ['id' => $workspaceId]);

        // Move deleted_at 31 days into the past
        Workspace::withTrashed()->where('id', $workspaceId)->update([
            'deleted_at' => now()->subDays(31),
        ]);

        $this->artisan('workspaces:purge')->assertSuccessful();

        // User permanently deleted, payment archive preserved
        $this->assertDatabaseMissing('users', ['id' => $customer->id]);
        $this->assertDatabaseHas('payments', ['workspace_id' => $workspaceId]);
    }
}
