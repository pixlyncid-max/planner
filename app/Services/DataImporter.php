<?php

namespace App\Services;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Enums\Platform;
use App\Models\Account;
use App\Models\ChecklistItem;
use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Report;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use JsonException;

class DataImporter
{
    /**
     * Validate raw JSON and return entity counts without modifying the database.
     *
     * @return array<string, int>
     *
     * @throws ValidationException
     */
    public function preview(string $rawJson): array
    {
        $payload = $this->parseAndValidate($rawJson);

        return [
            'accounts' => count($payload['accounts']),
            'pillars' => count($payload['pillars']),
            'contents' => count($payload['contents']),
            'checklist_items' => count($payload['checklist_items']),
            'checklist_templates' => count($payload['checklist_templates']),
        ];
    }

    /**
     * Import validated JSON data in 'merge' or 'replace' mode within a single transaction.
     *
     * @return array<string, int>
     *
     * @throws ValidationException
     */
    public function import(string $rawJson, string $mode, int $userId): array
    {
        $payload = $this->parseAndValidate($rawJson);

        return DB::transaction(function () use ($payload, $mode, $userId): array {
            if ($mode === 'replace') {
                return $this->replaceAll($payload, $userId);
            }

            return $this->merge($payload, $userId);
        });
    }

    /**
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    private function parseAndValidate(string $rawJson): array
    {
        try {
            $data = json_decode($rawJson, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            $this->fail('File tidak bisa diimpor: format JSON tidak valid. Data Anda tidak berubah.');
        }

        if (! is_array($data) || ($data['schema_version'] ?? null) !== DataExporter::SCHEMA_VERSION) {
            $this->fail('File tidak bisa diimpor: versi skema tidak dikenali. Data Anda tidak berubah.');
        }

        $requiredSections = ['accounts', 'pillars', 'contents', 'checklist_items', 'checklist_templates'];
        foreach ($requiredSections as $section) {
            if (! isset($data[$section]) || ! is_array($data[$section])) {
                $this->fail("File tidak bisa diimpor: bagian '{$section}' tidak ditemukan. Data Anda tidak berubah.");
            }
        }

        $accountIds = [];
        foreach ($data['accounts'] as $account) {
            $name = $account['name'] ?? null;
            $color = $account['color'] ?? null;
            $weeklyTarget = (int) ($account['weekly_target'] ?? 0);

            if (
                ! is_array($account)
                || ! is_int($account['id'] ?? null)
                || ! is_string($name)
                || trim($name) === ''
                || mb_strlen($name) > 80
                || Platform::tryFrom((string) ($account['platform'] ?? '')) === null
                || ! is_string($color)
                || preg_match('/^#[0-9a-fA-F]{6}$/', $color) !== 1
                || $weeklyTarget < 0
                || $weeklyTarget > 30
            ) {
                $this->fail('File tidak bisa diimpor: data akun tidak valid. Data Anda tidak berubah.');
            }
            $accountIds[$account['id']] = true;
        }

        $pillarIds = [];
        foreach ($data['pillars'] as $pillar) {
            $name = $pillar['name'] ?? null;
            $color = $pillar['color'] ?? null;

            if (
                ! is_array($pillar)
                || ! is_int($pillar['id'] ?? null)
                || ! is_string($name)
                || trim($name) === ''
                || mb_strlen($name) > 60
                || ! is_string($color)
                || preg_match('/^#[0-9a-fA-F]{6}$/', $color) !== 1
            ) {
                $this->fail('File tidak bisa diimpor: data pilar tidak valid. Data Anda tidak berubah.');
            }
            $pillarIds[$pillar['id']] = true;
        }

        $contentIds = [];
        foreach ($data['contents'] as $content) {
            $title = $content['title'] ?? null;

            if (
                ! is_array($content)
                || ! is_int($content['id'] ?? null)
                || ! is_int($content['account_id'] ?? null)
                || ! isset($accountIds[$content['account_id']])
                || ! is_string($title)
                || trim($title) === ''
                || mb_strlen($title) > 160
                || ContentFormat::tryFrom((string) ($content['format'] ?? '')) === null
                || ContentStatus::tryFrom((string) ($content['status'] ?? '')) === null
            ) {
                $this->fail('File tidak bisa diimpor: data konten atau relasi akun tidak valid. Data Anda tidak berubah.');
            }

            if (isset($content['pillar_id']) && (! is_int($content['pillar_id']) || ! isset($pillarIds[$content['pillar_id']]))) {
                $this->fail('File tidak bisa diimpor: relasi pilar pada konten tidak valid. Data Anda tidak berubah.');
            }

            $contentIds[$content['id']] = true;
        }

        foreach ($data['checklist_items'] as $item) {
            if (
                ! is_array($item)
                || ! is_int($item['content_id'] ?? null)
                || ! isset($contentIds[$item['content_id']])
                || ! is_string($item['label'] ?? null)
                || trim($item['label']) === ''
            ) {
                $this->fail('File tidak bisa diimpor: data checklist atau relasi konten tidak valid. Data Anda tidak berubah.');
            }
        }

        foreach ($data['checklist_templates'] as $template) {
            if (
                ! is_array($template)
                || ContentFormat::tryFrom((string) ($template['format'] ?? '')) === null
                || ! is_string($template['label'] ?? null)
                || trim($template['label']) === ''
            ) {
                $this->fail('File tidak bisa diimpor: data template checklist tidak valid. Data Anda tidak berubah.');
            }
        }

        return $data;
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, int>
     */
    private function replaceAll(array $payload, int $userId): array
    {
        $workspaceId = User::query()->whereKey($userId)->value('workspace_id');

        if ($workspaceId !== null) {
            Report::query()->forWorkspace((int) $workspaceId)->delete();
            Task::query()->forWorkspace((int) $workspaceId)->delete();
            ChecklistItem::query()->whereHas('content', fn ($q) => $q->withTrashed()->forWorkspace((int) $workspaceId))->delete();
            Content::query()->withTrashed()->forWorkspace((int) $workspaceId)->forceDelete();
            Pillar::query()->forWorkspace((int) $workspaceId)->delete();
            Account::query()->forWorkspace((int) $workspaceId)->delete();
        } else {
            ChecklistItem::query()->whereHas('content', fn ($q) => $q->withTrashed()->where('user_id', $userId))->delete();
            Content::query()->withTrashed()->forUser($userId)->forceDelete();
            Pillar::query()->forUser($userId)->delete();
            Account::query()->forUser($userId)->delete();
        }

        if ($workspaceId !== null) {
            ChecklistTemplate::withoutGlobalScope('workspace')->where('workspace_id', (int) $workspaceId)->delete();
        }

        $accountMap = [];
        foreach ($payload['accounts'] as $row) {
            $account = Account::create([
                'user_id' => $userId,
                'name' => $row['name'],
                'platform' => $row['platform'],
                'color' => $row['color'],
                'weekly_target' => (int) ($row['weekly_target'] ?? 0),
                'sort_order' => (int) ($row['sort_order'] ?? 0),
                'archived_at' => $row['archived_at'] ?? null,
            ]);
            $accountMap[$row['id']] = $account->id;
        }

        $pillarMap = [];
        foreach ($payload['pillars'] as $row) {
            $pillar = Pillar::create([
                'user_id' => $userId,
                'name' => $row['name'],
                'color' => $row['color'],
                'archived_at' => $row['archived_at'] ?? null,
            ]);
            $pillarMap[$row['id']] = $pillar->id;
        }

        $contentMap = [];
        foreach ($payload['contents'] as $row) {
            $content = Content::create([
                'user_id' => $userId,
                'account_id' => $accountMap[$row['account_id']],
                'pillar_id' => isset($row['pillar_id']) ? ($pillarMap[$row['pillar_id']] ?? null) : null,
                'title' => $row['title'],
                'format' => $row['format'],
                'status' => $row['status'],
                'publish_at' => $row['publish_at'] ?? null,
                'caption' => $row['caption'] ?? null,
                'production_notes' => $row['production_notes'] ?? null,
                'asset_url' => $row['asset_url'] ?? null,
                'board_position' => (int) ($row['board_position'] ?? 0),
            ]);
            $contentMap[$row['id']] = $content->id;
        }

        foreach ($payload['checklist_items'] as $row) {
            ChecklistItem::create([
                'content_id' => $contentMap[$row['content_id']],
                'label' => $row['label'],
                'is_done' => (bool) ($row['is_done'] ?? false),
                'sort_order' => (int) ($row['sort_order'] ?? 0),
            ]);
        }

        foreach ($payload['checklist_templates'] as $row) {
            $name = (string) ($row['name'] ?? $row['label'] ?? '');
            if ($name === '') {
                continue;
            }

            $tpl = ChecklistTemplate::withoutGlobalScope('workspace')->create([
                'workspace_id' => (int) $workspaceId,
                'name' => $name,
                'description' => $row['description'] ?? null,
                'content_type' => $row['content_type'] ?? $row['format'] ?? null,
                'sort_order' => (int) ($row['sort_order'] ?? 0),
            ]);

            foreach (($row['items'] ?? []) as $itemRow) {
                ChecklistTemplateItem::withoutGlobalScope('workspace')->create([
                    'workspace_id' => (int) $workspaceId,
                    'template_id' => $tpl->id,
                    'title' => (string) ($itemRow['title'] ?? ''),
                    'start_offset_days' => (int) ($itemRow['start_offset_days'] ?? 0),
                    'end_offset_days' => (int) ($itemRow['end_offset_days'] ?? 0),
                    'sort_order' => (int) ($itemRow['sort_order'] ?? 0),
                ]);
            }
        }

        return [
            'accounts' => count($payload['accounts']),
            'pillars' => count($payload['pillars']),
            'contents' => count($payload['contents']),
            'checklist_items' => count($payload['checklist_items']),
            'checklist_templates' => count($payload['checklist_templates']),
        ];
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, int>
     */
    private function merge(array $payload, int $userId): array
    {
        $accountMap = [];
        foreach ($payload['accounts'] as $row) {
            $existing = Account::query()
                ->forUser($userId)
                ->where('name', $row['name'])
                ->where('platform', $row['platform'])
                ->first();

            if ($existing) {
                $accountMap[$row['id']] = $existing->id;
            } else {
                $created = Account::create([
                    'user_id' => $userId,
                    'name' => $row['name'],
                    'platform' => $row['platform'],
                    'color' => $row['color'],
                    'weekly_target' => (int) ($row['weekly_target'] ?? 0),
                    'sort_order' => (int) ($row['sort_order'] ?? 0),
                    'archived_at' => $row['archived_at'] ?? null,
                ]);
                $accountMap[$row['id']] = $created->id;
            }
        }

        $pillarMap = [];
        foreach ($payload['pillars'] as $row) {
            $existing = Pillar::query()->forUser($userId)->where('name', $row['name'])->first();

            if ($existing) {
                $pillarMap[$row['id']] = $existing->id;
            } else {
                $created = Pillar::create([
                    'user_id' => $userId,
                    'name' => $row['name'],
                    'color' => $row['color'],
                    'archived_at' => $row['archived_at'] ?? null,
                ]);
                $pillarMap[$row['id']] = $created->id;
            }
        }

        $contentMap = [];
        $insertedContents = 0;
        foreach ($payload['contents'] as $row) {
            $mappedAccountId = $accountMap[$row['account_id']];
            $mappedPillarId = isset($row['pillar_id']) ? ($pillarMap[$row['pillar_id']] ?? null) : null;
            $publishAt = $row['publish_at'] ?? null;

            $existingQuery = Content::query()
                ->forUser($userId)
                ->where('account_id', $mappedAccountId)
                ->where('title', $row['title']);

            if ($publishAt === null) {
                $existingQuery->whereNull('publish_at');
            } else {
                $existingQuery->where('publish_at', $publishAt);
            }

            if ($existingQuery->exists()) {
                continue;
            }

            $created = Content::create([
                'user_id' => $userId,
                'account_id' => $mappedAccountId,
                'pillar_id' => $mappedPillarId,
                'title' => $row['title'],
                'format' => $row['format'],
                'status' => $row['status'],
                'publish_at' => $publishAt,
                'caption' => $row['caption'] ?? null,
                'production_notes' => $row['production_notes'] ?? null,
                'asset_url' => $row['asset_url'] ?? null,
                'board_position' => (int) ($row['board_position'] ?? 0),
            ]);
            $contentMap[$row['id']] = $created->id;
            $insertedContents++;
        }

        $insertedChecklist = 0;
        foreach ($payload['checklist_items'] as $row) {
            if (! isset($contentMap[$row['content_id']])) {
                continue;
            }

            ChecklistItem::create([
                'content_id' => $contentMap[$row['content_id']],
                'label' => $row['label'],
                'is_done' => (bool) ($row['is_done'] ?? false),
                'sort_order' => (int) ($row['sort_order'] ?? 0),
            ]);
            $insertedChecklist++;
        }

        $insertedTemplates = 0;
        if ($workspaceId !== null) {
            foreach ($payload['checklist_templates'] as $row) {
                $name = (string) ($row['name'] ?? $row['label'] ?? '');
                if ($name === '') {
                    continue;
                }

                $exists = ChecklistTemplate::withoutGlobalScope('workspace')
                    ->where('workspace_id', (int) $workspaceId)
                    ->where('name', $name)
                    ->exists();

                if ($exists) {
                    continue;
                }

                $tpl = ChecklistTemplate::withoutGlobalScope('workspace')->create([
                    'workspace_id' => (int) $workspaceId,
                    'name' => $name,
                    'description' => $row['description'] ?? null,
                    'content_type' => $row['content_type'] ?? $row['format'] ?? null,
                    'sort_order' => (int) ($row['sort_order'] ?? 0),
                ]);

                foreach (($row['items'] ?? []) as $itemRow) {
                    ChecklistTemplateItem::withoutGlobalScope('workspace')->create([
                        'workspace_id' => (int) $workspaceId,
                        'template_id' => $tpl->id,
                        'title' => (string) ($itemRow['title'] ?? ''),
                        'start_offset_days' => (int) ($itemRow['start_offset_days'] ?? 0),
                        'end_offset_days' => (int) ($itemRow['end_offset_days'] ?? 0),
                        'sort_order' => (int) ($itemRow['sort_order'] ?? 0),
                    ]);
                }
                $insertedTemplates++;
            }
        }

        return [
            'accounts' => count($accountMap),
            'pillars' => count($pillarMap),
            'contents' => $insertedContents,
            'checklist_items' => $insertedChecklist,
            'checklist_templates' => $insertedTemplates,
        ];
    }

    /**
     * @throws ValidationException
     */
    private function fail(string $message): never
    {
        throw ValidationException::withMessages(['file' => $message]);
    }
}
