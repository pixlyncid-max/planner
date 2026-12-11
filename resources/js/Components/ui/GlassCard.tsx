import type { HTMLAttributes, ReactNode } from 'react';

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
    strong?: boolean;
    selected?: boolean;
    children: ReactNode;
}

export function GlassCard({
    strong = false,
    selected = false,
    className = '',
    children,
    ...props
}: GlassCardProps) {
    return (
        <div
            className={`${strong ? 'glass--strong' : 'glass'} rounded-[var(--r-lg)] p-5 ${selected ? 'is-selected' : ''} ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}
