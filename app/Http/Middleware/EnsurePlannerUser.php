<?php

namespace App\Http\Middleware;

use App\Enums\WorkspaceStatus;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsurePlannerUser
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user?->isAdmin()) {
            return redirect()->route('admin.users.index');
        }

        if ($user !== null && (! $user->is_active || $user->workspace?->status === WorkspaceStatus::Suspended)) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors([
                'email' => 'Akun dinonaktifkan. Hubungi admin.',
            ]);
        }

        return $next($request);
    }
}
