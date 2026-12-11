<?php

namespace App\Features\ChecklistTemplates\Resources;

use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ChecklistTemplate
 */
class ChecklistTemplateResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'contentType' => $this->content_type?->value,
            'contentTypeLabel' => $this->content_type?->label(),
            'sortOrder' => $this->sort_order,
            'itemsCount' => $this->items->count(),
            'items' => $this->items->map(fn (ChecklistTemplateItem $item) => [
                'id' => $item->id,
                'title' => $item->title,
                'start_offset_days' => $item->start_offset_days,
                'end_offset_days' => $item->end_offset_days,
                'sort_order' => $item->sort_order,
            ])->values()->all(),
        ];
    }
}
