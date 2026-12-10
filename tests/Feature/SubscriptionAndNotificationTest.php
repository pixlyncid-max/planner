<?php

namespace Tests\Feature;

use App\Enums\BillingCycle;
use App\Enums\Role;
use App\Enums\WorkspaceStatus;
use App\Models\Account;
use App\Models\AppSetting;
use App\Models\Plan;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Models\Workspace;
use App\Notifications\SubscriptionExpiredNotification;
use App\Notifications\SubscriptionExpiringNotification;
use App\Support\SubscriptionState;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class SubscriptionAndNotificationTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_subscription_state_evaluates_all_lifecycle_stages(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 12, 10, 10, 0, 0, 'Asia/Jakarta'));

        AppSetting::query()->updateOrCreate(['key' => 'grace_days'], ['value' => '3']);
        AppSetting::query()->updateOrCreate(['key' => 'expiry_notice_days'], ['value' => '7,3,1,0']);

        $plan = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();
        $state = app(SubscriptionState::class);

        $wsActive = Workspace::factory()->create(['plan_id' => $plan->id, 'expires_on' => '2026-12-25']);
        SubscriptionPeriod::factory()->create([
            'workspace_id' => $wsActive->id,
            'plan_id' => $plan->id,
            'billing_cycle' => BillingCycle::Monthly,
            'starts_on' => '2026-11-25',
            'ends_on' => '2026-12-25',
        ]);
        $this->assertSame(SubscriptionState::STATUS_ACTIVE, $state->evaluate($wsActive)['status']);
        $this->assertTrue($state->evaluate($wsActive)['canWrite']);

        $wsExpiring = Workspace::factory()->create(['plan_id' => $plan->id, 'expires_on' => '2026-12-13']);
        $this->assertSame(SubscriptionState::STATUS_EXPIRING_SOON, $state->evaluate($wsExpiring)['status']);
        $this->assertTrue($state->evaluate($wsExpiring)['isExpiringSoon']);
        $this->assertTrue($state->evaluate($wsExpiring)['canWrite']);

        // 2 days past -> within 3-day grace period
        $wsGrace = Workspace::factory()->create(['plan_id' => $plan->id, 'expires_on' => '2026-12-08']);
        $this->assertSame(SubscriptionState::STATUS_GRACE, $state->evaluate($wsGrace)['status']);
        $this->assertTrue($state->evaluate($wsGrace)['isGrace']);
        $this->assertTrue($state->evaluate($wsGrace)['canWrite']);

        // 4 days past -> expired (read-only)
        $wsExpired = Workspace::factory()->create(['plan_id' => $plan->id, 'expires_on' => '2026-12-06']);
        $this->assertSame(SubscriptionState::STATUS_EXPIRED, $state->evaluate($wsExpired)['status']);
        $this->assertTrue($state->evaluate($wsExpired)['isReadOnly']);
        $this->assertFalse($state->evaluate($wsExpired)['canWrite']);

        $wsSuspended = Workspace::factory()->suspended()->create(['plan_id' => $plan->id]);
        $this->assertSame(SubscriptionState::STATUS_SUSPENDED, $state->evaluate($wsSuspended)['status']);
        $this->assertFalse($state->evaluate($wsSuspended)['canWrite']);
    }

    public function test_suspended_user_cannot_login_or_access_planner(): void
    {
        $ws = Workspace::factory()->create(['status' => WorkspaceStatus::Suspended]);
        $owner = User::factory()->create([
            'workspace_id' => $ws->id,
            'email' => 'suspended@example.com',
            'password' => 'secret123',
        ]);

        $this->post('/login', [
            'email' => 'suspended@example.com',
            'password' => 'secret123',
        ])->assertSessionHasErrors([
            'email' => 'Akun dinonaktifkan. Hubungi admin.',
        ]);

        $this->assertGuest();

        $this->actingAs($owner)
            ->get('/dashboard')
            ->assertRedirect('/login');
    }

    public function test_expired_workspace_blocks_all_writes_except_export_theme_and_logout(): void
    {
        $ws = Workspace::factory()->expired()->create();
        $owner = User::factory()->create(['workspace_id' => $ws->id, 'role' => Role::Owner]);
        $account = Account::factory()->create(['workspace_id' => $ws->id]);

        // Reads, export, theme, and logout are allowed
        $this->actingAs($owner)->get('/dashboard')->assertOk();
        $this->actingAs($owner)->get('/data/export/json')->assertOk();
        $this->actingAs($owner)->patch('/tema', ['theme_preference' => 'light'])->assertRedirect();

        // Direct write requests blocked by server middleware
        $this->actingAs($owner)->post('/accounts', [
            'name' => 'Blocked',
            'platform' => 'instagram',
            'color' => '#e8883a',
            'weekly_target' => 2,
        ])->assertSessionHas('error');

        $this->actingAs($owner)->post('/contents', [
            'title' => 'Blocked',
            'account_id' => $account->id,
            'format' => 'feed',
            'status' => 'idea',
        ])->assertSessionHas('error');

        $this->actingAs($owner)->post('/tasks', [
            'title' => 'Blocked',
            'start_date' => '2026-12-10',
            'end_date' => '2026-12-12',
            'status' => 'not_started',
        ])->assertSessionHas('error');

        $this->actingAs($owner)->post('/reports', [
            'posted_date' => '2026-12-10',
            'title' => 'Blocked',
            'account_id' => $account->id,
        ])->assertSessionHas('error');

        $this->actingAs($owner)->put('/pengaturan/profil', [
            'name' => 'Blocked Name',
        ])->assertSessionHas('error');

        // Logout still works
        $this->actingAs($owner)->post('/logout')->assertRedirect('/login');
    }

    public function test_daily_notification_command_notifies_only_owner_without_duplicates(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 12, 10, 8, 0, 0, 'Asia/Jakarta'));

        AppSetting::query()->updateOrCreate(['key' => 'expiry_notice_days'], ['value' => '7,3,1,0']);
        AppSetting::query()->updateOrCreate(['key' => 'grace_days'], ['value' => '3']);

        $plan = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();

        // Expiring in 3 days (Dec 13)
        $wsExpiring = Workspace::factory()->create(['plan_id' => $plan->id, 'expires_on' => '2026-12-13']);
        $ownerExpiring = User::factory()->create(['workspace_id' => $wsExpiring->id, 'role' => Role::Owner]);
        $memberExpiring = User::factory()->member()->create(['workspace_id' => $wsExpiring->id]);

        // In grace period (Dec 9)
        $wsGrace = Workspace::factory()->create(['plan_id' => $plan->id, 'expires_on' => '2026-12-09']);
        $ownerGrace = User::factory()->create(['workspace_id' => $wsGrace->id, 'role' => Role::Owner]);

        $this->artisan('planner:send-subscription-notifications')->assertSuccessful();

        $this->assertSame(1, $ownerExpiring->notifications()->where('type', SubscriptionExpiringNotification::class)->count());
        $this->assertSame(0, $memberExpiring->notifications()->count());
        $this->assertSame(1, $ownerGrace->notifications()->where('type', SubscriptionExpiredNotification::class)->count());

        // Running again same day produces no duplicates
        $this->artisan('planner:send-subscription-notifications')->assertSuccessful();
        $this->assertSame(1, $ownerExpiring->notifications()->count());
        $this->assertSame(1, $ownerGrace->notifications()->count());

        // Owner can view notifications and mark all read
        $this->actingAs($ownerExpiring)
            ->get('/pemberitahuan')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Notifications/Index')
                ->has('notificationsList', 1),
            );

        $this->actingAs($ownerExpiring)
            ->post('/pemberitahuan/baca-semua')
            ->assertRedirect();

        $this->assertSame(0, $ownerExpiring->fresh()->unreadNotifications()->count());
    }
}
