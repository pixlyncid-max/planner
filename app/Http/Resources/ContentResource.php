<?php

namespace App\Http\Resources;

use App\Enums\ContentStatus;
use App\Models\Content;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Content
 */
class ContentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'accountId' => $this->account_id,
            'account' => $this->whenLoaded('account', fn () => [
                'id' => $this->account->id,
                'name' => $this->account->name,
                'platform' => $this->account->platform->value,
                'platformLabel' => $this->account->platform->label(),
                'color' => $this->account->color,
            ]),
            'pillarId' => $this->pillar_id,
            'pillar' => $this->whenLoaded('pillar', fn () => $this->pillar ? [
                'id' => $this->pillar->id,
                'name' => $this->pillar->name,
                'color' => $this->pillar->color,
            ] : null),
            'format' => $this->format->value,
            'formatLabel' => $this->format->label(),
            'status' => $this->status->value,
            'statusLabel' => $this->status->label(),
            'publishAt' => $this->publish_at?->format('Y-m-d'),
            'isOverdue' => $this->publish_at !== null
                && $this->publish_at->endOfDay()->isPast()
                && $this->status !== ContentStatus::Published,
            'caption' => $this->caption,
            'productionNotes' => $this->production_notes,
            'assetUrl' => $this->asset_url,
            'boardPosition' => $this->board_position,
            'checklistTotal' => (int) ($this->checklist_total ?? 0),
            'checklistDone' => (int) ($this->checklist_done ?? 0),
            'checklistItems' => $this->whenLoaded('checklistItems', fn () => $this->checklistItems->map(fn ($item) => [
                'id' => $item->id,
                'label' => $item->label,
                'isDone' => $item->is_done,
                'sortOrder' => $item->sort_order,
            ])->values()),
        ];
    }
}
