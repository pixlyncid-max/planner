import { router } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { EmptyState } from '@/Components/ui/EmptyState';
import { GlassCard } from '@/Components/ui/GlassCard';
import { ProgressBar } from '@/Components/ui/ProgressBar';

export interface TargetProgressData {
    mode: 'single' | 'all';
    single: {
        accountName: string;
        color: string;
        weeklyCount: number;
        weeklyTarget: number;
        monthlyCount: number;
        monthlyTarget: number;
    } | null;
    rows: Array<{
        accountId: number;
        name: string;
        platformLabel: string;
        color: string;
        weeklyCount: number;
        weeklyTarget: number;
        monthlyCount: number;
        monthlyTarget: number;
    }>;
}

interface TargetProgressCardProps {
    data: TargetProgressData;
}

function TargetRow({
    label,
    count,
    target,
    color,
}: {
    label: string;
    count: number;
    target: number;
    color: string;
}) {
    const met = target > 0 && count >= target;

    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="truncate font-medium text-[var(--text)]">{label}</span>
                <span
                    className={`inline-flex items-center gap-1 tabular-nums ${
                        met ? 'font-medium text-[var(--text)]' : 'text-[var(--text-muted)]'
                    }`}
                >
                    {met && (
                        <Check
                            className="h-3.5 w-3.5 text-[var(--success)]"
                            strokeWidth={2}
                            aria-label="Target tercapai"
                        />
                    )}
                    <span>
                        {count}/{target}
                    </span>
                </span>
            </div>
            <ProgressBar value={count} max={target} color={color} />
        </div>
    );
}

export function TargetProgressCard({ data }: TargetProgressCardProps) {
    const hasSingleTarget =
        data.mode === 'single' &&
        data.single !== null &&
        (data.single.weeklyTarget > 0 || data.single.monthlyTarget > 0);

    const hasAllTargets = data.mode === 'all' && data.rows.length > 0;

    return (
        <div className="space-y-3">
            <div className="flex min-h-[36px] items-center">
                <h2 className="text-[15px] leading-6 font-semibold text-[var(--text)]">
                    Target posting
                </h2>
            </div>

            <GlassCard>
                {!hasSingleTarget && !hasAllTargets ? (
                    <EmptyState
                        message="Belum ada target posting mingguan atau bulanan yang diatur."
                        actionLabel="Atur target di Pengaturan"
                        onAction={() => router.get('/pengaturan')}
                    />
                ) : data.mode === 'single' && data.single ? (
                    <div className="space-y-4">
                    {data.single.weeklyTarget > 0 && (
                        <TargetRow
                            label="Minggu ini"
                            count={data.single.weeklyCount}
                            target={data.single.weeklyTarget}
                            color={data.single.color}
                        />
                    )}
                    {data.single.monthlyTarget > 0 && (
                        <TargetRow
                            label="Bulan ini"
                            count={data.single.monthlyCount}
                            target={data.single.monthlyTarget}
                            color={data.single.color}
                        />
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {data.rows.map((row) => (
                        <div key={row.accountId} className="space-y-2">
                            {row.weeklyTarget > 0 && (
                                <TargetRow
                                    label={`${row.name} (${row.platformLabel}) · Mingguan`}
                                    count={row.weeklyCount}
                                    target={row.weeklyTarget}
                                    color={row.color}
                                />
                            )}
                            {row.monthlyTarget > 0 && (
                                <TargetRow
                                    label={`${row.name} (${row.platformLabel}) · Bulanan`}
                                    count={row.monthlyCount}
                                    target={row.monthlyTarget}
                                    color={row.color}
                                />
                            )}
                        </div>
                    ))}
                </div>
            )}
            </GlassCard>
        </div>
    );
}
