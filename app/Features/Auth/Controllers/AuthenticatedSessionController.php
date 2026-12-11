<?php

namespace App\Features\Auth\Controllers;

use App\Enums\WorkspaceStatus;
use App\Features\Auth\Requests\LoginRequest;
use App\Http\Controllers\Controller;
use App\Support\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function store(LoginRequest $request, ActivityLogger $activityLogger): RedirectResponse
    {
        $request->authenticate();

        $user = $request->user();
        if (
            $user !== null
            && ! $user->isAdmin()
            && (! $user->is_active || $user->workspace?->status === WorkspaceStatus::Suspended)
        ) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            throw ValidationException::withMessages([
                'email' => 'Akun dinonaktifkan. Hubungi admin.',
                'login' => 'Akun dinonaktifkan. Hubungi admin.',
            ]);
        }

        if ($user !== null) {
            $user->forceFill([
                'last_login_at' => now(),
                'last_login_ip' => $request->ip(),
            ])->save();
        }

        $request->session()->regenerate();

        $activityLogger->log(
            workspaceId: $user?->workspace_id,
            actor: $user,
            event: 'auth.login',
            description: "Pengguna {$user?->email} masuk ke aplikasi",
            subjectType: 'user',
            subjectId: $user?->id,
        );

        if ($user?->isAdmin()) {
            return redirect()->route('admin.users.index');
        }

        return redirect()->intended(route('content.index'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
