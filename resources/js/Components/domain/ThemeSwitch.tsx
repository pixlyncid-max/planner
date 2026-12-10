import { Monitor, Moon, Sun } from 'lucide-react';
import { Segmented } from '@/Components/ui/Segmented';
import { useTheme } from '@/hooks/useTheme';
import type { ThemePreference } from '@/types';

export interface ThemeSwitchProps {
    variant?: 'segmented' | 'menu';
    className?: string;
}

const OPTIONS: Array<{
    value: ThemePreference;
    label: string;
    Icon: typeof Monitor;
}> = [
    { value: 'system', label: 'Ikuti sistem', Icon: Monitor },
    { value: 'light', label: 'Terang', Icon: Sun },
    { value: 'dark', label: 'Gelap', Icon: Moon },
];

export function ThemeSwitch({ variant = 'segmented', className = '' }: ThemeSwitchProps) {
    const { preference, setPreference } = useTheme();

    if (variant === 'menu') {
        return (
            <div className={`space-y-1 ${className}`} role="radiogroup" aria-label="Pilih tema">
                {OPTIONS.map(({ value, label, Icon }) => {
                    const selected = preference === value;

                    return (
                        <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => setPreference(value)}
                            className={`flex h-8 w-full items-center gap-2 rounded-[var(--r-sm)] px-2.5 text-[13px] leading-5 transition-colors duration-[var(--dur-fast)] ${
                                selected
                                    ? 'bg-[var(--surface-active)] font-medium text-[var(--text)]'
                                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                            }`}
                        >
                            <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                            <span>{label}</span>
                        </button>
                    );
                })}
            </div>
        );
    }

    return (
        <Segmented
            ariaLabel="Pilih tema"
            value={preference}
            onChange={(val) => setPreference(val as ThemePreference)}
            options={OPTIONS.map(({ value, label }) => ({ value, label }))}
            className={className}
        />
    );
}
