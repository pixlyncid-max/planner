<?php

namespace App\Console\Commands;

use App\Models\Account;
use App\Models\AppSetting;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Report;
use App\Models\SubscriptionPeriod;
use App\Models\Task;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PurgeDeletedWorkspaces extends Command
{
    protected $signature = 'workspaces:purge {--dry-run : Simulasikan pembersihan tanpa menghapus data}';

    protected $description = 'Permanently purge soft-deleted workspaces older than deletion_purge_days while retaining payment archives.';

    public function handle(): int
    {
        $purgeDays = max(1, (int) (AppSetting::getValue('deletion_purge_days', '30') ?? '30'));
        $cutoff = now()->subDays($purgeDays);
        $dryRun = (bool) $this->option('dry-run');

        $workspaces = Workspace::onlyTrashed()
            ->where('deleted_at', '<=', $cutoff)
            ->get();

        if ($dryRun) {
            Log::info('workspaces:purge dry-run completed.', [
                'eligible_count' => $workspaces->count(),
                'cutoff' => $cutoff->toIso8601String(),
            ]);
            $this->info("[Dry run] Would purge {$workspaces->count()} deleted workspace(s).");

            return self::SUCCESS;
        }

        $purgedCount = 0;

        foreach ($workspaces as $workspace) {
            DB::transaction(function () use ($workspace, &$purgedCount): void {
                Report::withoutGlobalScope('workspace')->where('workspace_id', $workspace->id)->delete();
                Task::withoutGlobalScope('workspace')->where('workspace_id', $workspace->id)->delete();
                Content::withoutGlobalScope('workspace')->where('workspace_id', $workspace->id)->forceDelete();
                Account::withoutGlobalScope('workspace')->where('workspace_id', $workspace->id)->delete();
                Pillar::withoutGlobalScope('workspace')->where('workspace_id', $workspace->id)->delete();
                SubscriptionPeriod::query()->where('workspace_id', $workspace->id)->delete();
                User::withTrashed()->where('workspace_id', $workspace->id)->forceDelete();

                // Retain workspace shell row if payments exist due to RESTRICT FK on payments.workspace_id.
                if ($workspace->payments()->doesntExist()) {
                    $workspace->forceDelete();
                }

                $purgedCount++;
            });
        }

        Log::info('workspaces:purge completed.', [
            'purged_count' => $purgedCount,
            'cutoff' => $cutoff->toIso8601String(),
        ]);

        $this->info("Purged {$purgedCount} deleted workspace(s).");

        return self::SUCCESS;
    }
}
