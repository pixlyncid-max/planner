<?php

namespace App\Console\Commands;

use App\Models\Content;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class PurgeTrashedContents extends Command
{
    protected $signature = 'contents:purge-trashed {--dry-run : Simulasikan pembersihan tanpa menghapus data}';

    protected $description = 'Permanently delete soft-deleted contents older than 30 days.';

    public function handle(): int
    {
        $cutoff = now()->subDays(30);
        $dryRun = (bool) $this->option('dry-run');

        $query = Content::withoutGlobalScope('workspace')
            ->onlyTrashed()
            ->where('deleted_at', '<=', $cutoff);

        $count = $query->count();

        if ($dryRun) {
            Log::info('contents:purge-trashed dry-run completed.', [
                'eligible_count' => $count,
                'cutoff' => $cutoff->toIso8601String(),
            ]);
            $this->info("[Dry run] Would purge {$count} trashed content(s).");

            return self::SUCCESS;
        }

        $deleted = $query->forceDelete();

        Log::info('contents:purge-trashed completed.', [
            'purged_count' => $deleted,
            'cutoff' => $cutoff->toIso8601String(),
        ]);

        $this->info("Purged {$deleted} trashed content(s).");

        return self::SUCCESS;
    }
}
