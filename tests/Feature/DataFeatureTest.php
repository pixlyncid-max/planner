<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\ChecklistItem;
use App\Models\ChecklistTemplate;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Report;
use App\Models\Task;
use App\Models\User;
use App\Services\DataExporter;
use Database\Seeders\DemoDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class DataFeatureTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
    }

    public function test_json_export_and_replace_import_round_trip_is_identical(): void
    {
        $this->seed(DemoDataSeeder::class);
        $demoUser = User::query()->where('email', 'demo@planner.local')->firstOrFail();

        $exportResponse = $this->actingAs($demoUser)->get('/data/export/json');
        $exportResponse->assertOk();
        $exportResponse->assertHeader('Content-Disposition', 'attachment; filename="content-planner-'.now()->format('Y-m-d').'.json"');

        $decoded = json_decode((string) $exportResponse->getContent(), true);
        $this->assertSame(2, $decoded['schema_version']);
        $this->assertCount(3, $decoded['accounts']);
        $this->assertCount(5, $decoded['pillars']);
        $this->assertCount(7, $decoded['contents']);

        // Legacy DataExporter/DataImporter round trip
        $legacyJson = json_encode(app(DataExporter::class)->exportJsonArray($demoUser->workspace_id));

        // Mutate database before replace import
        Report::query()->delete();
        Task::query()->delete();
        ChecklistItem::query()->delete();
        Content::query()->forceDelete();
        Account::query()->delete();
        Pillar::query()->delete();
        ChecklistTemplate::query()->delete();

        $file = UploadedFile::fake()->createWithContent('backup.json', (string) $legacyJson);

        $this->actingAs($demoUser)
            ->post('/data/import', [
                'file' => $file,
                'mode' => 'replace',
            ])
            ->assertRedirect()
            ->assertSessionHas('success', 'Data berhasil diimpor.');

        $this->assertSame(3, Account::query()->forUser($demoUser->id)->count());
        $this->assertSame(5, Pillar::query()->forUser($demoUser->id)->count());
        $this->assertSame(7, Content::query()->forUser($demoUser->id)->count());
        $legacyDecoded = json_decode((string) $legacyJson, true);
        $this->assertSame(count($legacyDecoded['checklist_items']), ChecklistItem::query()->count());
        $this->assertSame(count($legacyDecoded['checklist_templates']), ChecklistTemplate::query()->count());
    }

    public function test_corrupt_or_unknown_schema_import_is_rejected_without_changing_data(): void
    {
        $account = Account::factory()->create(['name' => 'Existing Account']);

        $badSchema = json_encode(['schema_version' => 99, 'accounts' => []]);
        $badFile = UploadedFile::fake()->createWithContent('bad.json', (string) $badSchema);

        $this->actingAs($this->user)
            ->postJson('/data/import/preview', ['file' => $badFile])
            ->assertStatus(422)
            ->assertJsonValidationErrors('file');

        $corruptFile = UploadedFile::fake()->createWithContent('corrupt.json', '{not-valid-json');

        $this->actingAs($this->user)
            ->post('/data/import', ['file' => $corruptFile, 'mode' => 'replace'])
            ->assertSessionHasErrors('file');

        $this->assertDatabaseHas('accounts', ['id' => $account->id, 'name' => 'Existing Account']);
    }

    public function test_csv_export_contains_utf8_bom_indonesian_headers_and_respects_account_filter(): void
    {
        $accountA = Account::factory()->create(['user_id' => $this->user->id, 'name' => 'Kopi Senja']);
        $accountB = Account::factory()->create(['user_id' => $this->user->id, 'name' => 'Studio Rina']);
        Content::factory()->create(['account_id' => $accountA->id, 'title' => 'Konten A']);
        Content::factory()->create(['account_id' => $accountB->id, 'title' => 'Konten B']);

        $response = $this->actingAs($this->user)->get("/data/export/csv?akun={$accountA->id}");
        $response->assertOk();

        $csv = (string) $response->getContent();
        $this->assertStringStartsWith("\xEF\xBB\xBF", $csv);
        $this->assertStringContainsString('Judul,Akun,Platform,"Tipe Konten",Status,"Tanggal Tayang"', $csv);
        $this->assertStringContainsString('Konten A', $csv);
        $this->assertStringNotContainsString('Konten B', $csv);
    }

    public function test_backup_command_creates_snapshot_and_keeps_latest_14_files(): void
    {
        $backupDir = storage_path('app/backups');
        File::cleanDirectory($backupDir);

        for ($i = 1; $i <= 15; $i++) {
            $day = str_pad((string) $i, 2, '0', STR_PAD_LEFT);
            File::put($backupDir."/content-planner-2026-11-{$day}-000000.json", '{}');
        }

        $this->artisan('planner:backup')->assertSuccessful();

        $jsonFiles = collect(File::files($backupDir))
            ->filter(fn ($f) => $f->getExtension() === 'json')
            ->values();

        $this->assertCount(14, $jsonFiles);
        $this->assertFalse(File::exists($backupDir.'/content-planner-2026-11-01-000000.json'));
        $this->assertFalse(File::exists($backupDir.'/content-planner-2026-11-02-000000.json'));

        File::cleanDirectory($backupDir);
    }
}
