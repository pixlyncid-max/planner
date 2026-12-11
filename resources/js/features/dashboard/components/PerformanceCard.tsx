import { router } from '@inertiajs/react';
import { LazyMetricChart } from '@/Components/domain/LazyMetricChart';
import { Dropdown } from '@/Components/ui/Dropdown';
import { EmptyState } from '@/Components/ui/EmptyState';
import { GlassCard } from '@/Components/ui/GlassCard';
import { Segmented } from '@/Components/ui/Segmented';

export interface PerformanceTrendData {
    period: number;
    metric: string;
    hasData: boolean;
    comparisonLabel: string | null;
    series: Array<{ date: string; value: number }>;
}

interface PerformanceCardProps {
    data: PerformanceTrendData;
    onPeriodChange: (period: string) => void;
    onMetricChange: (metric: string) => void;
}

const PERIOD_OPTIONS = [
    { value: '7', label: '7' },
    { value: '30', label: '30' },
    { value: '90', label: '90' },
];

const METRIC_OPTIONS = [
    { value: 'reach', label: 'Jangkauan' },
    { value: 'impressions', label: 'Tayangan' },
    { value: 'interactions', label: 'Interaksi' },
    { value: 'engagement_rate', label: 'Engagement rate' },
];

export function PerformanceCard({
    data,
    onPeriodChange,
    onMetricChange,
}: PerformanceCardProps) {
    const metricLabel =
        METRIC_OPTIONS.find((opt) => opt.value === data.metric)?.label ?? 'Jangkauan';

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                    Performa
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                    <Segmented
                        ariaLabel="Periode grafik"
                        options={PERIOD_OPTIONS}
                        value={String(data.period)}
                        onChange={onPeriodChange}
                    />
                    <Dropdown
                        ariaLabel="Metrik grafik"
                        options={METRIC_OPTIONS}
                        value={data.metric}
                        onChange={onMetricChange}
                        align="right"
                    />
                </div>
            </div>

            {!data.hasData ? (
                <GlassCard>
                    <EmptyState
                        pose="mascot-chart"
                        message="Belum ada data performa. Isi report pertama untuk melihat grafik."
                        actionLabel="Isi report pertama"
                        onAction={() => router.get('/report')}
                    />
                </GlassCard>
            ) : (
                <LazyMetricChart
                    title={metricLabel}
                    comparisonLabel={data.comparisonLabel ?? undefined}
                    data={data.series}
                    xKey="date"
                    type="line"
                    series={[{ key: 'value', label: metricLabel }]}
                />
            )}
        </div>
    );
}
