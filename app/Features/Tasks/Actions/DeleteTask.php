<?php

namespace App\Features\Tasks\Actions;

use App\Models\Task;

class DeleteTask
{
    public function handle(Task $task): void
    {
        $task->delete();
    }
}
