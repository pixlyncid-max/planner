<?php

namespace App\Console\Commands;

use App\Services\DataExporter;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class BackupPlannerData extends Command
{
    private const MAX_BACKUPS = 14;

    protected $signature = 'planner:backup';

    protected $description = 'Save a JSON snapshot of planner data and keep the latest 14 backups';

    public function handle(DataExporter $exporter): int
    {
        $directory = storage_path('app/backups');
        File::ensureDirectoryExists($directory);

        $filename = 'content-planner-'.now()->format('Y-m-d-His').'.json';
        $path = $directory.DIRECTORY_SEPARATOR.$filename;

        $json = json_encode($exporter->exportJsonArray(), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        File::put($path, (string) $json);

        $this->pruneOldBackups($directory);

        $this->info("Backup saved: {$filename}");

        return self::SUCCESS;
    }

    private function pruneOldBackups(string $directory): void
    {
        $files = collect(File::files($directory))
            ->filter(fn ($file) => $file->getExtension() === 'json')
            ->sortByDesc(fn ($file) => $file->getFilename())
            ->values();

        foreach ($files->slice(self::MAX_BACKUPS) as $oldFile) {
            File::delete($oldFile->getPathname());
        }
    }
}
