import type { CSSProperties } from 'react';

export interface ProgressBarProps {
    value: number;
    max?: number;
    color?: string;
    height?: 'sm' | 'md';
    label?: string;
    className?: string;
}

export function ProgressBar({
    value,
    max = 100,
    color = 'var(--accent)',
    height = 'sm',
    label,
    className = '',
}: ProgressBarProps) {
    const safeMax = max > 0 ? max : 100;
    const clamped = Math.min(Math.max(value, 0), safeMax);
    const percent = Math.round((clamped / safeMax) * 100);

    const fillStyle: CSSProperties = {
        width: `${percent}%`,
        backgroundColor: color,
    };

    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={safeMax}
            className={`w-full overflow-hidden rounded-[2px] bg-[var(--border)] ${
                height === 'md' ? 'h-1.5' : 'h-[3px]'
            } ${className}`}
        >
            <div
                style={fillStyle}
                className="h-full rounded-[2px] transition-[width] duration-[var(--dur)] ease-[var(--ease)]"
            />
        </div>
    );
}
