import { PixelIcon } from '@/Components/pixel/PixelIcon';
import type { PixelIconName } from '@/Components/pixel/PixelIcon';

export interface MonthSummaryStatusItem {
    status: string;
    label: string;
    color: string;
    count: number;
}

export interface CalendarMonthSummary {
    total: number;
    byStatus: MonthSummaryStatusItem[];
}

interface CalendarSummaryProps {
    summary: CalendarMonthSummary;
}

const STATUS_ICON_MAP: Record<string, PixelIconName> = {
    idea: 'status-idea',
    production: 'status-production',
    review: 'status-review',
    scheduled: 'status-scheduled',
    published: 'status-published',
};

export function CalendarSummary({ summary }: CalendarSummaryProps) {
    return (
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-[var(--r-lg)] px-4 py-2.5 text-[13px] leading-5">
            <p className="text-[var(--text)]">
                <span className="font-semibold tabular-nums">{summary.total} konten</span>{' '}
                <span className="text-[var(--text-muted)]">bulan ini sudah bertanggal</span>
            </p>

            <div className="flex flex-wrap items-center gap-3">
                {summary.byStatus.map((item) => {
                    const iconName = STATUS_ICON_MAP[item.status];
                    return (
                        <span
                            key={item.status}
                            className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-muted)] tabular-nums"
                        >
                            {iconName ? (
                                <PixelIcon name={iconName} size={16} />
                            ) : (
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: item.color }}
                                    aria-hidden="true"
                                />
                            )}
                            <span>{item.label}</span>
                            <span className="font-medium text-[var(--text)]">{item.count}</span>
                        </span>
                    );
                })}
            </div>
        </div>
    );
}
