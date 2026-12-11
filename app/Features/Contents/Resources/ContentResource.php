<?php

namespace App\Features\Contents\Resources;

use App\Enums\ContentStatus;
use App\Enums\Platform;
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
        $publishDate = $this->publish_date?->format('Y-m-d') ?? $this->publish_at?->format('Y-m-d');
        $effectiveType = $this->content_type?->value ?? $this->format->value;
        $effectiveTypeLabel = $this->content_type?->label() ?? $this->format->label();
        $resolvedPlatform = $this->platform ?? $this->account?->platform ?? Platform::Instagram;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'accountId' => $this->account_id,
            'platform' => $resolvedPlatform->value,
            'platformLabel' => $resolvedPlatform->label(),
            'account' => $this->whenLoaded('account', fn () => [
                'id' => $this->account->id,
                'name' => $this->account->name,
                'platform' => $resolvedPlatform->value,
                'platformLabel' => $resolvedPlatform->label(),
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
            'contentType' => $effectiveType,
            'contentTypeLabel' => $effectiveTypeLabel,
            'status' => $this->status->value,
            'statusLabel' => $this->status->label(),
            'publishAt' => $publishDate,
            'publishDate' => $publishDate,
            'isOverdue' => $this->publish_at !== null
                && $this->publish_at->endOfDay()->isPast()
                && $this->status !== ContentStatus::Published,
            'referenceUrl' => $this->reference_url,
            'briefUrl' => $this->brief_url,
            'designUrl' => $this->design_url ?? $this->asset_url,
            'hookText' => $this->hook_text,
            'bodyCopy' => $this->body_copy,
            'caption' => $this->caption,
            'productionNotes' => $this->production_notes,
            'assetUrl' => $this->asset_url ?? $this->design_url,
            'boardPosition' => $this->board_position,
            'createdByName' => $this->whenLoaded('creator', fn () => $this->creator?->name),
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
