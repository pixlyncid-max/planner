import { Head, router } from '@inertiajs/react';
import { OnboardingCard } from '@/features/dashboard/components/OnboardingCard';
import { PerformanceCard } from '@/features/dashboard/components/PerformanceCard';
import type { PerformanceTrendData } from '@/features/dashboard/components/PerformanceCard';
import { StatusDistributionCard } from '@/features/dashboard/components/StatusDistributionCard';
import type { StatusSummaryData } from '@/features/dashboard/components/StatusDistributionCard';
import { TargetProgressCard } from '@/features/dashboard/components/TargetProgressCard';
import type { TargetProgressData } from '@/features/dashboard/components/TargetProgressCard';
import { TopWorstCard } from '@/features/dashboard/components/TopWorstCard';
import type { RankingData } from '@/features/dashboard/components/TopWorstCard';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';

interface DashboardIndexProps {
    activeAccountId: number | null;
    isNewWorkspace: boolean;
    statusSummary: StatusSummaryData;
    targetProgress: TargetProgressData;
    performanceTrend: PerformanceTrendData;
    ranking: RankingData;
}

export default function Index({
    activeAccountId,
    isNewWorkspace,
    statusSummary,
    targetProgress,
    performanceTrend,
    ranking,
}: DashboardIndexProps) {
    const navigateWithQuery = (updates: Record<string, string | null>) => {
        const url = new URL(window.location.href);
        Object.entries(updates).forEach(([key, val]) => {
            if (val === null || val === '') {
                url.searchParams.delete(key);
            } else {
                url.searchParams.set(key, val);
            }
        });

        router.get(
            `${url.pathname}${url.search}`,
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Dashboard" />
            <CustomerAppLayout title="Dashboard" activeAccountId={activeAccountId}>
                <div className="space-y-6">
                    {isNewWorkspace && <OnboardingCard />}

                    <StatusDistributionCard
                        summary={statusSummary}
                        activeAccountId={activeAccountId}
                    />

                    <div className="grid gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <TargetProgressCard data={targetProgress} />
                        </div>
                        <div className="lg:col-span-7">
                            <PerformanceCard
                                data={performanceTrend}
                                onPeriodChange={(periode) => navigateWithQuery({ periode })}
                                onMetricChange={(metrik) => navigateWithQuery({ metrik })}
                            />
                        </div>
                    </div>

                    <TopWorstCard
                        data={ranking}
                        onMetricChange={(ranking_metrik) =>
                            navigateWithQuery({ ranking_metrik })
                        }
                    />
                </div>
            </CustomerAppLayout>
        </>
    );
}
