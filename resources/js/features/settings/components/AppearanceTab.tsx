import { useMemo } from 'react';
import { EffectsSwitch } from '@/Components/domain/EffectsSwitch';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { Button } from '@/Components/ui/Button';
import { GlassCard } from '@/Components/ui/GlassCard';
import { useEffects } from '@/hooks/useEffects';
import { useTheme } from '@/hooks/useTheme';

interface NavigatorWithHints extends Navigator {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
}

export function AppearanceTab() {
    const { preference: theme } = useTheme();
    const { preference: effects, updatePreference } = useEffects();

    const shouldSuggestLite = useMemo(() => {
        if (typeof navigator === 'undefined' || effects !== 'full') {
            return false;
        }
        const nav = navigator as NavigatorWithHints;
        const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
        const lowCores =
            typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
        const saveData = Boolean(nav.connection?.saveData);

        return lowMemory || lowCores || saveData;
    }, [effects]);

    return (
        <div className="space-y-6">
            <GlassCard>
                <h2 className="text-[15px] leading-6 font-semibold text-[var(--text)]">
                    Tema tampilan
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Pilih tampilan gelap, terang, atau mengikuti pengaturan sistem perangkat Anda.
                </p>
                <div className="mt-4">
                    <ThemeSwitch />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 max-w-md">
                    {(['system', 'light', 'dark'] as const).map((item) => (
                        <div
                            key={item}
                            className={`rounded-[var(--r-md)] border p-3 text-[12px] ${
                                theme === item
                                    ? 'is-selected bg-[var(--surface-active)] text-[var(--text)]'
                                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
                            }`}
                        >
                            <div
                                className={`mb-2 h-6 rounded-[var(--r-xs)] border border-[var(--border)] ${
                                    item === 'light'
                                        ? 'bg-white'
                                        : item === 'dark'
                                          ? 'bg-emerald-950'
                                          : 'bg-gradient-to-r from-emerald-950 to-white'
                                }`}
                            />
                            <span className="font-medium">
                                {item === 'system' ? 'Ikuti sistem' : item === 'light' ? 'Terang' : 'Gelap'}
                            </span>
                        </div>
                    ))}
                </div>
            </GlassCard>

            <GlassCard>
                <h2 className="text-[15px] leading-6 font-semibold text-[var(--text)]">
                    Efek visual
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Mode Hemat mematikan blur kaca, cahaya, dan animasi maskot supaya ringan di HP lama.
                </p>
                <div className="mt-4">
                    <EffectsSwitch />
                </div>
                <p className="mt-3 text-[12px] text-[var(--text-muted)]">
                    Mode aktif saat ini: <strong className="text-[var(--text)]">{effects === 'full' ? 'Penuh' : 'Hemat'}</strong>
                </p>
                {shouldSuggestLite && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--r-sm)] border border-[var(--accent)]/40 bg-[var(--surface-active)] p-3">
                        <p className="text-[12px] text-[var(--text)]">
                            Perangkat ini disarankan memakai <strong>mode Hemat</strong> agar animasi dan gulir tetap lancar.
                        </p>
                        <Button
                            type="button"
                            variant="primary"
                            onClick={() => updatePreference('lite')}
                        >
                            Aktifkan mode Hemat
                        </Button>
                    </div>
                )}
            </GlassCard>
        </div>
    );
}
