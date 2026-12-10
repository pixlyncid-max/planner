<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Process\Process;

class BackupDatabase extends Command
{
    protected $signature = 'backup:database';

    protected $description = 'Create a timestamped mysqldump database backup in storage/app/backups and rotate old files.';

    public function handle(): int
    {
        $connectionName = (string) config('database.default', 'mysql');
        $connection = config("database.connections.{$connectionName}");

        if (! is_array($connection)) {
            $this->error("Database connection [{$connectionName}] not configured.");

            return self::FAILURE;
        }

        $backupDir = (string) config('backup.path', storage_path('app/backups'));
        File::ensureDirectoryExists($backupDir);

        $timestamp = now()->format('Y-m-d_H-i-s');
        $filePath = $backupDir.DIRECTORY_SEPARATOR."db-{$timestamp}.sql";

        $mysqldump = (string) config('backup.mysqldump_path', 'mysqldump');
        $host = (string) ($connection['host'] ?? '127.0.0.1');
        $port = (string) ($connection['port'] ?? '3306');
        $database = (string) ($connection['database'] ?? '');
        $username = (string) ($connection['username'] ?? 'root');
        $password = (string) ($connection['password'] ?? '');

        $command = [
            $mysqldump,
            '--single-transaction',
            '--quick',
            '--routines',
            '--triggers',
            '-h',
            $host,
            '-P',
            $port,
            '-u',
            $username,
            $database,
        ];

        $env = $password !== '' ? ['MYSQL_PWD' => $password] : [];
        $process = new Process($command, null, $env);
        $process->setTimeout(300);
        $process->run();

        if (! $process->isSuccessful()) {
            Log::error('Database backup failed.', [
                'exit_code' => $process->getExitCode(),
                'error' => $process->getErrorOutput(),
            ]);
            $this->error('Database backup failed: '.$process->getErrorOutput());

            return self::FAILURE;
        }

        File::put($filePath, $process->getOutput());

        $keepFiles = max(1, (int) config('backup.keep_files', 14));
        $deletedCount = $this->rotateBackups($backupDir, $keepFiles);

        Log::info('Database backup completed.', [
            'file' => basename($filePath),
            'deleted_old_backups' => $deletedCount,
        ]);

        $this->info("Database backup saved: {$filePath} (removed {$deletedCount} old backup(s)).");

        return self::SUCCESS;
    }

    public function rotateBackups(string $directory, int $keepFiles): int
    {
        if (! File::isDirectory($directory)) {
            return 0;
        }

        $files = collect(File::files($directory))
            ->filter(fn ($file) => str_starts_with($file->getFilename(), 'db-') && $file->getExtension() === 'sql')
            ->sortByDesc(fn ($file) => $file->getMTime().'-'.$file->getFilename())
            ->values();

        $deleted = 0;
        foreach ($files->slice($keepFiles) as $oldFile) {
            File::delete($oldFile->getPathname());
            $deleted++;
        }

        return $deleted;
    }
}
