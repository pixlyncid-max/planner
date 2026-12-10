import { Chip } from '@/Components/ui/Chip';
import type { ContentStatusValue } from '@/types/domain';

interface StatusMeta {
    label: string;
    color: string;
    fgColor: string;
}

const STATUS_META: Record<ContentStatusValue, StatusMeta> = {
    idea: {
        label: 'Ide',
        color: 'var(--status-idea)',
        fgColor: 'var(--status-idea-fg)',
    },
    production: {
        label: 'Produksi',
        color: 'var(--status-production)',
        fgColor: 'var(--status-production-fg)',
    },
    review: {
        label: 'Review',
        color: 'var(--status-review)',
        fgColor: 'var(--status-review-fg)',
    },
    scheduled: {
        label: 'Terjadwal',
        color: 'var(--status-scheduled)',
        fgColor: 'var(--status-scheduled-fg)',
    },
    published: {
        label: 'Terbit',
        color: 'var(--status-published)',
        fgColor: 'var(--status-published-fg)',
    },
};

export interface StatusChipProps {
    status: ContentStatusValue;
    className?: string;
}

export function StatusChip({ status, className = '' }: StatusChipProps) {
    const meta = STATUS_META[status];

    return (
        <Chip color={meta.color} fgColor={meta.fgColor} dot className={className}>
            {meta.label}
        </Chip>
    );
}

export function getStatusColor(status: ContentStatusValue): string {
    return STATUS_META[status].color;
}
