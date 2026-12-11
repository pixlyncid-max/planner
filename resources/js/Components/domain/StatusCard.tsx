import { PixelIcon } from '@/Components/pixel/PixelIcon';
import type { PixelIconName } from '@/Components/pixel/PixelIcon';
import type { ContentStatusValue } from '@/types/domain';

export interface StatusCardProps {
    status: ContentStatusValue;
    label: string;
    count: number;
    percentage: number;
    selected?: boolean;
    onClick?: () => void;
    className?: string;
}

const STATUS_ICON_MAP: Record<ContentStatusValue, PixelIconName> = {
    idea: 'status-idea',
    production: 'status-production',
    review: 'status-review',
    scheduled: 'status-scheduled',
    published: 'status-published',
};

const STATUS_DOT_COLOR: Record<ContentStatusValue, string> = {
    idea: 'var(--status-idea)',
    production: 'var(--status-production)',
    review: 'var(--status-review)',
    scheduled: 'var(--status-scheduled)',
    published: 'var(--status-published)',
};

export function StatusCard({
    status,
    label,
    count,
    percentage,
    selected = false,
    onClick,
    className = '',
}: StatusCardProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={selected}
            className={`glass flex w-full flex-col justify-between rounded-[var(--r-lg)] p-4 text-left transition-all duration-[var(--dur-fast)] ease-[var(--ease)] hover:border-[var(--border-strong)] ${selected ? 'is-selected' : ''} ${className}`}
        >
            <div className="flex w-full items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--text)]">
                    <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: STATUS_DOT_COLOR[status] }}
                        aria-hidden="true"
                    />
                    {label}
                </span>
                <PixelIcon name={STATUS_ICON_MAP[status]} size={32} />
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="tabular-nums text-[28px] leading-8 font-semibold text-[var(--text)]">
                    {count}
                </span>
                <span className="tabular-nums text-[12px] leading-4 text-[var(--text-muted)]">
                    {percentage}%
                </span>
            </div>
        </button>
    );
}
