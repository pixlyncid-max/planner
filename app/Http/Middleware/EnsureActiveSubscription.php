<?php

namespace App\Http\Middleware;

use App\Enums\WorkspaceStatus;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveSubscription
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            return redirect()->route('login');
        }

        if (! $user->isAdmin() && (! $user->is_active || $user->workspace?->status === WorkspaceStatus::Suspended)) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($request->expectsJson()) {
                return response()->json(['message' => 'Akun dinonaktifkan. Hubungi admin.'], 403);
            }

            return redirect()->route('login')->withErrors([
                'email' => 'Akun dinonaktifkan. Hubungi admin.',
            ]);
        }

        if (! $user->hasActiveSubscription()) {
            $message = 'Paket Anda sudah berakhir, jadi data tidak bisa diubah. Hubungi admin untuk memperpanjang.';

            if ($request->expectsJson()) {
                return response()->json(['message' => $message], 403);
            }

            return back()->with('error', $message);
        }

        return $next($request);
    }
}
