import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import type { EffectsPreference, PageProps } from '@/types';

const STORAGE_KEY = 'planner.effects_pref';

function resolveEffectiveEffects(pref: EffectsPreference): EffectsPreference {
    if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-transparency: reduce)').matches
    ) {
        return 'lite';
    }

    return pref;
}

export function applyEffectsToDocument(pref: EffectsPreference): void {
    if (typeof document === 'undefined') {
        return;
    }

    document.documentElement.dataset.effects = resolveEffectiveEffects(pref);
}

export function useEffects() {
    const { auth } = usePage<PageProps>().props;
    const serverPref = auth.user?.effectsPreference;

    const [preference, setPreference] = useState<EffectsPreference>(() => {
        if (serverPref) {
            return serverPref;
        }

        if (typeof document !== 'undefined') {
            const attr = document.documentElement.dataset.effects as EffectsPreference | undefined;
            if (attr === 'full' || attr === 'lite') {
                return attr;
            }
        }

        return 'full';
    });

    useEffect(() => {
        if (serverPref && serverPref !== preference) {
            setPreference(serverPref);
            applyEffectsToDocument(serverPref);
        }
    }, [serverPref]);

    useEffect(() => {
        applyEffectsToDocument(preference);
    }, [preference]);

    const updatePreference = useCallback(
        (next: EffectsPreference) => {
            setPreference(next);
            applyEffectsToDocument(next);

            try {
                window.localStorage.setItem(STORAGE_KEY, next);
            } catch {
                // Ignore storage quota errors
            }

            if (auth.user) {
                router.patch(
                    '/efek',
                    { effects_preference: next },
                    { preserveState: true, preserveScroll: true },
                );
            }
        },
        [auth.user],
    );

    return { preference, updatePreference };
}
