<?php

namespace App\Features\Admin\Impersonation\Actions;

use App\Models\ImpersonationLog;
use App\Models\User;
use App\Support\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class StartImpersonation
{
    public function __construct(private readonly ActivityLogger $activityLogger) {}

    public function handle(Request $request, User $admin, User $target, string $reason, string $mode): ImpersonationLog
    {
        abort_unless($admin->isAdmin(), 403, 'Hanya admin yang dapat melakukan impersonate.');
        abort_if($target->isAdmin(), 403, 'Admin tidak dapat masuk sebagai admin lain.');
        abort_if($request->session()->has('impersonation'), 403, 'Sesi impersonate sedang aktif.');

        if ($target->workspace_id === null) {
            throw ValidationException::withMessages([
                'user' => 'Pengguna tidak memiliki workspace.',
            ]);
        }

        $trimmedReason = trim($reason);
        if (mb_strlen($trimmedReason) < 10) {
            throw ValidationException::withMessages([
                'reason' => 'Alasan impersonate minimal 10 karakter.',
            ]);
        }

        if (! in_array($mode, ['read_only', 'can_edit'], true)) {
            throw ValidationException::withMessages([
                'mode' => 'Mode impersonate tidak valid.',
            ]);
        }

        $log = ImpersonationLog::create([
            'admin_id' => $admin->id,
            'target_user_id' => $target->id,
            'workspace_id' => $target->workspace_id,
            'reason' => $trimmedReason,
            'mode' => $mode,
            'started_at' => now(),
            'ip' => $request->ip(),
        ]);

        $this->activityLogger->log(
            workspaceId: $target->workspace_id,
            actor: $target,
            event: 'impersonation.started',
            description: "Admin {$admin->name} masuk sebagai {$target->name} ({$mode}): {$trimmedReason}",
            subjectType: 'impersonation_log',
            subjectId: $log->id,
            properties: [
                'mode' => $mode,
                'reason' => $trimmedReason,
            ],
            impersonatorId: $admin->id,
        );

        Auth::guard('web')->login($target);
        $request->session()->regenerate();
        $request->session()->put('impersonation', [
            'admin_id' => $admin->id,
            'admin_name' => $admin->name,
            'log_id' => $log->id,
            'mode' => $mode,
            'reason' => $trimmedReason,
            'started_at' => now()->toIso8601String(),
            'last_activity_at' => now()->timestamp,
        ]);

        return $log;
    }
}
