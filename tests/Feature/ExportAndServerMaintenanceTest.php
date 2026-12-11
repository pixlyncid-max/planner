<?php

namespace Tests\Feature;

use App\Console\Commands\BackupDatabase;
use App\Enums\Role;
use App\Models\Account;
use App\Models\AppSetting;
use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Report;
use App\Models\Task;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class ExportAndServerMaintenanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_export_scoped_json_and_bom_csv_even_when_expired(): void
    {
        $ownerA = User::factory()->expired()->create();
        $ownerB = User::factory()->create();

        $accountA = Account::factory()->create(['workspace_id' => $ownerA->workspace_id, 'name' => 'Akun A']);
        $pillarA = Pillar::factory()->create(['workspace_id' => $ownerA->workspace_id, 'name' => 'Pilar A']);
        $templateA = ChecklistTemplate::factory()->create(['workspace_id' => $ownerA->workspace_id, 'name' => 'Template A']);
        ChecklistTemplateItem::factory()->create([
            'workspace_id' => $ownerA->workspace_id,
            'template_id' => $templateA->id,
            'title' => 'Langkah A',
        ]);
        $contentA = Content::factory()->create([
            'workspace_id' => $ownerA->workspace_id,
            'account_id' => $accountA->id,
            'pillar_id' => $pillarA->id,
            'title' => 'Konten A',
        ]);
        Task::factory()->create([
            'workspace_id' => $ownerA->workspace_id,
            'account_id' => $accountA->id,
            'content_id' => $contentA->id,
            'title' => 'Tugas A',
        ]);
        Report::factory()->create([
            'workspace_id' => $ownerA->workspace_id,
            'account_id' => $accountA->id,
            'content_id' => $contentA->id,
            'title' => 'Laporan A',
        ]);

        // Other workspace data must not leak
        $accountB = Account::factory()->create(['workspace_id' => $ownerB->workspace_id, 'name' => 'Akun B']);
        Content::factory()->create([
            'workspace_id' => $ownerB->workspace_id,
            'account_id' => $accountB->id,
            'title' => 'Konten B',
        ]);

        // JSON export works in read-only mode
        $jsonResponse = $this->actingAs($ownerA)->get('/data/export/json');
        $jsonResponse->assertOk();

        $payload = json_decode((string) $jsonResponse->getContent(), true);
        $this->assertSame(2, $payload['schema_version']);
        $this->assertArrayHasKey('exported_at', $payload);
        $this->assertCount(1, $payload['accounts']);
        $this->assertSame('Akun A', $payload['accounts'][0]['name']);
        $this->assertCount(1, $payload['pillars']);
        $this->assertCount(1, $payload['checklist_templates']);
        $this->assertSame('Template A', $payload['checklist_templates'][0]['name']);
        $this->assertCount(1, $payload['checklist_templates'][0]['items']);
        $this->assertCount(1, $payload['contents']);
        $this->assertSame('Konten A', $payload['contents'][0]['title']);
        $this->assertCount(1, $payload['tasks']);
        $this->assertSame('Tugas A', $payload['tasks'][0]['title']);
        $this->assertCount(1, $payload['reports']);
        $this->assertSame('Laporan A', $payload['reports'][0]['title']);

        // CSV export contains UTF-8 BOM and Indonesian headers, scoped to workspace A
        $csvResponse = $this->actingAs($ownerA)->get('/data/export/csv');
        $csvResponse->assertOk();
        $csv = (string) $csvResponse->getContent();
        $this->assertStringStartsWith("\xEF\xBB\xBF", $csv);
        $this->assertStringContainsString('Judul,Akun,Platform', $csv);
        $this->assertStringContainsString('Konten A', $csv);
        $this->assertStringNotContainsString('Konten B', $csv);

        // Logged in activity_logs
        $this->assertDatabaseHas('activity_logs', [
            'workspace_id' => $ownerA->workspace_id,
            'user_id' => $ownerA->id,
            'event' => 'data.exported',
        ]);
    }

    public function test_member_cannot_export_workspace_data(): void
    {
        $owner = User::factory()->create();
        $member = User::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'role' => Role::Member,
        ]);

        $this->actingAs($member)->get('/data/export/json')->assertForbidden();
        $this->actingAs($member)->get('/data/export/csv')->assertForbidden();
    }

    public function test_backup_rotation_keeps_only_n_latest_files(): void
    {
        $tempDir = storage_path('app/test-backups-'.uniqid());
        File::ensureDirectoryExists($tempDir);

        try {
            $files = [
                'db-2026-12-01_00-00-00.sql' => 1700000001,
                'db-2026-12-02_00-00-00.sql' => 1700000002,
                'db-2026-12-03_00-00-00.sql' => 1700000003,
                'db-2026-12-04_00-00-00.sql' => 1700000004,
            ];

            foreach ($files as $name => $mtime) {
                $path = $tempDir.DIRECTORY_SEPARATOR.$name;
                File::put($path, '-- backup '.$name);
                touch($path, $mtime);
            }

            $deleted = (new BackupDatabase)->rotateBackups($tempDir, 2);

            $this->assertSame(2, $deleted);
            $remaining = collect(File::files($tempDir))->map->getFilename()->sort()->values()->all();
            $this->assertSame([
                'db-2026-12-03_00-00-00.sql',
                'db-2026-12-04_00-00-00.sql',
            ], $remaining);
        } finally {
            File::deleteDirectory($tempDir);
        }
    }

    public function test_purge_commands_respect_cutoff_and_dry_run(): void
    {
        AppSetting::query()->updateOrCreate(['key' => 'deletion_purge_days'], ['value' => '30']);
        AppSetting::clearCache();

        $oldWorkspace = Workspace::factory()->create();
        $recentWorkspace = Workspace::factory()->create();

        $oldWorkspace->delete();
        $recentWorkspace->delete();

        Workspace::withTrashed()->where('id', $oldWorkspace->id)->update(['deleted_at' => now()->subDays(31)]);
        Workspace::withTrashed()->where('id', $recentWorkspace->id)->update(['deleted_at' => now()->subDays(10)]);

        $activeWorkspace = Workspace::factory()->create();
        $account = Account::factory()->create(['workspace_id' => $activeWorkspace->id]);
        $oldContent = Content::factory()->create(['workspace_id' => $activeWorkspace->id, 'account_id' => $account->id]);
        $recentContent = Content::factory()->create(['workspace_id' => $activeWorkspace->id, 'account_id' => $account->id]);

        $oldContent->delete();
        $recentContent->delete();

        Content::withoutGlobalScope('workspace')->withTrashed()->where('id', $oldContent->id)->update(['deleted_at' => now()->subDays(31)]);
        Content::withoutGlobalScope('workspace')->withTrashed()->where('id', $recentContent->id)->update(['deleted_at' => now()->subDays(5)]);

        // --dry-run changes nothing
        $this->artisan('workspaces:purge --dry-run')->assertSuccessful();
        $this->artisan('contents:purge-trashed --dry-run')->assertSuccessful();

        $this->assertNotNull(Workspace::withTrashed()->find($oldWorkspace->id));
        $this->assertNotNull(Content::withoutGlobalScope('workspace')->withTrashed()->find($oldContent->id));

        // Actual purge removes only old records past cutoff
        $this->artisan('workspaces:purge')->assertSuccessful();
        $this->artisan('contents:purge-trashed')->assertSuccessful();

        $this->assertNull(Workspace::withTrashed()->find($oldWorkspace->id));
        $this->assertNotNull(Workspace::withTrashed()->find($recentWorkspace->id));

        $this->assertNull(Content::withoutGlobalScope('workspace')->withTrashed()->find($oldContent->id));
        $this->assertNotNull(Content::withoutGlobalScope('workspace')->withTrashed()->find($recentContent->id));
    }
}
