import { router } from '@inertiajs/react';
import { StatusCard } from '@/Components/domain/StatusCard';
import type { ContentStatusValue } from '@/types/domain';

export interface StatusDistributionItem {
    status: string;
    label: string;
    color: string;
    count: number;
    percentage: number;
}

export interface StatusSummaryData {
    total: number;
    items: StatusDistributionItem[];
}

interface StatusDistributionCardProps {
    summary: StatusSummaryData;
    activeAccountId: number | null;
    selectedStatus?: ContentStatusValue | null;
}

export function StatusDistributionCard({
    summary,
    activeAccountId,
    selectedStatus = null,
}: StatusDistributionCardProps) {
    const buildPlannerHref = (status: string): string => {
        const params = new URLSearchParams();
        params.set('status', status);
        if (activeAccountId !== null) {
            params.set('akun', String(activeAccountId));
        }
        return `/konten?${params.toString()}`;
    };

    return (
        <section className="space-y-3">
            <h2 className="text-[15px] leading-6 font-semibold text-[var(--text)]">
                Status konten
            </h2>

            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-5 md:overflow-visible md:pb-0">
                {summary.items.map((item) => (
                    <div
                        key={item.status}
                        className="w-[38vw] min-w-[138px] shrink-0 snap-start md:w-auto md:min-w-0"
                    >
                        <StatusCard
                            status={item.status as ContentStatusValue}
                            label={item.label}
                            count={item.count}
                            percentage={item.percentage}
                            selected={selectedStatus === item.status}
                            onClick={() => router.get(buildPlannerHref(item.status))}
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
