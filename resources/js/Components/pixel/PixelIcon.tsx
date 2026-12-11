import {
    AlertTriangle,
    Calendar,
    CalendarClock,
    Lightbulb,
    Lock,
    Mail,
    PencilRuler,
    Rocket,
    Search,
    Sparkles,
    Ticket,
    Trophy,
} from 'lucide-react';
import { useState } from 'react';
import type { ComponentType } from 'react';

export type PixelIconName =
    | 'logo-calendar'
    | 'status-idea'
    | 'status-production'
    | 'status-review'
    | 'status-scheduled'
    | 'status-published'
    | 'rank-best'
    | 'rank-worst'
    | 'sparkle'
    | 'dot-green'
    | 'icon-mail'
    | 'icon-lock'
    | 'icon-ticket';

export type PixelIconSize = 16 | 24 | 32 | 64 | 96;

export interface PixelIconProps {
    name: PixelIconName;
    size?: PixelIconSize;
    alt?: string;
    className?: string;
}

const FALLBACK_ICONS: Record<
    PixelIconName,
    { icon: ComponentType<{ className?: string; strokeWidth?: number; size?: number }>; color: string }
> = {
    'logo-calendar': { icon: Calendar, color: 'var(--accent)' },
    'status-idea': { icon: Lightbulb, color: 'var(--status-idea)' },
    'status-production': { icon: PencilRuler, color: 'var(--status-production)' },
    'status-review': { icon: Search, color: 'var(--status-review)' },
    'status-scheduled': { icon: CalendarClock, color: 'var(--status-scheduled)' },
    'status-published': { icon: Rocket, color: 'var(--status-published)' },
    'rank-best': { icon: Trophy, color: 'var(--accent)' },
    'rank-worst': { icon: AlertTriangle, color: 'var(--status-production)' },
    sparkle: { icon: Sparkles, color: 'var(--accent)' },
    'dot-green': { icon: Sparkles, color: 'var(--accent)' },
    'icon-mail': { icon: Mail, color: 'var(--text-muted)' },
    'icon-lock': { icon: Lock, color: 'var(--text-muted)' },
    'icon-ticket': { icon: Ticket, color: 'var(--accent)' },
};

export function PixelIcon({
    name,
    size = 32,
    alt = '',
    className = '',
}: PixelIconProps) {
    const [missing, setMissing] = useState(false);

    if (missing) {
        const fallback = FALLBACK_ICONS[name];
        const FallbackComponent = fallback.icon;
        const iconSize = Math.max(14, Math.round(size * 0.65));

        return (
            <span
                className={`inline-flex shrink-0 items-center justify-center ${className}`}
                style={{ width: size, height: size, color: fallback.color }}
                role={alt ? 'img' : undefined}
                aria-label={alt || undefined}
                aria-hidden={alt ? undefined : true}
            >
                <FallbackComponent
                    className="shrink-0"
                    strokeWidth={1.75}
                    size={iconSize}
                />
            </span>
        );
    }

    const basePath =
        typeof document !== 'undefined'
            ? (document.querySelector('meta[name="app-base"]')?.getAttribute('content') ?? '')
            : '';

    const src =
        name === 'logo-calendar'
            ? `${basePath}/icons/logo.svg`
            : `${basePath}/pixel/${name}.png`;

    return (
        <img
            src={src}
            alt={alt}
            width={size}
            height={size}
            aria-hidden={alt === '' ? true : undefined}
            onError={() => setMissing(true)}
            className={`pixel-art inline-block shrink-0 object-contain ${className}`}
        />
    );
}
