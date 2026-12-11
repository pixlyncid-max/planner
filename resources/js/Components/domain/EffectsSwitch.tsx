import { Sparkles, Zap } from 'lucide-react';
import { useEffects } from '@/hooks/useEffects';
import type { EffectsPreference } from '@/types';

const OPTIONS: { value: EffectsPreference; label: string; icon: typeof Sparkles }[] = [
    { value: 'full', label: 'Penuh', icon: Sparkles },
    { value: 'lite', label: 'Hemat', icon: Zap },
];

export interface EffectsSwitchProps {
    className?: string;
}

export function EffectsSwitch({ className = '' }: EffectsSwitchProps) {
    const { preference, updatePreference } = useEffects();

    return (
        <div
            role="group"
            aria-label="Pilih mode efek visual"
            className={`inline-flex items-center rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-0.5 ${className}`}
        >
            {OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = preference === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => updatePreference(option.value)}
                        aria-pressed={active}
                        className={`inline-flex h-7 items-center gap-1 rounded-[var(--r-sm)] px-2 text-[12px] font-medium transition-colors duration-[var(--dur-fast)] ${
                            active
                                ? 'bg-[var(--surface-active)] text-[var(--accent)]'
                                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                    >
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        <span>{option.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
