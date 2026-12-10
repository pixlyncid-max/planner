import type { CSSProperties, ReactNode } from 'react';

export interface ChipProps {
    color: string;
    fgColor?: string;
    dot?: boolean;
    className?: string;
    children: ReactNode;
}

export function Chip({
    color,
    fgColor,
    dot = false,
    className = '',
    children,
}: ChipProps) {
    const style: CSSProperties & Record<string, string> = {
        '--chip-color': color,
    };

    if (fgColor) {
        style['--chip-fg'] = fgColor;
    }

    return (
        <span
            style={style}
            className={`inline-flex h-5 max-w-full items-center gap-1.5 rounded-[var(--r-xs)] px-2 text-[12px] leading-4 font-medium ${
                fgColor ? 'chip-status' : 'chip'
            } ${className}`}
        >
            {dot && (
                <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--chip-color)]"
                    aria-hidden="true"
                />
            )}
            <span className="truncate">{children}</span>
        </span>
    );
}
