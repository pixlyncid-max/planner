import { Cat } from 'lucide-react';
import { useState } from 'react';

export type MascotPose =
    | 'mascot-chart'
    | 'mascot-wave'
    | 'mascot-sleepy'
    | 'mascot-search'
    | 'mascot-celebrate'
    | 'mascot-oops';

export type MascotSize = 64 | 128 | 192;

export interface MascotProps {
    pose: MascotPose;
    size?: MascotSize;
    animated?: boolean;
    alt?: string;
    className?: string;
}

export function Mascot({
    pose,
    size = 128,
    animated = false,
    alt = '',
    className = '',
}: MascotProps) {
    const [missing, setMissing] = useState(false);

    if (missing) {
        return (
            <div
                style={{ width: size, height: size }}
                className={`inline-flex flex-col items-center justify-center gap-1.5 rounded-[var(--r-lg)] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-faint)] ${animated ? 'mascot--animated' : ''} ${className}`}
                role={alt ? 'img' : undefined}
                aria-label={alt || undefined}
                aria-hidden={alt ? undefined : true}
            >
                <Cat className="h-8 w-8 opacity-75" strokeWidth={1.5} />
                <span className="px-2 text-center text-[11px] leading-tight">
                    {pose}
                </span>
            </div>
        );
    }

    const basePath =
        typeof document !== 'undefined'
            ? (document.querySelector('meta[name="app-base"]')?.getAttribute('content') ?? '')
            : '';

    return (
        <img
            src={`${basePath}/pixel/${pose}.png`}
            alt={alt}
            width={size}
            height={size}
            aria-hidden={alt === '' ? true : undefined}
            onError={() => setMissing(true)}
            className={`pixel-art inline-block shrink-0 object-contain ${animated ? 'mascot--animated' : ''} ${className}`}
        />
    );
}
