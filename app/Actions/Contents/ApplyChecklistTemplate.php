<?php

namespace App\Actions\Contents;

use App\Models\ChecklistItem;
use App\Models\ChecklistTemplate;
use App\Models\Content;

class ApplyChecklistTemplate
{
    public function handle(Content $content): void
    {
        $templates = ChecklistTemplate::query()
            ->where('user_id', $content->user_id)
            ->where('format', $content->format)
            ->orderBy('sort_order')
            ->get(['label', 'sort_order']);

        if ($templates->isEmpty()) {
            return;
        }

        $rows = $templates->map(fn (ChecklistTemplate $template) => [
            'content_id' => $content->id,
            'label' => $template->label,
            'is_done' => false,
            'sort_order' => $template->sort_order,
        ])->all();

        ChecklistItem::query()->insert($rows);
    }
}
