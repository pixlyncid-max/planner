<?php

namespace App\Http\Middleware;

use App\Features\Admin\Impersonation\Actions\StopImpersonation;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class HandleImpersonation
{
    private const TIMEOUT_SECONDS = 1800;

    public function __construct(private readonly StopImpersonation $stopImpersonation) {}

    public function handle(Request $request, Closure $next): Response
    {
        $impersonation = $request->session()->get('impersonation');
        if (! is_array($impersonation)) {
            return $next($request);
        }

        $lastActivity = (int) ($impersonation['last_activity_at'] ?? 0);
        if ($lastActivity > 0 && (now()->timestamp - $lastActivity) >= self::TIMEOUT_SECONDS) {
            $this->stopImpersonation->handle($request, 'timeout');

            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Sesi impersonate berakhir otomatis karena tidak aktif selama 30 menit.',
                ], 401);
            }

            return redirect()->route('admin.users.index')
                ->with('error', 'Sesi impersonate berakhir otomatis setelah 30 menit tidak aktif.');
        }

        $request->session()->put('impersonation.last_activity_at', now()->timestamp);

        if ($request->is('impersonate/stop') || $request->is('logout')) {
            return $next($request);
        }

        // Sensitive actions blocked in both read_only and can_edit modes.
        if (
            $request->is('pengaturan/profil*')
            || $request->is('pengaturan/sandi*')
            || $request->is('ganti-sandi*')
            || $request->is('tim*')
            || $request->is('team*')
            || $request->is('data/export*')
            || $request->is('admin*')
        ) {
            abort(403, 'Aksi sensitif ini diblokir selama mode impersonate.');
        }

        $mode = (string) ($impersonation['mode'] ?? 'read_only');
        if ($mode === 'read_only' && ! in_array($request->method(), ['GET', 'HEAD', 'OPTIONS'], true)) {
            abort(403, 'Mode impersonate hanya lihat: perubahan data tidak diizinkan.');
        }

        return $next($request);
    }
}
