<?php

namespace App\Features\Tasks\Resources;

use App\Enums\TaskStatus;
use App\Models\Task;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Task
 */
class TaskResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $today = CarbonImmutable::now($timezone)->startOfDay();
        $endDate = $this->end_date ? CarbonImmutable::instance($this->end_date)->startOfDay() : null;

        $isOverdue = $this->status !== TaskStatus::Done
            && $endDate !== null
            && $endDate->lt($today);

        $overdueDays = $isOverdue ? (int) $endDate->diffInDays($today) : 0;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status->value,
            'statusLabel' => $this->status->label(),
            'startDate' => $this->start_date?->format('Y-m-d'),
            'endDate' => $this->end_date?->format('Y-m-d'),
            'isOverdue' => $isOverdue,
            'overdueDays' => $overdueDays,
            'completedAt' => $this->completed_at?->toIso8601String(),
            'accountId' => $this->account_id,
            'account' => $this->whenLoaded('account', fn () => $this->account ? [
                'id' => $this->account->id,
                'name' => $this->account->name,
                'platformLabel' => $this->account->platform->label(),
                'color' => $this->account->color,
            ] : null),
            'contentId' => $this->content_id,
            'content' => $this->whenLoaded('content', fn () => $this->content ? [
                'id' => $this->content->id,
                'title' => $this->content->title,
            ] : null),
            'assignedTo' => $this->assigned_to,
            'assignee' => $this->whenLoaded('assignee', fn () => $this->assignee ? [
                'id' => $this->assignee->id,
                'name' => $this->assignee->name,
            ] : null),
        ];
    }
}
