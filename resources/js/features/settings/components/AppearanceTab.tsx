import { EffectsSwitch } from '@/Components/domain/EffectsSwitch';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { GlassCard } from '@/Components/ui/GlassCard';
import { useEffects } from '@/hooks/useEffects';
import { useTheme } from '@/hooks/useTheme';

export function AppearanceTab() {
    const { preference: theme } = useTheme();
    const { preference: effects } = useEffects();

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
                                          ? 'bg-[#07140f]'
                                          : 'bg-gradient-to-r from-[#07140f] to-white'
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
            </GlassCard>
        </div>
    );
}
