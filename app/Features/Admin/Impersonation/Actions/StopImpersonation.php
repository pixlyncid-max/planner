<?php

namespace App\Features\Admin\Impersonation\Actions;

use App\Models\ImpersonationLog;
use App\Support\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StopImpersonation
{
    public function __construct(private readonly ActivityLogger $activityLogger) {}

    public function handle(Request $request, string $endedBy = 'manual'): void
    {
        $impersonation = $request->session()->get('impersonation');
        if (! is_array($impersonation)) {
            return;
        }

        $adminId = (int) ($impersonation['admin_id'] ?? 0);
        $logId = (int) ($impersonation['log_id'] ?? 0);
        $currentUser = $request->user();

        if ($logId > 0) {
            $log = ImpersonationLog::query()->find($logId);
            if ($log && $log->ended_at === null) {
                $log->update([
                    'ended_at' => now(),
                    'ended_by' => $endedBy,
                ]);
            }
        }

        $this->activityLogger->log(
            workspaceId: $currentUser?->workspace_id,
            actor: $currentUser,
            event: 'impersonation.ended',
            description: $endedBy === 'timeout'
                ? 'Sesi impersonate berakhir otomatis (timeout 30 menit)'
                : 'Admin keluar dari mode impersonate',
            subjectType: 'impersonation_log',
            subjectId: $logId > 0 ? $logId : null,
            properties: ['ended_by' => $endedBy],
            impersonatorId: $adminId > 0 ? $adminId : null,
        );

        $request->session()->forget('impersonation');

        if ($adminId > 0) {
            Auth::guard('web')->loginUsingId($adminId);
            $request->session()->regenerate();
        } else {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }
    }
}
