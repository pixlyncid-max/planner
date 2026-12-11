<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Enums\TaskStatus;
use App\Models\Account;
use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use App\Models\Content;
use App\Models\Plan;
use App\Models\Task;
use App\Models\User;
use App\Models\Workspace;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class TaskFeatureTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_task_validates_dates_and_tracks_completed_at(): void
    {
        $owner = User::factory()->create();

        // end_date before start_date rejected
        $this->actingAs($owner)
            ->post('/tasks', [
                'title' => 'Tugas Tanggal Salah',
                'start_date' => '2026-12-15',
                'end_date' => '2026-12-10',
                'status' => TaskStatus::NotStarted->value,
            ])
            ->assertSessionHasErrors([
                'end_date' => 'Tanggal selesai tidak boleh sebelum tanggal mulai.',
            ]);

        // Valid create
        $this->actingAs($owner)
            ->post('/tasks', [
                'title' => 'Siapkan Brief',
                'start_date' => '2026-12-10',
                'end_date' => '2026-12-12',
                'status' => TaskStatus::InProgress->value,
            ])
            ->assertRedirect()
            ->assertSessionHas('success', 'Tugas disimpan');

        $task = Task::withoutGlobalScope('workspace')
            ->where('workspace_id', $owner->workspace_id)
            ->where('title', 'Siapkan Brief')
            ->firstOrFail();

        $this->assertNull($task->completed_at);

        // Toggle done sets completed_at and flashes toggled_task for Urungkan
        $this->actingAs($owner)
            ->patch("/tasks/{$task->id}/toggle-done")
            ->assertRedirect()
            ->assertSessionHas('toggled_task', [
                'id' => $task->id,
                'previousStatus' => TaskStatus::InProgress->value,
            ]);

        $task->refresh();
        $this->assertSame(TaskStatus::Done, $task->status);
        $this->assertNotNull($task->completed_at);

        // Reopen clears completed_at
        $this->actingAs($owner)
            ->patch("/tasks/{$task->id}/toggle-done", [
                'status' => TaskStatus::InProgress->value,
            ])
            ->assertRedirect();

        $task->refresh();
        $this->assertSame(TaskStatus::InProgress, $task->status);
        $this->assertNull($task->completed_at);
    }

    public function test_overdue_indicator_and_filters_work_correctly(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 12, 10, 12, 0, 0, 'Asia/Jakarta'));

        $pro = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();
        $workspace = Workspace::factory()->create(['plan_id' => $pro->id]);
        $owner = User::factory()->create(['workspace_id' => $workspace->id, 'role' => Role::Owner]);
        $member = User::factory()->member()->create(['workspace_id' => $workspace->id, 'name' => 'Rina']);
        $account = Account::factory()->create(['workspace_id' => $workspace->id]);

        // Overdue (end_date Dec 8, status in_progress)
        Task::factory()->create([
            'workspace_id' => $workspace->id,
            'title' => 'Tugas Terlambat',
            'status' => TaskStatus::InProgress,
            'start_date' => '2026-12-05',
            'end_date' => '2026-12-08',
            'account_id' => $account->id,
            'assigned_to' => $member->id,
        ]);

        // Done on Dec 8 -> NOT overdue
        Task::factory()->create([
            'workspace_id' => $workspace->id,
            'title' => 'Tugas Sudah Selesai',
            'status' => TaskStatus::Done,
            'start_date' => '2026-12-05',
            'end_date' => '2026-12-08',
            'completed_at' => now(),
        ]);

        $this->actingAs($owner)
            ->get("/tugas?akun={$account->id}&pj={$member->id}&q=Terlambat")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Tasks/Index')
                ->where('hasTeam', true)
                ->has('tasks', 1)
                ->where('tasks.0.title', 'Tugas Terlambat')
                ->where('tasks.0.isOverdue', true)
                ->where('tasks.0.overdueDays', 2),
            );
    }

    public function test_cannot_assign_or_access_tasks_across_workspaces(): void
    {
        $pro = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();
        $wsA = Workspace::factory()->create(['plan_id' => $pro->id]);
        $wsB = Workspace::factory()->create(['plan_id' => $pro->id]);

        $ownerA = User::factory()->create(['workspace_id' => $wsA->id, 'role' => Role::Owner]);
        $memberB = User::factory()->member()->create(['workspace_id' => $wsB->id]);
        $taskB = Task::factory()->create(['workspace_id' => $wsB->id]);

        // Cannot assign task in workspace A to member in workspace B
        $this->actingAs($ownerA)
            ->post('/tasks', [
                'title' => 'Cross Tenant Assign',
                'start_date' => '2026-12-10',
                'end_date' => '2026-12-12',
                'status' => TaskStatus::NotStarted->value,
                'assigned_to' => $memberB->id,
            ])
            ->assertSessionHasErrors('assigned_to');

        // Cannot toggle or delete workspace B task
        $this->actingAs($ownerA)->patch("/tasks/{$taskB->id}/toggle-done")->assertNotFound();
        $this->actingAs($ownerA)->delete("/tasks/{$taskB->id}")->assertNotFound();
    }

    public function test_apply_checklist_template_creates_tasks_with_relative_dates_and_isolates_changes(): void
    {
        $owner = User::factory()->create(['role' => Role::Owner]);
        $account = Account::factory()->create(['workspace_id' => $owner->workspace_id]);
        $content = Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'publish_date' => '2026-12-20',
            'publish_at' => '2026-12-20 09:00:00',
        ]);

        $template = ChecklistTemplate::create([
            'workspace_id' => $owner->workspace_id,
            'name' => 'Template Uji',
            'sort_order' => 1,
        ]);
        $step1 = ChecklistTemplateItem::create([
            'workspace_id' => $owner->workspace_id,
            'template_id' => $template->id,
            'title' => 'Tulis naskah',
            'start_offset_days' => -6,
            'end_offset_days' => -5,
            'sort_order' => 1,
        ]);
        ChecklistTemplateItem::create([
            'workspace_id' => $owner->workspace_id,
            'template_id' => $template->id,
            'title' => 'Tayang',
            'start_offset_days' => 0,
            'end_offset_days' => 0,
            'sort_order' => 2,
        ]);

        $this->actingAs($owner)
            ->post('/tasks/from-template', [
                'template_id' => $template->id,
                'content_id' => $content->id,
            ])
            ->assertRedirect();

        $task1 = Task::query()->where('title', 'Tulis naskah')->firstOrFail();
        $this->assertSame($owner->workspace_id, $task1->workspace_id);
        $this->assertSame($content->id, $task1->content_id);
        $this->assertSame($account->id, $task1->account_id);
        $this->assertSame(TaskStatus::NotStarted, $task1->status);
        $this->assertSame('2026-12-14', $task1->start_date->toDateString());
        $this->assertSame('2026-12-15', $task1->end_date->toDateString());

        $task2 = Task::query()->where('title', 'Tayang')->firstOrFail();
        $this->assertSame('2026-12-20', $task2->start_date->toDateString());
        $this->assertSame('2026-12-20', $task2->end_date->toDateString());

        // Updating template later must not affect already-created tasks
        $step1->update(['title' => 'Naskah Diubah']);
        $this->assertDatabaseHas('tasks', ['title' => 'Tulis naskah']);
        $this->assertDatabaseMissing('tasks', ['title' => 'Naskah Diubah']);
    }

    public function test_apply_template_requires_manual_reference_date_when_content_has_no_publish_date(): void
    {
        $owner = User::factory()->create(['role' => Role::Owner]);
        $account = Account::factory()->create(['workspace_id' => $owner->workspace_id]);
        $content = Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'publish_date' => null,
            'publish_at' => null,
        ]);
        $template = ChecklistTemplate::create([
            'workspace_id' => $owner->workspace_id,
            'name' => 'Template Kosong',
            'sort_order' => 1,
        ]);
        ChecklistTemplateItem::create([
            'workspace_id' => $owner->workspace_id,
            'template_id' => $template->id,
            'title' => 'Langkah 1',
            'start_offset_days' => -2,
            'end_offset_days' => -1,
            'sort_order' => 1,
        ]);

        $this->actingAs($owner)
            ->post('/tasks/from-template', [
                'template_id' => $template->id,
                'content_id' => $content->id,
            ])
            ->assertSessionHasErrors('reference_date');
    }
}
