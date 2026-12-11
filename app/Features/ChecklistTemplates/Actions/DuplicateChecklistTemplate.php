<?php

namespace App\Features\ChecklistTemplates\Actions;

use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use Illuminate\Support\Facades\DB;

class DuplicateChecklistTemplate
{
    public function handle(ChecklistTemplate $source): ChecklistTemplate
    {
        return DB::transaction(function () use ($source): ChecklistTemplate {
            $source->loadMissing('items');
            $nextOrder = ((int) ChecklistTemplate::query()->max('sort_order')) + 1;

            $baseName = $source->name.' (Salinan)';
            $name = $baseName;
            $counter = 2;
            while (ChecklistTemplate::query()->where('name', $name)->exists()) {
                $name = $source->name." (Salinan {$counter})";
                $counter++;
            }

            $copy = ChecklistTemplate::create([
                'workspace_id' => $source->workspace_id,
                'name' => mb_substr($name, 0, 80),
                'description' => $source->description,
                'content_type' => $source->content_type,
                'sort_order' => $nextOrder,
            ]);

            foreach ($source->items as $item) {
                ChecklistTemplateItem::create([
                    'workspace_id' => $copy->workspace_id,
                    'template_id' => $copy->id,
                    'title' => $item->title,
                    'start_offset_days' => $item->start_offset_days,
                    'end_offset_days' => $item->end_offset_days,
                    'sort_order' => $item->sort_order,
                ]);
            }

            return $copy->fresh('items');
        });
    }
}
