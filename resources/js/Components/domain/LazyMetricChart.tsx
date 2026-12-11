import { Suspense, lazy } from 'react';
import type { MetricChartProps } from '@/Components/domain/MetricChart';
import { GlassCard } from '@/Components/ui/GlassCard';

const MetricChartInner = lazy(() =>
    import('@/Components/domain/MetricChart').then((mod) => ({ default: mod.MetricChart })),
);

export function LazyMetricChart(props: MetricChartProps) {
    return (
        <Suspense
            fallback={
                <GlassCard>
                    <div className="flex h-[260px] items-center justify-center text-[13px] text-[var(--text-muted)]">
                        Memuat grafik…
                    </div>
                </GlassCard>
            }
        >
            <MetricChartInner {...props} />
        </Suspense>
    );
}
