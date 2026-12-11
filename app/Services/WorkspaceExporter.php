<?php

namespace App\Services;

use App\Models\Account;
use App\Models\ChecklistTemplate;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Report;
use App\Models\Task;

class WorkspaceExporter
{
    public const SCHEMA_VERSION = 2;

    /**
     * Build a complete JSON-serializable snapshot of a single workspace.
     *
     * @return array<string, mixed>
     */
    public function exportJsonArray(int $workspaceId): array
    {
        $accounts = Account::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspaceId)
            ->orderBy('id')
            ->get()
            ->map(fn (Account $account) => [
                'id' => $account->id,
                'name' => $account->name,
                'platform' => $account->platform->value,
                'color' => $account->color,
                'weekly_target' => $account->weekly_target,
                'monthly_target' => $account->monthly_target,
                'sort_order' => $account->sort_order,
                'archived_at' => $account->archived_at?->toIso8601String(),
                'created_at' => $account->created_at?->toIso8601String(),
                'updated_at' => $account->updated_at?->toIso8601String(),
            ])
            ->all();

        $pillars = Pillar::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspaceId)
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
            ->all();

        $contents = Content::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspaceId)
            ->orderBy('id')
            ->get()
            ->map(fn (Content $content) => [
                'id' => $content->id,
                'account_id' => $content->account_id,
                'pillar_id' => $content->pillar_id,
                'title' => $content->title,
                'content_type' => $content->content_type?->value ?? $content->format->value,
                'status' => $content->status->value,
                'publish_date' => $content->publish_date?->format('Y-m-d'),
                'publish_time' => $content->publish_time,
                'reference_url' => $content->reference_url,
                'brief_url' => $content->brief_url,
                'design_url' => $content->design_url,
                'hook_text' => $content->hook_text,
                'body_copy' => $content->body_copy,
                'caption' => $content->caption,
                'board_position' => $content->board_position,
                'created_at' => $content->created_at?->toIso8601String(),
                'updated_at' => $content->updated_at?->toIso8601String(),
            ])
            ->all();

        $tasks = Task::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspaceId)
            ->orderBy('id')
            ->get()
            ->map(fn (Task $task) => [
                'id' => $task->id,
                'title' => $task->title,
                'description' => $task->description,
                'status' => $task->status->value,
                'start_date' => $task->start_date->format('Y-m-d'),
                'end_date' => $task->end_date->format('Y-m-d'),
                'account_id' => $task->account_id,
                'content_id' => $task->content_id,
                'assigned_to' => $task->assigned_to,
                'completed_at' => $task->completed_at?->toIso8601String(),
                'created_at' => $task->created_at?->toIso8601String(),
            ])
            ->all();

        $reports = Report::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspaceId)
            ->orderBy('id')
            ->get()
            ->map(fn (Report $report) => [
                'id' => $report->id,
                'account_id' => $report->account_id,
                'content_id' => $report->content_id,
                'pillar_id' => $report->pillar_id,
                'title' => $report->title,
                'posted_date' => $report->posted_date->format('Y-m-d'),
                'evaluation' => $report->evaluation,
                'impressions' => $report->impressions,
                'reach' => $report->reach,
                'views' => $report->views,
                'likes' => $report->likes,
                'comments' => $report->comments,
                'shares' => $report->shares,
                'saves' => $report->saves,
                'link_clicks' => $report->link_clicks,
                'follower_gain' => $report->follower_gain,
                'engagement_rate' => $report->engagement_rate !== null ? (float) $report->engagement_rate : null,
                'created_at' => $report->created_at?->toIso8601String(),
            ])
            ->all();

        $checklistTemplates = ChecklistTemplate::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspaceId)
            ->with('items')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (ChecklistTemplate $template) => [
                'id' => $template->id,
                'name' => $template->name,
                'description' => $template->description,
                'content_type' => $template->content_type->value,
                'sort_order' => $template->sort_order,
                'archived_at' => $template->archived_at?->toIso8601String(),
                'items' => $template->items->map(fn ($item) => [
                    'id' => $item->id,
                    'title' => $item->title,
                    'start_offset_days' => $item->start_offset_days,
                    'end_offset_days' => $item->end_offset_days,
                    'sort_order' => $item->sort_order,
                ])->all(),
            ])
            ->all();

        return [
            'schema_version' => self::SCHEMA_VERSION,
            'exported_at' => now()->toIso8601String(),
            'accounts' => $accounts,
            'pillars' => $pillars,
            'checklist_templates' => $checklistTemplates,
            'contents' => $contents,
            'tasks' => $tasks,
            'reports' => $reports,
        ];
    }

    /**
     * Build UTF-8 with BOM CSV of workspace contents, optionally filtered by active account.
     */
    public function exportCsv(?int $accountId, int $workspaceId): string
    {
        $query = Content::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspaceId)
            ->with(['account', 'pillar'])
            ->orderByRaw('CASE WHEN publish_date IS NULL THEN 1 ELSE 0 END')
            ->orderBy('publish_date')
            ->orderBy('id');

        if ($accountId !== null) {
            $query->where('account_id', $accountId);
        }

        $rows = $query->get();

        $handle = fopen('php://temp', 'r+');
        if ($handle === false) {
            return '';
        }

        // UTF-8 BOM ensures Excel on Windows opens Indonesian characters cleanly.
        fwrite($handle, "\xEF\xBB\xBF");

        fputcsv($handle, [
            'Judul',
            'Akun',
            'Platform',
            'Tipe Konten',
            'Status',
            'Tanggal Tayang',
            'Jam Tayang',
            'Pilar',
            'Hook / Teks Cover',
            'Body Copy',
            'Caption',
            'Link Referensi',
            'Link Brief',
            'Link Design',
        ]);

        foreach ($rows as $content) {
            fputcsv($handle, [
                $content->title,
                $content->account?->name ?? '',
                $content->account?->platform->label() ?? '',
                $content->content_type?->label() ?? $content->format->label(),
                $content->status->label(),
                $content->publish_date?->format('Y-m-d') ?? '',
                $content->publish_time ?? '',
                $content->pillar?->name ?? '',
                $content->hook_text ?? '',
                $content->body_copy ?? '',
                $content->caption ?? '',
                $content->reference_url ?? '',
                $content->brief_url ?? '',
                $content->design_url ?? '',
            ]);
        }

        rewind($handle);
        $csv = (string) stream_get_contents($handle);
        fclose($handle);

        return $csv;
    }
}
