<?php

namespace App\Features\Tasks\Actions;

use App\Enums\TaskStatus;
use App\Models\Task;
use App\Models\User;

class SaveTask
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function handle(User $actor, array $attributes, ?Task $existing = null): Task
    {
        $workspace = $actor->workspace()->with('plan')->firstOrFail();
        $canAssignTeam = (bool) ($workspace->plan?->can_add_members ?? false);

        $status = TaskStatus::from((string) $attributes['status']);
        $completedAt = $status === TaskStatus::Done
            ? ($existing?->completed_at ?? now())
            : null;

        $payload = [
            'workspace_id' => $workspace->id,
            'title' => (string) $attributes['title'],
            'description' => $attributes['description'] ?? null,
            'status' => $status,
            'start_date' => (string) $attributes['start_date'],
            'end_date' => (string) $attributes['end_date'],
            'account_id' => isset($attributes['account_id']) && $attributes['account_id'] !== null
                ? (int) $attributes['account_id']
                : null,
            'content_id' => isset($attributes['content_id']) && $attributes['content_id'] !== null
                ? (int) $attributes['content_id']
                : null,
            'assigned_to' => $canAssignTeam && isset($attributes['assigned_to']) && $attributes['assigned_to'] !== null
                ? (int) $attributes['assigned_to']
                : null,
            'completed_at' => $completedAt,
        ];

        if ($existing !== null) {
            $existing->update($payload);

            return $existing->fresh();
        }

        $nextOrder = ((int) Task::query()->max('sort_order')) + 1;

        return Task::create([
            ...$payload,
            'sort_order' => $nextOrder,
            'created_by' => $actor->id,
        ]);
    }
}
