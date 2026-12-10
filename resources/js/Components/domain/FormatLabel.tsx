import {
    Clapperboard,
    Film,
    Image,
    Layers,
    MessageSquareText,
    Smartphone,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { ContentFormatValue } from '@/types/domain';

interface FormatMeta {
    label: string;
    icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

const FORMAT_META: Record<ContentFormatValue, FormatMeta> = {
    reels: { label: 'Reels', icon: Clapperboard },
    carousel: { label: 'Carousel', icon: Layers },
    feed: { label: 'Feed', icon: Image },
    story: { label: 'Story', icon: Smartphone },
    video: { label: 'Video', icon: Film },
    thread: { label: 'Thread', icon: MessageSquareText },
};

export interface FormatLabelProps {
    format: ContentFormatValue;
    className?: string;
}

export function FormatLabel({ format, className = '' }: FormatLabelProps) {
    const meta = FORMAT_META[format];
    const Icon = meta.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 text-[12px] leading-4 text-[var(--text-muted)] ${className}`}
        >
            <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{meta.label}</span>
        </span>
    );
}
