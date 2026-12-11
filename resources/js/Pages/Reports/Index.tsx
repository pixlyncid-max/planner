import { Head, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { LazyMetricChart } from '@/Components/domain/LazyMetricChart';
import type { MetricChartDatum } from '@/Components/domain/MetricChart';
import { Button } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/EmptyState';
import { GlassCard } from '@/Components/ui/GlassCard';
import { Input } from '@/Components/ui/Input';
import { Segmented } from '@/Components/ui/Segmented';
import { Toast } from '@/Components/ui/Toast';
import type { ToastVariant } from '@/Components/ui/Toast';
import { Tooltip } from '@/Components/ui/Tooltip';
import { ReportFormSlideOver } from '@/features/reports/components/ReportFormSlideOver';
import type {
    PublishedContentOption,
    ReportItem,
    ReportSummary,
} from '@/features/reports/types/report';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import type { PageProps } from '@/types';
import type { PillarItem } from '@/types/domain';
import { formatIndonesianDate } from '@/utils/date';

interface ReportsIndexProps {
    activeAccountId: number | null;
    period: string;
    dateFrom: string;
    dateTo: string;
    selectedContentId: number | null;
    reports: ReportItem[];
    summary: ReportSummary;
    trendData: MetricChartDatum[];
    pillarData: MetricChartDatum[];
    accountComparison: MetricChartDatum[];
    publishedContents: PublishedContentOption[];
    pillars: PillarItem[];
}

const PERIOD_OPTIONS = [
    { value: '7', label: '7 hari' },
    { value: '30', label: '30 hari' },
    { value: '90', label: '90 hari' },
    { value: 'all', label: 'Semua' },
    { value: 'custom', label: 'Kustom' },
];

export default function Index({
    activeAccountId,
    period,
    dateFrom,
    dateTo,
    selectedContentId,
    reports,
    summary,
    trendData,
    pillarData,
    accountComparison,
    publishedContents,
    pillars,
}: ReportsIndexProps) {
    const { accounts, flash, subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);

    const [customFrom, setCustomFrom] = useState(dateFrom);
    const [customTo, setCustomTo] = useState(dateTo);
    const [slideOpen, setSlideOpen] = useState(false);
    const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
    const [prefillContent, setPrefillContent] = useState<PublishedContentOption | null>(null);
    const [toast, setToast] = useState<{ message: string; variant: ToastVariant } | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ message: flash.success, variant: 'default' });
        } else if (flash?.error) {
            setToast({ message: flash.error, variant: 'error' });
        }
    }, [flash?.success, flash?.error]);

    useEffect(() => {
        if (typeof window === 'undefined' || isReadOnly) {
            return;
        }
        if (new URLSearchParams(window.location.search).get('aksi') === 'baru') {
            setSelectedReport(null);
            setPrefillContent(null);
            setSlideOpen(true);
        }
    }, [isReadOnly]);

    useEffect(() => {
        if (selectedContentId === null) {
            return;
        }

        const matchedContent = publishedContents.find((c) => c.id === selectedContentId);
        if (!matchedContent) {
            return;
        }

        if (matchedContent.existingReportId) {
            const existingReport = reports.find((r) => r.id === matchedContent.existingReportId);
            if (existingReport) {
                setSelectedReport(existingReport);
                setPrefillContent(null);
                setSlideOpen(true);
                return;
            }
        }

        setSelectedReport(null);
        setPrefillContent(matchedContent);
        setSlideOpen(true);
    }, [selectedContentId, publishedContents, reports]);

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

    const openCreate = () => {
        setSelectedReport(null);
        setPrefillContent(null);
        setSlideOpen(true);
    };

    return (
        <>
            <Head title="Report" />
            <CustomerAppLayout
                title="Report"
                activeAccountId={activeAccountId}
                headerActions={
                    !isReadOnly ? (
                        <Button variant="primary" onClick={openCreate}>
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Report baru</span>
                        </Button>
                    ) : undefined
                }
            >
                <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <Segmented
                                ariaLabel="Periode report"
                                options={PERIOD_OPTIONS}
                                value={period}
                                onChange={(val) => {
                                    if (val === 'custom') {
                                        navigateWithQuery({
                                            periode: 'custom',
                                            dari: customFrom,
                                            sampai: customTo,
                                        });
                                    } else {
                                        navigateWithQuery({
                                            periode: val,
                                            dari: null,
                                            sampai: null,
                                        });
                                    }
                                }}
                            />

                            {period === 'custom' && (
                                <div className="flex flex-wrap items-center gap-2">
                                    <Input
                                        type="date"
                                        aria-label="Dari tanggal"
                                        value={customFrom}
                                        onChange={(e) => setCustomFrom(e.target.value)}
                                        className="w-[150px]"
                                    />
                                    <Input
                                        type="date"
                                        aria-label="Sampai tanggal"
                                        value={customTo}
                                        onChange={(e) => setCustomTo(e.target.value)}
                                        className="w-[150px]"
                                    />
                                    <Button
                                        variant="secondary"
                                        onClick={() =>
                                            navigateWithQuery({
                                                periode: 'custom',
                                                dari: customFrom,
                                                sampai: customTo,
                                            })
                                        }
                                    >
                                        Terapkan
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <GlassCard className="p-4">
                            <p className="text-[12px] text-[var(--text-muted)]">Jangkauan</p>
                            <p className="mt-1 text-[24px] leading-8 font-semibold text-[var(--text)] tabular-nums">
                                {summary.totalReach.toLocaleString('id-ID')}
                            </p>
                        </GlassCard>
                        <GlassCard className="p-4">
                            <p className="text-[12px] text-[var(--text-muted)]">Interaksi</p>
                            <p className="mt-1 text-[24px] leading-8 font-semibold text-[var(--text)] tabular-nums">
                                {summary.totalInteractions.toLocaleString('id-ID')}
                            </p>
                        </GlassCard>
                        <GlassCard className="p-4">
                            <p className="inline-flex items-center gap-1 text-[12px] text-[var(--text-muted)]">
                                <span>Engagement rata-rata</span>
                                <Tooltip content="(Suka + komentar + bagikan + simpan) dibagi jangkauan dikali 100%." />
                            </p>
                            <p className="mt-1 text-[24px] leading-8 font-semibold text-[var(--text)] tabular-nums">
                                {summary.avgEngagementRate !== null
                                    ? `${summary.avgEngagementRate}%`
                                    : '—'}
                            </p>
                        </GlassCard>
                        <GlassCard className="p-4">
                            <p className="text-[12px] text-[var(--text-muted)]">Konten</p>
                            <p className="mt-1 text-[24px] leading-8 font-semibold text-[var(--text)] tabular-nums">
                                {summary.totalReports}
                            </p>
                        </GlassCard>
                    </div>

                    {reports.length === 0 ? (
                        <GlassCard>
                            <EmptyState
                                pose="mascot-chart"
                                message="Belum ada data performa pada periode ini. Isi report pertama untuk melihat grafik."
                                actionLabel={isReadOnly ? undefined : 'Isi report pertama'}
                                onAction={isReadOnly ? undefined : openCreate}
                            />
                        </GlassCard>
                    ) : (
                        <>
                            <div className="grid gap-4 lg:grid-cols-2">
                                <LazyMetricChart
                                    title="Tren jangkauan dan tayangan"
                                    data={trendData}
                                    xKey="date"
                                    type="line"
                                    series={[
                                        { key: 'reach', label: 'Jangkauan' },
                                        { key: 'impressions', label: 'Tayangan' },
                                    ]}
                                />

                                <LazyMetricChart
                                    title="Interaksi per hari"
                                    data={trendData}
                                    xKey="date"
                                    type="bar"
                                    series={[{ key: 'interactions', label: 'Interaksi' }]}
                                />

                                <LazyMetricChart
                                    title="Performa per pilar (rata-rata engagement %)"
                                    data={pillarData}
                                    xKey="name"
                                    type="bar"
                                    series={[{ key: 'avgEngagement', label: 'Engagement (%)' }]}
                                />

                                {activeAccountId === null && (
                                    <LazyMetricChart
                                        title="Perbandingan akun (rata-rata engagement %)"
                                        data={accountComparison}
                                        xKey="name"
                                        type="bar"
                                        series={[{ key: 'avgEngagement', label: 'Engagement (%)' }]}
                                    />
                                )}
                            </div>

                            {/* Mobile cards (< 768px) */}
                            <div className="space-y-2.5 md:hidden">
                                {reports.map((report) => (
                                    <button
                                        key={report.id}
                                        type="button"
                                        onClick={() => {
                                            setSelectedReport(report);
                                            setPrefillContent(null);
                                            setSlideOpen(true);
                                        }}
                                        className="glass flex w-full flex-col gap-2 rounded-[var(--r-lg)] p-4 text-left"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <span className="text-[14px] font-medium text-[var(--text)]">
                                                {report.title}
                                            </span>
                                            <span className="shrink-0 tabular-nums text-[13px] font-semibold text-[var(--accent)]">
                                                {report.engagementRate !== null ? `${report.engagementRate}%` : '—'}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <AccountChip
                                                name={report.account.name}
                                                platformLabel={report.account.platformLabel}
                                                color={report.account.color}
                                            />
                                            <span className="tabular-nums text-[12px] text-[var(--text-muted)]">
                                                {formatIndonesianDate(report.postedDate)}
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <div className="glass hidden overflow-x-auto rounded-[var(--r-lg)] md:block">
                                <table className="w-full min-w-[680px] border-collapse text-left text-[13px] leading-5">
                                    <thead>
                                        <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                            <th className="px-3 py-2.5 font-medium">Tanggal upload</th>
                                            <th className="px-3 py-2.5 font-medium">Judul</th>
                                            <th className="px-3 py-2.5 font-medium">Akun</th>
                                            <th className="px-3 py-2.5 text-right font-medium">Jangkauan</th>
                                            <th className="px-3 py-2.5 text-right font-medium">Interaksi</th>
                                            <th className="px-3 py-2.5 text-right font-medium">Engagement</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reports.map((report) => (
                                            <tr
                                                key={report.id}
                                                onClick={() => {
                                                    setSelectedReport(report);
                                                    setPrefillContent(null);
                                                    setSlideOpen(true);
                                                }}
                                                className="h-[37px] cursor-pointer border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--surface-hover)]"
                                            >
                                                <td className="px-3 py-2 text-[var(--text-muted)] tabular-nums">
                                                    {formatIndonesianDate(report.postedDate)}
                                                </td>
                                                <td className="max-w-[240px] truncate px-3 py-2 font-medium text-[var(--text)]">
                                                    {report.title}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <AccountChip
                                                        name={report.account.name}
                                                        platformLabel={report.account.platformLabel}
                                                        color={report.account.color}
                                                    />
                                                </td>
                                                <td className="px-3 py-2 text-right text-[var(--text)] tabular-nums">
                                                    {report.reach !== null
                                                        ? report.reach.toLocaleString('id-ID')
                                                        : '—'}
                                                </td>
                                                <td className="px-3 py-2 text-right text-[var(--text)] tabular-nums">
                                                    {report.interactions.toLocaleString('id-ID')}
                                                </td>
                                                <td className="px-3 py-2 text-right font-medium text-[var(--text)] tabular-nums">
                                                    {report.engagementRate !== null
                                                        ? `${report.engagementRate}%`
                                                        : '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>

                <ReportFormSlideOver
                    isOpen={slideOpen}
                    report={selectedReport}
                    prefillContent={prefillContent}
                    defaultAccountId={activeAccountId}
                    accounts={accounts}
                    pillars={pillars}
                    publishedContents={publishedContents}
                    allReports={reports}
                    isReadOnly={isReadOnly}
                    onSelectExistingReport={(existing) => {
                        setSelectedReport(existing);
                        setPrefillContent(null);
                    }}
                    onClose={() => setSlideOpen(false)}
                />

                {toast && (
                    <Toast
                        message={toast.message}
                        variant={toast.variant}
                        onDismiss={() => setToast(null)}
                    />
                )}
            </CustomerAppLayout>
        </>
    );
}
