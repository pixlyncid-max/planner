import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { PixelIcon } from '@/Components/pixel/PixelIcon';
import { Button } from '@/Components/ui/Button';
import { Dropdown } from '@/Components/ui/Dropdown';
import { GlassCard } from '@/Components/ui/GlassCard';
import { Segmented } from '@/Components/ui/Segmented';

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
        <GlassCard>
            <h3 className="inline-flex items-center gap-2 text-[14px] leading-5 font-semibold text-[var(--text)]">
                <PixelIcon name={tone === 'best' ? 'rank-best' : 'rank-worst'} size={16} />
                <span>{title}</span>
            </h3>

            {rows.length === 0 ? (
                <div className="flex min-h-[240px] flex-col items-center justify-center px-4 py-8 text-center">
                    <PixelIcon
                        name={tone === 'best' ? 'rank-best' : 'rank-worst'}
                        size={64}
                        className="mb-4"
                    />
                    <p className="max-w-xs text-[14px] leading-[22px] text-[var(--text-muted)]">
                        Belum ada data performa. Isi report pertama untuk melihat peringkat.
                    </p>
                    <Button
                        variant="primary"
                        onClick={() => router.get('/report')}
                        className="mt-4"
                    >
                        Isi report pertama
                    </Button>
                </div>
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
        </GlassCard>
    );
}

export function TopWorstCard({ data, onMetricChange }: TopWorstCardProps) {
    const [mobileTab, setMobileTab] = useState<'best' | 'worst'>('best');

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[15px] leading-6 font-semibold text-[var(--text)]">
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

            {/* Mobile segmented switch (< 768px) */}
            <div className="space-y-3 md:hidden">
                <Segmented
                    ariaLabel="Pilih peringkat terbaik atau terburuk"
                    options={[
                        { value: 'best', label: '5 konten terbaik' },
                        { value: 'worst', label: '5 konten terburuk' },
                    ]}
                    value={mobileTab}
                    onChange={(v) => setMobileTab(v as 'best' | 'worst')}
                />
                {mobileTab === 'best' ? (
                    <RankingList
                        title="5 konten terbaik"
                        rows={data.best}
                        metric={data.metric}
                        tone="best"
                    />
                ) : (
                    <RankingList
                        title="5 konten terburuk"
                        rows={data.worst}
                        metric={data.metric}
                        tone="worst"
                    />
                )}
            </div>

            {/* Desktop two-column */}
            <div className="hidden gap-4 md:grid md:grid-cols-2">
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
