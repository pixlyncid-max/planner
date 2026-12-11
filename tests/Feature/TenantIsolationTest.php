<?php

namespace Tests\Feature;

use App\Enums\BillingCycle;
use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Enums\Platform;
use App\Enums\Role;
use App\Features\Workspaces\Actions\CreateWorkspace;
use App\Models\Account;
use App\Models\ChecklistTemplate;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Plan;
use App\Models\Report;
use App\Models\Task;
use App\Models\User;
use App\Models\Workspace;
use App\Services\LegacyWorkspaceMigrator;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class TenantIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_global_scope_isolates_all_tenant_models_and_auto_fills_workspace_id(): void
    {
        $workspaceA = Workspace::factory()->create(['name' => 'Workspace A']);
        $workspaceB = Workspace::factory()->create(['name' => 'Workspace B']);

        $ownerA = User::factory()->create(['workspace_id' => $workspaceA->id, 'role' => Role::Owner]);
        $ownerB = User::factory()->create(['workspace_id' => $workspaceB->id, 'role' => Role::Owner]);

        $accountB = Account::factory()->create(['workspace_id' => $workspaceB->id, 'name' => 'Akun B']);
        $pillarB = Pillar::factory()->create(['workspace_id' => $workspaceB->id, 'name' => 'Pilar B']);
        $contentB = Content::factory()->create(['workspace_id' => $workspaceB->id, 'account_id' => $accountB->id, 'pillar_id' => $pillarB->id, 'title' => 'Konten B']);
        $taskB = Task::factory()->create(['workspace_id' => $workspaceB->id, 'account_id' => $accountB->id, 'content_id' => $contentB->id, 'title' => 'Tugas B']);
        $reportB = Report::factory()->create(['workspace_id' => $workspaceB->id, 'account_id' => $accountB->id, 'content_id' => $contentB->id, 'title' => 'Laporan B']);
        $templateB = ChecklistTemplate::factory()->create(['workspace_id' => $workspaceB->id, 'name' => 'Template B']);

        $this->actingAs($ownerA);

        // Auto-fills workspace_id on create
        $accountA = Account::create([
            'name' => 'Akun A',
            'platform' => Platform::Instagram,
            'color' => '#e8883a',
            'weekly_target' => 2,
            'sort_order' => 1,
        ]);
        $pillarA = Pillar::create(['name' => 'Pilar A', 'color' => '#4a86f0']);
        $contentA = Content::create([
            'account_id' => $accountA->id,
            'pillar_id' => $pillarA->id,
            'title' => 'Konten A',
            'format' => ContentFormat::Feed,
            'status' => ContentStatus::Idea,
            'board_position' => 1,
        ]);
        $taskA = Task::create([
            'title' => 'Tugas A',
            'start_date' => now()->toDateString(),
            'end_date' => now()->addDay()->toDateString(),
        ]);
        $reportA = Report::create([
            'account_id' => $accountA->id,
            'title' => 'Laporan A',
            'posted_date' => now()->toDateString(),
        ]);
        $templateA = ChecklistTemplate::create([
            'name' => 'Template A',
            'sort_order' => 1,
        ]);

        $this->assertSame($workspaceA->id, $accountA->workspace_id);
        $this->assertSame($workspaceA->id, $pillarA->workspace_id);
        $this->assertSame($workspaceA->id, $contentA->workspace_id);
        $this->assertSame($workspaceA->id, $taskA->workspace_id);
        $this->assertSame($workspaceA->id, $reportA->workspace_id);
        $this->assertSame($workspaceA->id, $templateA->workspace_id);

        // Global scope only returns Workspace A records
        $this->assertSame([$accountA->id], Account::query()->pluck('id')->all());
        $this->assertSame([$pillarA->id], Pillar::query()->pluck('id')->all());
        $this->assertSame([$contentA->id], Content::query()->pluck('id')->all());
        $this->assertSame([$taskA->id], Task::query()->pluck('id')->all());
        $this->assertSame([$reportA->id], Report::query()->pluck('id')->all());
        $this->assertSame([$templateA->id], ChecklistTemplate::query()->pluck('id')->all());

        $this->assertNull(Account::query()->find($accountB->id));
        $this->assertNull(Pillar::query()->find($pillarB->id));
        $this->assertNull(Content::query()->find($contentB->id));
        $this->assertNull(Task::query()->find($taskB->id));
        $this->assertNull(Report::query()->find($reportB->id));
        $this->assertNull(ChecklistTemplate::query()->find($templateB->id));

        // Switch acting user to Owner B
        $this->actingAs($ownerB);
        $this->assertSame([$accountB->id], Account::query()->pluck('id')->all());
        $this->assertSame([$pillarB->id], Pillar::query()->pluck('id')->all());
        $this->assertSame([$contentB->id], Content::query()->pluck('id')->all());
        $this->assertSame([$taskB->id], Task::query()->pluck('id')->all());
        $this->assertSame([$reportB->id], Report::query()->pluck('id')->all());
        $this->assertSame([$templateB->id], ChecklistTemplate::query()->pluck('id')->all());
    }

    public function test_user_cannot_access_modify_or_reference_other_workspace_via_http_endpoints(): void
    {
        $workspaceA = Workspace::factory()->create();
        $workspaceB = Workspace::factory()->create();

        $userA = User::factory()->create(['workspace_id' => $workspaceA->id, 'role' => Role::Owner]);
        User::factory()->create(['workspace_id' => $workspaceB->id, 'role' => Role::Owner]);

        $accountA = Account::factory()->create(['workspace_id' => $workspaceA->id, 'name' => 'Akun A']);
        $accountB = Account::factory()->create(['workspace_id' => $workspaceB->id, 'name' => 'Akun B']);
        $pillarB = Pillar::factory()->create(['workspace_id' => $workspaceB->id, 'name' => 'Pilar B']);
        $contentB = Content::factory()->create([
            'workspace_id' => $workspaceB->id,
            'account_id' => $accountB->id,
            'title' => 'Konten B',
        ]);

        // Direct ID URL access is blocked (404 via global scope route model binding)
        $this->actingAs($userA)->put("/accounts/{$accountB->id}", [
            'name' => 'Hack',
            'platform' => Platform::Instagram->value,
            'color' => '#e8883a',
            'weekly_target' => 1,
        ])->assertNotFound();

        $this->actingAs($userA)->post("/accounts/{$accountB->id}/archive")->assertNotFound();
        $this->actingAs($userA)->put("/contents/{$contentB->id}", [
            'title' => 'Hack',
            'account_id' => $accountA->id,
            'format' => ContentFormat::Feed->value,
            'status' => ContentStatus::Idea->value,
        ])->assertNotFound();
        $this->actingAs($userA)->delete("/contents/{$contentB->id}")->assertNotFound();
        $this->actingAs($userA)->post("/contents/{$contentB->id}/duplicate")->assertNotFound();

        // Form input referencing workspace B's account_id or pillar_id is rejected
        $this->actingAs($userA)->post('/contents', [
            'title' => 'Cross Tenant Content',
            'account_id' => $accountB->id,
            'format' => ContentFormat::Feed->value,
            'status' => ContentStatus::Idea->value,
        ])->assertSessionHasErrors('account_id');

        $this->actingAs($userA)->post('/contents', [
            'title' => 'Cross Tenant Pillar',
            'account_id' => $accountA->id,
            'pillar_id' => $pillarB->id,
            'format' => ContentFormat::Feed->value,
            'status' => ContentStatus::Idea->value,
        ])->assertSessionHasErrors('pillar_id');

        // Spoofing workspace_id in form input is ignored
        $this->actingAs($userA)->post('/accounts', [
            'workspace_id' => $workspaceB->id,
            'name' => 'Akun Baru A',
            'platform' => Platform::Instagram->value,
            'color' => '#e8883a',
            'weekly_target' => 2,
        ])->assertRedirect();

        $created = Account::withoutGlobalScope('workspace')->where('name', 'Akun Baru A')->firstOrFail();
        $this->assertSame($workspaceA->id, $created->workspace_id);
    }

    public function test_policies_enforce_workspace_and_distinguish_owner_from_member(): void
    {
        $workspaceA = Workspace::factory()->create();
        $workspaceB = Workspace::factory()->create();

        $ownerA = User::factory()->create(['workspace_id' => $workspaceA->id, 'role' => Role::Owner]);
        $memberA = User::factory()->member()->create(['workspace_id' => $workspaceA->id]);
        $ownerB = User::factory()->create(['workspace_id' => $workspaceB->id, 'role' => Role::Owner]);

        $accountA = Account::factory()->create(['workspace_id' => $workspaceA->id]);
        $pillarA = Pillar::factory()->create(['workspace_id' => $workspaceA->id]);
        $contentA = Content::factory()->create(['workspace_id' => $workspaceA->id, 'account_id' => $accountA->id]);
        $taskA = Task::factory()->create(['workspace_id' => $workspaceA->id]);
        $reportA = Report::factory()->create(['workspace_id' => $workspaceA->id, 'account_id' => $accountA->id]);
        $templateA = ChecklistTemplate::factory()->create(['workspace_id' => $workspaceA->id]);

        // Owner A allowed on own workspace
        $this->assertTrue(Gate::forUser($ownerA)->allows('delete', $accountA));
        $this->assertTrue(Gate::forUser($ownerA)->allows('delete', $pillarA));
        $this->assertTrue(Gate::forUser($ownerA)->allows('manageTeam', $workspaceA));
        $this->assertTrue(Gate::forUser($ownerA)->allows('viewBilling', $workspaceA));
        $this->assertTrue(Gate::forUser($ownerA)->allows('update', $contentA));
        $this->assertTrue(Gate::forUser($ownerA)->allows('update', $taskA));
        $this->assertTrue(Gate::forUser($ownerA)->allows('update', $reportA));
        $this->assertTrue(Gate::forUser($ownerA)->allows('delete', $templateA));

        // Member A can work on planner items, but cannot delete accounts/pillars/templates or manage team/billing
        $this->assertTrue(Gate::forUser($memberA)->allows('update', $accountA));
        $this->assertFalse(Gate::forUser($memberA)->allows('delete', $accountA));
        $this->assertFalse(Gate::forUser($memberA)->allows('delete', $pillarA));
        $this->assertFalse(Gate::forUser($memberA)->allows('delete', $templateA));
        $this->assertFalse(Gate::forUser($memberA)->allows('manageTeam', $workspaceA));
        $this->assertFalse(Gate::forUser($memberA)->allows('viewBilling', $workspaceA));
        $this->assertTrue(Gate::forUser($memberA)->allows('update', $contentA));
        $this->assertTrue(Gate::forUser($memberA)->allows('update', $taskA));
        $this->assertTrue(Gate::forUser($memberA)->allows('update', $reportA));
        $this->assertTrue(Gate::forUser($memberA)->allows('update', $templateA));

        // Owner B denied on all Workspace A models
        $this->assertFalse(Gate::forUser($ownerB)->allows('view', $workspaceA));
        $this->assertFalse(Gate::forUser($ownerB)->allows('view', $accountA));
        $this->assertFalse(Gate::forUser($ownerB)->allows('view', $pillarA));
        $this->assertFalse(Gate::forUser($ownerB)->allows('view', $contentA));
        $this->assertFalse(Gate::forUser($ownerB)->allows('view', $taskA));
        $this->assertFalse(Gate::forUser($ownerB)->allows('view', $reportA));
        $this->assertFalse(Gate::forUser($ownerB)->allows('view', $templateA));
    }

    public function test_admin_without_workspace_is_not_scoped_on_admin_routes(): void
    {
        $admin = User::factory()->admin()->create();
        $ws1 = Workspace::factory()->create(['name' => 'Tenant Satu']);
        $ws2 = Workspace::factory()->create(['name' => 'Tenant Dua']);
        User::factory()->create(['workspace_id' => $ws1->id, 'role' => Role::Owner, 'name' => 'Owner Satu']);
        User::factory()->create(['workspace_id' => $ws2->id, 'role' => Role::Owner, 'name' => 'Owner Dua']);

        $this->actingAs($admin)
            ->get('/admin/users')
            ->assertOk();
    }

    public function test_legacy_workspace_migrator_is_idempotent(): void
    {
        Plan::query()->where('code', 'starter')->first() ?? Plan::factory()->starter()->create();

        $legacyUser = User::factory()->create([
            'workspace_id' => null,
            'role' => Role::Owner,
            'name' => 'Legacy Customer',
        ]);

        $account = Account::factory()->create([
            'workspace_id' => null,
            'user_id' => $legacyUser->id,
        ]);
        // Force workspace_id null to simulate pre-migration row
        Account::withoutGlobalScope('workspace')->whereKey($account->id)->update(['workspace_id' => null]);

        $migrator = app(LegacyWorkspaceMigrator::class);
        $first = $migrator->run();

        $this->assertSame(1, $first['workspaces_created']);
        $this->assertSame(1, $first['accounts_updated']);

        $legacyUser->refresh();
        $this->assertNotNull($legacyUser->workspace_id);

        // Second run must be a safe no-op
        $second = $migrator->run();
        $this->assertSame(0, $second['workspaces_created']);
        $this->assertSame(0, $second['periods_created']);
        $this->assertSame(0, $second['accounts_updated']);
    }

    public function test_create_workspace_copies_default_checklist_templates(): void
    {
        $plan = Plan::query()->where('code', 'starter')->first() ?? Plan::factory()->starter()->create();
        $workspace = app(CreateWorkspace::class)->handle([
            'name' => 'Studio Baru',
            'plan_id' => $plan->id,
            'billing_cycle' => BillingCycle::Monthly,
        ]);

        $templates = ChecklistTemplate::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspace->id)
            ->with('items')
            ->get();

        $this->assertCount(6, $templates);
        foreach ($templates as $template) {
            $count = $template->items->count();
            $this->assertGreaterThanOrEqual(4, $count);
            $this->assertLessThanOrEqual(7, $count);
        }
    }

    public function test_username_is_unique_case_insensitively(): void
    {
        User::factory()->create(['username' => 'Budi.Santoso']);

        $this->expectException(QueryException::class);
        User::factory()->create(['username' => 'budi.santoso']);
    }
}
