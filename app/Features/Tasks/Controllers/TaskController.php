<?php

namespace App\Features\Tasks\Controllers;

use App\Enums\TaskStatus;
use App\Features\Tasks\Actions\DeleteTask;
use App\Features\Tasks\Actions\SaveTask;
use App\Features\Tasks\Actions\ToggleTaskDone;
use App\Features\Tasks\Requests\StoreTaskRequest;
use App\Features\Tasks\Requests\UpdateTaskRequest;
use App\Features\Tasks\Resources\TaskResource;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Content;
use App\Models\Task;
use App\Models\User;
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
            ->get(['id', 'title'])
            ->map(fn (Content $content) => [
                'id' => $content->id,
                'title' => $content->title,
            ])
            ->values()
            ->all();

        return Inertia::render('Tasks/Index', [
            'activeAccountId' => $activeAccountId,
            'activeStatus' => $activeStatus?->value,
            'activeAssigneeId' => $activeAssigneeId,
            'search' => $search,
            'hasTeam' => $hasTeam,
            'teamMembers' => $teamMembers,
            'contentsOptions' => $contentsOptions,
            'tasks' => TaskResource::collection($query->get())->resolve($request),
        ]);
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
