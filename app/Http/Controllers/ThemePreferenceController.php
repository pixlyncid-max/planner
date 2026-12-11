<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateThemePreferenceRequest;
use Illuminate\Http\RedirectResponse;

class ThemePreferenceController extends Controller
{
    public function update(UpdateThemePreferenceRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $updates = [];

        if (isset($validated['theme_preference'])) {
            $updates['theme_preference'] = $validated['theme_preference'];
        }

        if (isset($validated['effects_preference'])) {
            $updates['effects_preference'] = $validated['effects_preference'];
        }

        if ($updates !== []) {
            $request->user()->update($updates);
        }

        return back();
    }
}
