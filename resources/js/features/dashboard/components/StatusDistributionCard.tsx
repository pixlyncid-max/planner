import { Link } from '@inertiajs/react';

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
}

export function StatusDistributionCard({
    summary,
    activeAccountId,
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
            <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                Status konten
            </h2>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {summary.items.map((item) => (
                    <Link
                        key={item.status}
                        href={buildPlannerHref(item.status)}
                        className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3.5 transition-colors duration-[var(--dur-fast)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                    >
                        <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--text-muted)]">
                            <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: item.color }}
                                aria-hidden="true"
                            />
                            <span>{item.label}</span>
                        </div>
                        <p className="mt-1.5 text-[28px] leading-[32px] font-semibold text-[var(--text)] tabular-nums">
                            {item.count}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[var(--text-muted)] tabular-nums">
                            {item.percentage}%
                        </p>
                    </Link>
                ))}
            </div>

            {summary.total > 0 && (
                <div
                    className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--surface)] gap-[2px]"
                    aria-label="Sebaran status konten"
                >
                    {summary.items
                        .filter((item) => item.count > 0)
                        .map((item) => (
                            <div
                                key={item.status}
                                style={{
                                    width: `${(item.count / summary.total) * 100}%`,
                                    backgroundColor: item.color,
                                }}
                                title={`${item.label}: ${item.count} (${item.percentage}%)`}
                            />
                        ))}
                </div>
            )}
        </section>
    );
}
