import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import type { PageProps, ThemePreference } from '@/types';

const STORAGE_KEY = 'planner.theme_pref';

function resolveEffectiveTheme(pref: ThemePreference): 'dark' | 'light' {
    if (pref === 'dark' || pref === 'light') {
        return pref;
    }

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
    }

    return 'light';
}

export function applyThemeToDocument(pref: ThemePreference): void {
    if (typeof document === 'undefined') {
        return;
    }

    document.documentElement.dataset.themePref = pref;
    document.documentElement.dataset.theme = resolveEffectiveTheme(pref);
}

export function useTheme() {
    const { auth } = usePage<PageProps>().props;
    const serverPref = auth.user?.themePreference;

    const [preference, setPreference] = useState<ThemePreference>(() => {
        if (serverPref) {
            return serverPref;
        }

        if (typeof document !== 'undefined') {
            const attr = document.documentElement.dataset.themePref as ThemePreference | undefined;
            if (attr === 'dark' || attr === 'light' || attr === 'system') {
                return attr;
            }
        }

        return 'system';
    });

    useEffect(() => {
        if (serverPref && serverPref !== preference) {
            setPreference(serverPref);
            applyThemeToDocument(serverPref);
        }
    }, [serverPref]);

    useEffect(() => {
        applyThemeToDocument(preference);

        if (preference !== 'system' || typeof window === 'undefined') {
            return;
        }

        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => applyThemeToDocument('system');
        media.addEventListener('change', onChange);

        return () => media.removeEventListener('change', onChange);
    }, [preference]);

    const updatePreference = useCallback(
        (next: ThemePreference) => {
            setPreference(next);
            applyThemeToDocument(next);

            try {
                window.localStorage.setItem(STORAGE_KEY, next);
            } catch {
                // Ignore storage quota errors
            }

            if (auth.user) {
                router.patch(
                    '/tema',
                    { theme_preference: next },
                    { preserveScroll: true, preserveState: true },
                );
            }
        },
        [auth.user],
    );

    return {
        preference,
        resolvedTheme: resolveEffectiveTheme(preference),
        setPreference: updatePreference,
    };
}
