<?php

namespace App\Actions\Contents;

use App\Models\ChecklistItem;
use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use App\Models\Content;

class ApplyChecklistTemplate
{
    public function handle(Content $content): void
    {
        if ($content->workspace_id === null) {
            return;
        }

        $contentType = $content->content_type?->value ?? $content->format?->value ?? $content->format;
        if ($contentType === null) {
            return;
        }

        $template = ChecklistTemplate::withoutGlobalScope('workspace')
            ->where('workspace_id', $content->workspace_id)
            ->where('content_type', $contentType)
            ->whereNull('archived_at')
            ->with('items')
            ->orderBy('sort_order')
            ->first();

        if ($template === null || $template->items->isEmpty()) {
            return;
        }

        $rows = $template->items->map(fn (ChecklistTemplateItem $item) => [
            'content_id' => $content->id,
            'label' => $item->title,
            'is_done' => false,
            'sort_order' => $item->sort_order,
        ])->all();

        ChecklistItem::query()->insert($rows);
    }
}
