import { Head, Link, router, usePage } from '@inertiajs/react';
import { addMonths, format, parse, subMonths } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/Components/ui/Button';
import { IconButton } from '@/Components/ui/IconButton';
import { ProgressBar } from '@/Components/ui/ProgressBar';
import { AppLayout } from '@/Layouts/AppLayout';
import type { PageProps } from '@/types';
import type { ContentStatusValue, StatusSummary } from '@/types/domain';

interface PillarSummaryRow {
    id: number | null;
    name: string;
    color: string;
    total: number;
    percentage: number;
    byStatus: Record<ContentStatusValue, number>;
}

interface PillarsIndexProps {
    activeMonth: string;
    activeAccountId: number | null;
    rows: PillarSummaryRow[];
    grandTotal: number;
}

const STATUS_LABELS: Array<{ key: ContentStatusValue; label: string }> = [
    { key: 'idea', label: 'Ide' },
    { key: 'production', label: 'Produksi' },
    { key: 'review', label: 'Review' },
    { key: 'scheduled', label: 'Terjadwal' },
    { key: 'published', label: 'Terbit' },
];

export default function Index({
    activeMonth,
    activeAccountId,
    rows,
    grandTotal,
}: PillarsIndexProps) {
    const { accounts, totalContentCount } = usePage<PageProps>().props;

    const monthDate = useMemo(
        () => parse(activeMonth, 'yyyy-MM', new Date()),
        [activeMonth],
    );

    const monthLabel = useMemo(() => {
        const raw = format(monthDate, 'MMMM yyyy', { locale: idLocale });
        return raw.charAt(0).toUpperCase() + raw.slice(1);
    }, [monthDate]);

    const statusSummaries: StatusSummary[] = useMemo(() => {
        return STATUS_LABELS.map((status) => ({
            status: status.key,
            label: status.label,
            count: rows.reduce((sum, row) => sum + (row.byStatus[status.key] ?? 0), 0),
        }));
    }, [rows]);

    const navigate = (next: { month?: string; accountId?: number | null }) => {
        const resolvedMonth = next.month ?? activeMonth;
        const resolvedAccountId =
            next.accountId !== undefined ? next.accountId : activeAccountId;

        const params: Record<string, string | number> = { bulan: resolvedMonth };
        if (resolvedAccountId !== null) {
            params.akun = resolvedAccountId;
        }

        router.get('/pilar', params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const selectedAccount = accounts.find((a) => a.id === activeAccountId) ?? null;
    const pageTitle = selectedAccount
        ? `Pilar: ${selectedAccount.name}`
        : 'Ringkasan pilar';

    const buildTableUrl = (pillarId: number | null): string => {
        const params = new URLSearchParams({
            tampilan: 'tabel',
            pilar: pillarId === null ? 'none' : String(pillarId),
            bulan: activeMonth,
        });
        if (activeAccountId !== null) {
            params.set('akun', String(activeAccountId));
        }
        return `/konten?${params.toString()}`;
    };

    return (
        <>
            <Head title="Pilar" />
            <AppLayout
                title={pageTitle}
                accounts={accounts}
                totalContentCount={totalContentCount}
                statusSummaries={statusSummaries}
                activeAccountId={activeAccountId}
                activeStatus={null}
                showPlannerControls={false}
                onSelectAccount={(accountId) => navigate({ accountId })}
                onSelectStatus={() => router.get('/konten')}
            >
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Link
                            href="/konten"
                            className="text-[13px] text-[var(--text-muted)] hover:text-[var(--text)]"
                        >
                            Kembali ke konten
                        </Link>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <IconButton
                            aria-label="Bulan sebelumnya"
                            variant="secondary"
                            onClick={() =>
                                navigate({ month: format(subMonths(monthDate, 1), 'yyyy-MM') })
                            }
                        >
                            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                        </IconButton>
                        <Button
                            variant="secondary"
                            onClick={() =>
                                navigate({ month: format(new Date(), 'yyyy-MM') })
                            }
                        >
                            {monthLabel}
                        </Button>
                        <IconButton
                            aria-label="Bulan berikutnya"
                            variant="secondary"
                            onClick={() =>
                                navigate({ month: format(addMonths(monthDate, 1), 'yyyy-MM') })
                            }
                        >
                            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                        </IconButton>
                    </div>
                </div>

                <div className="max-w-3xl space-y-1">
                    {rows.map((row) => {
                        const isEmpty = row.total === 0;
                        const activeStatuses = STATUS_LABELS.filter(
                            (s) => (row.byStatus[s.key] ?? 0) > 0,
                        );

                        return (
                            <Link
                                key={row.id ?? 'none'}
                                href={buildTableUrl(row.id)}
                                className="block rounded-[var(--r-md)] border border-transparent p-3 transition-colors duration-[var(--dur-fast)] hover:border-[var(--border)] hover:bg-[var(--surface)]"
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{ backgroundColor: row.color }}
                                            aria-hidden="true"
                                        />
                                        <span
                                            className={`truncate text-[14px] font-medium ${
                                                isEmpty
                                                    ? 'text-[var(--text-muted)]'
                                                    : 'text-[var(--text)]'
                                            }`}
                                        >
                                            {row.name}
                                        </span>
                                    </div>

                                    <div className="tabular-nums flex shrink-0 items-center gap-3 text-[13px]">
                                        <span
                                            className={
                                                isEmpty
                                                    ? 'text-[var(--text-muted)]'
                                                    : 'font-medium text-[var(--text)]'
                                            }
                                        >
                                            {row.total}
                                        </span>
                                        <span className="w-10 text-right text-[var(--text-muted)]">
                                            {row.percentage}%
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-2">
                                    <ProgressBar
                                        value={row.total}
                                        max={grandTotal > 0 ? grandTotal : 1}
                                        color={row.color}
                                        height="md"
                                        label={`Proporsi ${row.name}`}
                                    />
                                </div>

                                {activeStatuses.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {activeStatuses.map((status) => (
                                            <span
                                                key={status.key}
                                                className="tabular-nums rounded-[var(--r-xs)] bg-[var(--surface-hover)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]"
                                            >
                                                {status.label}: {row.byStatus[status.key]}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </Link>
                        );
                    })}

                    <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] px-3 pt-3 text-[13px]">
                        <span className="font-medium text-[var(--text)]">Total</span>
                        <span className="tabular-nums font-medium text-[var(--text)]">
                            {grandTotal} konten
                        </span>
                    </div>
                </div>
            </AppLayout>
        </>
    );
}
