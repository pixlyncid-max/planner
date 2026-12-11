@php
    $themePref = auth()->user()?->theme_preference?->value ?? 'system';
    $initialTheme = $themePref === 'system' ? 'dark' : $themePref;
    $effectsPref = auth()->user()?->effects_preference?->value ?? 'full';
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-theme-pref="{{ $themePref }}" data-theme="{{ $initialTheme }}" data-effects="{{ $effectsPref }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="app-base" content="{{ rtrim(request()->getBasePath(), '/') }}">
        <meta name="theme-color" content="#000000">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="apple-mobile-web-app-title" content="Content Planner">
        <link rel="manifest" href="{{ rtrim(request()->getBasePath(), '/') }}/manifest.webmanifest">
        <link rel="apple-touch-icon" href="{{ rtrim(request()->getBasePath(), '/') }}/icons/icon-180.png">
        <link rel="icon" type="image/svg+xml" href="{{ rtrim(request()->getBasePath(), '/') }}/icons/logo.svg?v=2">
        <link rel="shortcut icon" type="image/png" href="{{ rtrim(request()->getBasePath(), '/') }}/icons/icon-192.png?v=2">
        <title inertia>{{ config('app.name', 'Content Planner') }}</title>
        <script>
            (function () {
                var d = document.documentElement;
                var pref = d.dataset.themePref || 'system';
                var storedTheme = null;
                var storedEffects = null;
                try {
                    storedTheme = window.localStorage.getItem('planner.theme_pref');
                    storedEffects = window.localStorage.getItem('planner.effects_pref');
                } catch (e) {}
                var effectivePref = pref === 'system' && storedTheme ? storedTheme : pref;
                var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                d.dataset.theme = effectivePref === 'system' ? (dark ? 'dark' : 'light') : effectivePref;
                if (storedEffects === 'lite' || window.matchMedia('(prefers-reduced-transparency: reduce)').matches) {
                    d.dataset.effects = 'lite';
                }
            })();
        </script>
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
        <script>
            if ('serviceWorker' in navigator) {
                window.addEventListener('load', function () {
                    navigator.serviceWorker.register('/sw.js').catch(function () {});
                });
            }
        </script>
    </head>
    <body>
        @inertia
    </body>
</html>
