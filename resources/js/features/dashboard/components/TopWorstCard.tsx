import { Link, router } from '@inertiajs/react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { Dropdown } from '@/Components/ui/Dropdown';
import { EmptyState } from '@/Components/ui/EmptyState';

export interface RankingRowItem {
    id: number;
    contentId: number | null;
    title: string;
    accountName: string;
    platformLabel: string;
    accountColor: string;
    value: number | null;
}

export interface RankingData {
    metric: string;
    best: RankingRowItem[];
    worst: RankingRowItem[];
}

interface TopWorstCardProps {
    data: RankingData;
    onMetricChange: (metric: string) => void;
}

const RANKING_METRIC_OPTIONS = [
    { value: 'engagement_rate', label: 'Engagement rate' },
    { value: 'reach', label: 'Jangkauan' },
    { value: 'impressions', label: 'Tayangan' },
];

function formatValue(metric: string, val: number | null): string {
    if (val === null) {
        return '—';
    }
    if (metric === 'engagement_rate') {
        return `${val}%`;
    }
    return val.toLocaleString('id-ID');
}

function RankingList({
    title,
    rows,
    metric,
    tone,
}: {
    title: string;
    rows: RankingRowItem[];
    metric: string;
    tone: 'best' | 'worst';
}) {
    return (
        <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <h3 className="text-[14px] leading-5 font-semibold text-[var(--text)]">{title}</h3>

            {rows.length === 0 ? (
                <EmptyState
                    message="Belum ada data performa. Isi report pertama untuk melihat peringkat."
                    actionLabel="Isi report pertama"
                    onAction={() => router.get('/report')}
                />
            ) : (
                <ul className="mt-3 divide-y divide-[var(--border)]">
                    {rows.map((row, index) => {
                        const href = row.contentId
                            ? `/report?konten=${row.contentId}`
                            : '/report';

                        return (
                            <li key={row.id}>
                                <Link
                                    href={href}
                                    className="flex items-center justify-between gap-2 py-2.5 text-[13px] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--surface-hover)]"
                                >
                                    <div className="flex min-w-0 items-center gap-2">
                                        <span
                                            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${
                                                tone === 'best'
                                                    ? 'bg-[color-mix(in_srgb,var(--success)_18%,transparent)] text-[var(--success)]'
                                                    : 'bg-[color-mix(in_srgb,var(--warning)_18%,transparent)] text-[var(--warning)]'
                                            }`}
                                        >
                                            {index + 1}
                                        </span>
                                        <span className="truncate font-medium text-[var(--text)]">
                                            {row.title}
                                        </span>
                                        <AccountChip
                                            name={row.accountName}
                                            platformLabel={row.platformLabel}
                                            color={row.accountColor}
                                            className="hidden sm:inline-flex"
                                        />
                                    </div>

                                    <span className="shrink-0 font-semibold text-[var(--text)] tabular-nums">
                                        {formatValue(metric, row.value)}
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

export function TopWorstCard({ data, onMetricChange }: TopWorstCardProps) {
    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                    Peringkat konten
                </h2>
                <Dropdown
                    ariaLabel="Metrik peringkat"
                    options={RANKING_METRIC_OPTIONS}
                    value={data.metric}
                    onChange={onMetricChange}
                    align="right"
                />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <RankingList
                    title="5 konten terbaik"
                    rows={data.best}
                    metric={data.metric}
                    tone="best"
                />
                <RankingList
                    title="5 konten terburuk"
                    rows={data.worst}
                    metric={data.metric}
                    tone="worst"
                />
            </div>
        </div>
    );
}
