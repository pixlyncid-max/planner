<?php

namespace App\Features\Tasks\Actions;

use App\Enums\TaskStatus;
use App\Models\Task;

class ToggleTaskDone
{
    /**
     * @return array{task: Task, previousStatus: TaskStatus}
     */
    public function handle(Task $task, ?TaskStatus $targetStatus = null): array
    {
        $previousStatus = $task->status;

        $nextStatus = $targetStatus ?? ($previousStatus === TaskStatus::Done
            ? TaskStatus::NotStarted
            : TaskStatus::Done);

        $task->update([
            'status' => $nextStatus,
            'completed_at' => $nextStatus === TaskStatus::Done ? now() : null,
        ]);

        return [
            'task' => $task->fresh(),
            'previousStatus' => $previousStatus,
        ];
    }
}
