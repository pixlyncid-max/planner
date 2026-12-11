<?php

namespace Tests\Feature;

use App\Enums\BillingCycle;
use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Account;
use App\Models\ChecklistTemplate;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AdminAndMultiTenancyTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_login_redirects_to_admin_users_and_cannot_access_planner(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@example.com',
            'password' => 'secret-pass',
        ]);

        $this->post('/login', [
            'email' => 'admin@example.com',
            'password' => 'secret-pass',
        ])->assertRedirect('/admin/users');

        $this->actingAs($admin)->get('/konten')->assertRedirect('/admin/users');
        $this->actingAs($admin)->get('/admin/users')->assertOk();
    }

    public function test_regular_user_cannot_access_admin_dashboard(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/admin/users')->assertForbidden();
        $this->actingAs($user)->post('/admin/users', [])->assertForbidden();
    }

    public function test_admin_can_create_user_with_default_pillars_and_templates_and_manage_subscription(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->post('/admin/users', [
            'name' => 'Pelanggan A',
            'email' => 'pelanggan@example.com',
            'password' => 'password123',
            'subscription_plan' => BillingCycle::Yearly->value,
            'subscription_ends_at' => '2027-12-31',
            'is_active' => true,
        ])->assertRedirect();

        $customer = User::query()->where('email', 'pelanggan@example.com')->with('workspace')->firstOrFail();

        $this->assertSame(Role::Owner, $customer->role);
        $this->assertSame(BillingCycle::Yearly, $customer->workspace->billing_cycle);
        $this->assertTrue($customer->hasActiveSubscription());
        $this->assertSame(5, Pillar::withoutGlobalScope('workspace')->where('workspace_id', $customer->workspace_id)->count());
        $this->assertGreaterThan(0, ChecklistTemplate::withoutGlobalScope('workspace')->where('workspace_id', $customer->workspace_id)->count());

        // Renew monthly extends subscription
        $previousEnd = $customer->workspace->expires_on->copy();
        $this->actingAs($admin)->post("/admin/users/{$customer->id}/renew", [
            'plan' => BillingCycle::Monthly->value,
        ])->assertRedirect();

        $this->assertTrue($customer->workspace->fresh()->expires_on->greaterThan($previousEnd));

        // Toggle active
        $this->actingAs($admin)->post("/admin/users/{$customer->id}/toggle-active")->assertRedirect();
        $this->assertFalse($customer->fresh()->is_active);
    }

    public function test_users_cannot_see_or_modify_each_others_data(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        $accountA = Account::factory()->create(['user_id' => $userA->id, 'name' => 'Akun A']);
        $accountB = Account::factory()->create(['user_id' => $userB->id, 'name' => 'Akun B']);
        $contentA = Content::factory()->create(['user_id' => $userA->id, 'account_id' => $accountA->id, 'title' => 'Konten A']);
        $contentB = Content::factory()->create(['user_id' => $userB->id, 'account_id' => $accountB->id, 'title' => 'Konten B']);

        $this->actingAs($userA)
            ->get('/konten')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('accounts', 1)
                ->where('accounts.0.name', 'Akun A')
                ->has('contents', 1)
                ->where('contents.0.title', 'Konten A'),
            );

        $this->actingAs($userA)->delete("/contents/{$contentB->id}")->assertNotFound();
        $this->actingAs($userA)->patch("/contents/{$contentB->id}/move", [
            'status' => ContentStatus::Production->value,
            'board_position' => 1,
        ])->assertNotFound();
        $this->actingAs($userA)->post("/accounts/{$accountB->id}/archive")->assertNotFound();

        $this->assertDatabaseHas('contents', ['id' => $contentB->id, 'title' => 'Konten B']);
        $this->assertDatabaseHas('contents', ['id' => $contentA->id, 'title' => 'Konten A']);
    }

    public function test_expired_subscription_user_is_read_only(): void
    {
        $expiredUser = User::factory()->expired()->create();
        $account = Account::factory()->create(['user_id' => $expiredUser->id]);
        $content = Content::factory()->create(['user_id' => $expiredUser->id, 'account_id' => $account->id]);

        // Can read and export
        $this->actingAs($expiredUser)
            ->get('/konten')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('subscription.isReadOnly', true),
            );
        $this->actingAs($expiredUser)->get('/pilar')->assertOk();
        $this->actingAs($expiredUser)->get('/pengaturan')->assertOk();
        $this->actingAs($expiredUser)->get('/data/export/json')->assertOk();
        $this->actingAs($expiredUser)->get('/data/export/csv')->assertOk();

        // Cannot mutate
        $this->actingAs($expiredUser)->post('/accounts', [
            'name' => 'Blocked',
            'platform' => 'instagram',
            'color' => '#e8883a',
            'weekly_target' => 2,
        ])->assertSessionHas('error');

        $this->actingAs($expiredUser)->delete("/contents/{$content->id}")->assertSessionHas('error');
        $this->assertDatabaseHas('contents', ['id' => $content->id]);
    }
}
