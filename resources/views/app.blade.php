@php
    $themePref = auth()->user()?->theme_preference?->value ?? 'system';
    $initialTheme = $themePref === 'system' ? 'dark' : $themePref;
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-theme-pref="{{ $themePref }}" data-theme="{{ $initialTheme }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title inertia>{{ config('app.name', 'Content Planner') }}</title>
        <script>
            (function () {
                var pref = document.documentElement.dataset.themePref || 'system';
                var stored = null;
                try {
                    stored = window.localStorage.getItem('planner.theme_pref');
                } catch (e) {}
                var effectivePref = pref === 'system' && stored ? stored : pref;
                var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                document.documentElement.dataset.theme = effectivePref === 'system' ? (dark ? 'dark' : 'light') : effectivePref;
            })();
        </script>
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body>
        @inertia
    </body>
</html>
