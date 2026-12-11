<?php

namespace App\Console\Commands;

use App\Services\LegacyWorkspaceMigrator;
use Illuminate\Console\Command;

class MigrateLegacyData extends Command
{
    protected $signature = 'planner:migrate-legacy';

    protected $description = 'Idempotently migrate legacy user-scoped planner data into workspaces and Draf 2 columns';

    public function handle(LegacyWorkspaceMigrator $migrator): int
    {
        $stats = $migrator->run();

        $this->info(sprintf(
            'Migrasi selesai: %d workspace, %d periode langganan, %d akun, %d pilar, %d konten, %d username, %d workspace template diperbarui.',
            $stats['workspaces_created'],
            $stats['periods_created'],
            $stats['accounts_updated'],
            $stats['pillars_updated'],
            $stats['contents_updated'],
            $stats['usernames_updated'],
            $stats['templates_seeded'],
        ));

        return self::SUCCESS;
    }
}
