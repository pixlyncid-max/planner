<?php

namespace App\Features\Tasks\Actions;

use App\Enums\TaskStatus;
use App\Models\ChecklistTemplate;
use App\Models\Content;
use App\Models\Task;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ApplyChecklistTemplateToTasks
{
    /**
     * @param  list<array{title: string, start_date: string, end_date: string}>|null  $overrides
     * @return Collection<int, Task>
     */
    public function handle(
        User $actor,
        ChecklistTemplate $template,
        ?Content $content = null,
        ?CarbonImmutable $referenceDate = null,
        ?array $overrides = null,
    ): Collection {
        abort_if($template->workspace_id !== $actor->workspace_id, 404);
        if ($content !== null) {
            abort_if($content->workspace_id !== $actor->workspace_id, 404);
        }

        $resolvedRef = $referenceDate
            ?? ($content?->publish_date ? CarbonImmutable::instance($content->publish_date) : null)
            ?? ($content?->publish_at ? CarbonImmutable::instance($content->publish_at) : null)
            ?? CarbonImmutable::now();

        return DB::transaction(function () use ($actor, $template, $content, $resolvedRef, $overrides): Collection {
            $nextSort = ((int) Task::query()->max('sort_order')) + 1;
            $created = collect();

            if ($overrides !== null && $overrides !== []) {
                foreach ($overrides as $index => $row) {
                    $created->push(Task::create([
                        'workspace_id' => $actor->workspace_id,
                        'title' => trim($row['title']),
                        'description' => null,
                        'status' => TaskStatus::NotStarted,
                        'start_date' => $row['start_date'],
                        'end_date' => $row['end_date'],
                        'account_id' => $content?->account_id,
                        'content_id' => $content?->id,
                        'assigned_to' => null,
                        'sort_order' => $nextSort + $index,
                        'created_by' => $actor->id,
                    ]));
                }

                return $created;
            }

            $template->loadMissing('items');
            foreach ($template->items as $index => $item) {
                $startDate = $resolvedRef->addDays($item->start_offset_days)->toDateString();
                $endDate = $resolvedRef->addDays($item->end_offset_days)->toDateString();

                $created->push(Task::create([
                    'workspace_id' => $actor->workspace_id,
                    'title' => $item->title,
                    'description' => null,
                    'status' => TaskStatus::NotStarted,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'account_id' => $content?->account_id,
                    'content_id' => $content?->id,
                    'assigned_to' => null,
                    'sort_order' => $nextSort + $index,
                    'created_by' => $actor->id,
                ]));
            }

            return $created;
        });
    }
}
