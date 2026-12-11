<?php

namespace App\Features\ChecklistTemplates\Actions;

use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class SaveChecklistTemplate
{
    /**
     * @param  array{name: string, description?: string|null, content_type?: string|null, items: list<array{title: string, start_offset_days: int, end_offset_days: int}>}  $data
     */
    public function handle(User $actor, array $data, ?ChecklistTemplate $existing = null): ChecklistTemplate
    {
        return DB::transaction(function () use ($actor, $data, $existing): ChecklistTemplate {
            if ($existing === null) {
                $nextOrder = ((int) ChecklistTemplate::query()->max('sort_order')) + 1;
                $template = ChecklistTemplate::create([
                    'workspace_id' => $actor->workspace_id,
                    'name' => trim($data['name']),
                    'description' => isset($data['description']) && trim((string) $data['description']) !== ''
                        ? trim((string) $data['description'])
                        : null,
                    'content_type' => ($data['content_type'] ?? null) ?: null,
                    'sort_order' => $nextOrder,
                ]);
            } else {
                $template = $existing;
                $template->update([
                    'name' => trim($data['name']),
                    'description' => isset($data['description']) && trim((string) $data['description']) !== ''
                        ? trim((string) $data['description'])
                        : null,
                    'content_type' => ($data['content_type'] ?? null) ?: null,
                ]);
                $template->items()->delete();
            }

            foreach ($data['items'] as $index => $item) {
                ChecklistTemplateItem::create([
                    'workspace_id' => $template->workspace_id,
                    'template_id' => $template->id,
                    'title' => trim($item['title']),
                    'start_offset_days' => (int) $item['start_offset_days'],
                    'end_offset_days' => (int) $item['end_offset_days'],
                    'sort_order' => $index + 1,
                ]);
            }

            return $template->fresh('items');
        });
    }
}
