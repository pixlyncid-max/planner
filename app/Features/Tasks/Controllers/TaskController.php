<?php

namespace App\Features\Tasks\Controllers;

use App\Enums\TaskStatus;
use App\Features\ChecklistTemplates\Resources\ChecklistTemplateResource;
use App\Features\Tasks\Actions\ApplyChecklistTemplateToTasks;
use App\Features\Tasks\Actions\DeleteTask;
use App\Features\Tasks\Actions\SaveTask;
use App\Features\Tasks\Actions\ToggleTaskDone;
use App\Features\Tasks\Requests\ApplyChecklistTemplateRequest;
use App\Features\Tasks\Requests\StoreTaskRequest;
use App\Features\Tasks\Requests\UpdateTaskRequest;
use App\Features\Tasks\Resources\TaskResource;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\ChecklistTemplate;
use App\Models\Content;
use App\Models\Task;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $workspace = $user->workspace()->with('plan')->first();
        $hasTeam = (bool) ($workspace?->plan?->can_add_members ?? false);

        $rawAccountId = $request->query('akun');
        $activeAccountId = null;
        if (is_numeric($rawAccountId)) {
            $candidateId = (int) $rawAccountId;
            if (Account::query()->active()->whereKey($candidateId)->exists()) {
                $activeAccountId = $candidateId;
            }
        }

        $activeStatus = TaskStatus::tryFrom((string) $request->query('status', ''));
        $rawAssignee = $request->query('pj');
        $activeAssigneeId = is_numeric($rawAssignee) ? (int) $rawAssignee : null;
        $search = trim((string) $request->query('q', ''));

        $query = Task::query()
            ->with(['account', 'content', 'assignee'])
            ->orderBy('end_date', 'asc')
            ->orderBy('id', 'asc');

        if ($activeAccountId !== null) {
            $query->where('account_id', $activeAccountId);
        }

        if ($activeStatus !== null) {
            $query->where('status', $activeStatus->value);
        }

        if ($activeAssigneeId !== null) {
            $query->where('assigned_to', $activeAssigneeId);
        }

        if ($search !== '') {
            $pattern = '%'.$search.'%';
            $query->where(function (Builder $q) use ($pattern): void {
                $q->where('title', 'like', $pattern);
            });
        }

        $teamMembers = $hasTeam && $workspace
            ? User::query()
                ->where('workspace_id', $workspace->id)
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn (User $member) => [
                    'id' => $member->id,
                    'name' => $member->name,
                ])
                ->values()
                ->all()
            : [];

        $contentsOptions = Content::query()
            ->whereHas('account', fn (Builder $q) => $q->active())
            ->orderByDesc('id')
            ->limit(100)
            ->get(['id', 'title', 'publish_date', 'publish_at'])
            ->map(fn (Content $content) => [
                'id' => $content->id,
                'title' => $content->title,
                'publishDate' => $content->publish_date?->toDateString()
                    ?? $content->publish_at?->toDateString(),
            ])
            ->values()
            ->all();

        $templates = ChecklistTemplate::query()
            ->active()
            ->with('items')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $preselectContentId = is_numeric($request->query('dari_template_konten'))
            ? (int) $request->query('dari_template_konten')
            : null;

        return Inertia::render('Tasks/Index', [
            'activeAccountId' => $activeAccountId,
            'activeStatus' => $activeStatus?->value,
            'activeAssigneeId' => $activeAssigneeId,
            'search' => $search,
            'hasTeam' => $hasTeam,
            'teamMembers' => $teamMembers,
            'contentsOptions' => $contentsOptions,
            'templatesOptions' => ChecklistTemplateResource::collection($templates)->resolve($request),
            'preselectContentId' => $preselectContentId,
            'tasks' => TaskResource::collection($query->get())->resolve($request),
        ]);
    }

    public function applyTemplate(
        ApplyChecklistTemplateRequest $request,
        ApplyChecklistTemplateToTasks $action,
    ): RedirectResponse {
        $this->authorize('create', Task::class);

        $validated = $request->validated();
        $template = ChecklistTemplate::query()->findOrFail($validated['template_id']);
        $content = isset($validated['content_id']) && $validated['content_id'] !== null
            ? Content::query()->findOrFail($validated['content_id'])
            : null;
        $referenceDate = isset($validated['reference_date']) && $validated['reference_date'] !== ''
            ? CarbonImmutable::parse((string) $validated['reference_date'])
            : null;
        $items = $validated['items'] ?? null;

        $created = $action->handle($request->user(), $template, $content, $referenceDate, $items);

        return back()->with('success', "{$created->count()} tugas dibuat");
    }

    public function store(StoreTaskRequest $request, SaveTask $action): RedirectResponse
    {
        $this->authorize('create', Task::class);

        $action->handle($request->user(), $request->validated());

        return back()->with('success', 'Tugas disimpan');
    }

    public function update(UpdateTaskRequest $request, Task $task, SaveTask $action): RedirectResponse
    {
        $this->authorize('update', $task);

        $action->handle($request->user(), $request->validated(), $task);

        return back()->with('success', 'Tugas disimpan');
    }

    public function toggleDone(Request $request, Task $task, ToggleTaskDone $action): RedirectResponse
    {
        $this->authorize('update', $task);

        $targetStatus = TaskStatus::tryFrom((string) $request->input('status', ''));
        $result = $action->handle($task, $targetStatus);

        $response = back();

        if ($result['task']->status === TaskStatus::Done) {
            return $response
                ->with('success', 'Tugas selesai')
                ->with('toggled_task', [
                    'id' => $result['task']->id,
                    'previousStatus' => $result['previousStatus']->value,
                ]);
        }

        return $response->with('success', 'Status tugas diperbarui');
    }

    public function destroy(Task $task, DeleteTask $action): RedirectResponse
    {
        $this->authorize('delete', $task);

        $action->handle($task);

        return back()->with('success', 'Tugas dihapus');
    }
}
