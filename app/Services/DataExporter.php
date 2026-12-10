<?php

namespace App\Services;

use App\Models\Account;
use App\Models\ChecklistItem;
use App\Models\ChecklistTemplate;
use App\Models\Content;
use App\Models\Pillar;

class DataExporter
{
    public const SCHEMA_VERSION = 1;

    /**
     * Build a complete JSON-serializable snapshot of all planner data.
     *
     * @return array<string, mixed>
     */
    public function exportJsonArray(): array
    {
        return [
            'schema_version' => self::SCHEMA_VERSION,
            'exported_at' => now()->toIso8601String(),
            'accounts' => Account::query()
                ->orderBy('id')
                ->get()
                ->map(fn (Account $account) => [
                    'id' => $account->id,
                    'name' => $account->name,
                    'platform' => $account->platform->value,
                    'color' => $account->color,
                    'weekly_target' => $account->weekly_target,
                    'sort_order' => $account->sort_order,
                    'archived_at' => $account->archived_at?->toIso8601String(),
                    'created_at' => $account->created_at?->toIso8601String(),
                    'updated_at' => $account->updated_at?->toIso8601String(),
                ])
                ->all(),
            'pillars' => Pillar::query()
                ->orderBy('id')
                ->get()
                ->map(fn (Pillar $pillar) => [
                    'id' => $pillar->id,
                    'name' => $pillar->name,
                    'color' => $pillar->color,
                    'archived_at' => $pillar->archived_at?->toIso8601String(),
                    'created_at' => $pillar->created_at?->toIso8601String(),
                    'updated_at' => $pillar->updated_at?->toIso8601String(),
                ])
                ->all(),
            'contents' => Content::query()
                ->orderBy('id')
                ->get()
                ->map(fn (Content $content) => [
                    'id' => $content->id,
                    'account_id' => $content->account_id,
                    'pillar_id' => $content->pillar_id,
                    'title' => $content->title,
                    'format' => $content->format->value,
                    'status' => $content->status->value,
                    'publish_at' => $content->publish_at?->format('Y-m-d H:i:s'),
                    'caption' => $content->caption,
                    'production_notes' => $content->production_notes,
                    'asset_url' => $content->asset_url,
                    'board_position' => $content->board_position,
                    'created_at' => $content->created_at?->toIso8601String(),
                    'updated_at' => $content->updated_at?->toIso8601String(),
                ])
                ->all(),
            'checklist_items' => ChecklistItem::query()
                ->orderBy('id')
                ->get()
                ->map(fn (ChecklistItem $item) => [
                    'id' => $item->id,
                    'content_id' => $item->content_id,
                    'label' => $item->label,
                    'is_done' => $item->is_done,
                    'sort_order' => $item->sort_order,
                ])
                ->all(),
            'checklist_templates' => ChecklistTemplate::query()
                ->orderBy('id')
                ->get()
                ->map(fn (ChecklistTemplate $template) => [
                    'id' => $template->id,
                    'format' => $template->format->value,
                    'label' => $template->label,
                    'sort_order' => $template->sort_order,
                ])
                ->all(),
        ];
    }

    /**
     * Build UTF-8 with BOM CSV of contents, optionally filtered by active account.
     */
    public function exportCsv(?int $accountId = null): string
    {
        $contents = Content::query()
            ->with(['account', 'pillar'])
            ->withCount([
                'checklistItems as checklist_total',
                'checklistItems as checklist_done' => fn ($q) => $q->where('is_done', true),
            ])
            ->whereHas('account', fn ($q) => $q->active())
            ->forAccount($accountId)
            ->orderedForTable()
            ->get();

        $stream = fopen('php://temp', 'r+');
        fwrite($stream, "\xEF\xBB\xBF");

        fputcsv($stream, [
            'Judul',
            'Akun',
            'Platform',
            'Format',
            'Status',
            'Tanggal Tayang',
            'Pilar',
            'Checklist',
            'Link Aset',
            'Caption',
            'Catatan Produksi',
        ]);

        foreach ($contents as $content) {
            $checklistText = $content->checklist_total > 0
                ? "{$content->checklist_done}/{$content->checklist_total}"
                : '';

            fputcsv($stream, [
                $content->title,
                $content->account->name,
                $content->account->platform->label(),
                $content->format->label(),
                $content->status->label(),
                $content->publish_at?->format('Y-m-d') ?? '',
                $content->pillar?->name ?? '',
                $checklistText,
                $content->asset_url ?? '',
                $content->caption ?? '',
                $content->production_notes ?? '',
            ]);
        }

        rewind($stream);
        $csv = (string) stream_get_contents($stream);
        fclose($stream);

        return $csv;
    }
}
