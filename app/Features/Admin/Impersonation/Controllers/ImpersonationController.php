<?php

namespace App\Features\Admin\Impersonation\Controllers;

use App\Features\Admin\Impersonation\Actions\StartImpersonation;
use App\Features\Admin\Impersonation\Actions\StopImpersonation;
use App\Features\Admin\Impersonation\Requests\StartImpersonationRequest;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ImpersonationController extends Controller
{
    public function start(
        StartImpersonationRequest $request,
        User $user,
        StartImpersonation $action,
    ): RedirectResponse {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $validated = $request->validated();

        $action->handle(
            $request,
            $admin,
            $user,
            (string) $validated['reason'],
            (string) $validated['mode'],
        );

        return redirect()->route('dashboard');
    }

    public function stop(Request $request, StopImpersonation $action): RedirectResponse
    {
        abort_unless($request->session()->has('impersonation'), 403);

        $action->handle($request, 'manual');

        return redirect()->route('admin.users.index')
            ->with('success', 'Anda telah keluar dari mode impersonate.');
    }
}
