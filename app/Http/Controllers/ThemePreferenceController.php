<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateThemePreferenceRequest;
use Illuminate\Http\RedirectResponse;

class ThemePreferenceController extends Controller
{
    public function update(UpdateThemePreferenceRequest $request): RedirectResponse
    {
        $request->user()->update([
            'theme_preference' => $request->validated('theme_preference'),
        ]);

        return back();
    }
}
