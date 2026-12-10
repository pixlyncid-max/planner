<?php

namespace App\Features\Settings\Controllers;

use App\Features\Settings\Actions\ChangePassword;
use App\Features\Settings\Actions\UpdateProfile;
use App\Features\Settings\Requests\ChangePasswordRequest;
use App\Features\Settings\Requests\ForcePasswordChangeRequest;
use App\Features\Settings\Requests\UpdateProfileRequest;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function update(UpdateProfileRequest $request, UpdateProfile $action): RedirectResponse
    {
        $action->handle($request->user(), $request->validated('name'));

        return back()->with('success', 'Profil diperbarui');
    }

    public function updatePassword(ChangePasswordRequest $request, ChangePassword $action): RedirectResponse
    {
        $action->handle($request->user(), $request->validated('password'));

        return back()->with('success', 'Sandi diperbarui');
    }

    public function editForcedPassword(): Response
    {
        return Inertia::render('Auth/ForcePasswordChange');
    }

    public function updateForcedPassword(ForcePasswordChangeRequest $request, ChangePassword $action): RedirectResponse
    {
        $action->handle($request->user(), $request->validated('password'));

        return redirect()->route('dashboard')->with('success', 'Sandi berhasil diperbarui');
    }
}
