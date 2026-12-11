import { router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';
import { SlideOver } from '@/Components/ui/SlideOver';
import { Textarea } from '@/Components/ui/Textarea';
import type { PublishedContentOption, ReportItem } from '@/features/reports/types/report';
import type { PillarItem, SidebarAccount } from '@/types/domain';

interface ReportFormSlideOverProps {
    isOpen: boolean;
    report: ReportItem | null;
    prefillContent: PublishedContentOption | null;
    defaultAccountId: number | null;
    accounts: SidebarAccount[];
    pillars: PillarItem[];
    publishedContents: PublishedContentOption[];
    allReports: ReportItem[];
    isReadOnly: boolean;
    onSelectExistingReport: (report: ReportItem) => void;
    onClose: () => void;
}

function toInputValue(val: number | null | undefined): string {
    return val === null || val === undefined ? '' : String(val);
}

function localTodayIso(): string {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
}

export function ReportFormSlideOver({
    isOpen,
    report,
    prefillContent,
    defaultAccountId,
    accounts,
    pillars,
    publishedContents,
    allReports,
    isReadOnly,
    onSelectExistingReport,
    onClose,
}: ReportFormSlideOverProps) {
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

    const form = useForm({
        posted_date: localTodayIso(),
        content_id: '' as string | number,
        title: '',
        account_id: defaultAccountId ?? accounts[0]?.id ?? 0,
        pillar_id: '' as string | number,
        evaluation: '',
        impressions: '',
        reach: '',
        views: '',
        likes: '',
        comments: '',
        shares: '',
        saves: '',
        link_clicks: '',
        follower_gain: '',
    });

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        if (report) {
            form.setData({
                posted_date: report.postedDate,
                content_id: report.contentId ?? '',
                title: report.title,
                account_id: report.accountId,
                pillar_id: report.pillarId ?? '',
                evaluation: report.evaluation ?? '',
                impressions: toInputValue(report.impressions),
                reach: toInputValue(report.reach),
                views: toInputValue(report.views),
                likes: toInputValue(report.likes),
                comments: toInputValue(report.comments),
                shares: toInputValue(report.shares),
                saves: toInputValue(report.saves),
                link_clicks: toInputValue(report.linkClicks),
                follower_gain: toInputValue(report.followerGain),
            });
        } else if (prefillContent) {
            form.setData({
                posted_date: prefillContent.postedDate ?? localTodayIso(),
                content_id: prefillContent.id,
                title: prefillContent.title,
                account_id: prefillContent.accountId,
                pillar_id: prefillContent.pillarId ?? '',
                evaluation: '',
                impressions: '',
                reach: '',
                views: '',
                likes: '',
                comments: '',
                shares: '',
                saves: '',
                link_clicks: '',
                follower_gain: '',
            });
        } else {
            form.setData({
                posted_date: localTodayIso(),
                content_id: '',
                title: '',
                account_id: defaultAccountId ?? accounts[0]?.id ?? 0,
                pillar_id: '',
                evaluation: '',
                impressions: '',
                reach: '',
                views: '',
                likes: '',
                comments: '',
                shares: '',
                saves: '',
                link_clicks: '',
                follower_gain: '',
            });
        }
        form.clearErrors();
    }, [isOpen, report, prefillContent, defaultAccountId]);

    const liveEngagement = useMemo(() => {
        const reach = Number(form.data.reach);
        const impressions = Number(form.data.impressions);
        const denominator =
            form.data.reach !== '' && reach > 0
                ? reach
                : form.data.impressions !== '' && impressions > 0
                  ? impressions
                  : null;

        if (denominator === null) {
            return null;
        }

        const interactions =
            Math.max(0, Number(form.data.likes || 0)) +
            Math.max(0, Number(form.data.comments || 0)) +
            Math.max(0, Number(form.data.shares || 0)) +
            Math.max(0, Number(form.data.saves || 0));

        return ((interactions / denominator) * 100).toFixed(2);
    }, [
        form.data.reach,
        form.data.impressions,
        form.data.likes,
        form.data.comments,
        form.data.shares,
        form.data.saves,
    ]);

    const handleContentPick = (rawId: string) => {
        if (rawId === '') {
            form.setData('content_id', '');
            return;
        }

        const picked = publishedContents.find((c) => c.id === Number(rawId));
        if (!picked) {
            return;
        }

        if (picked.existingReportId) {
            const existing = allReports.find((r) => r.id === picked.existingReportId);
            if (existing) {
                onSelectExistingReport(existing);
                return;
            }
        }

        form.setData((prev) => ({
            ...prev,
            content_id: picked.id,
            title: picked.title,
            account_id: picked.accountId,
            pillar_id: picked.pillarId ?? '',
            posted_date: picked.postedDate ?? prev.posted_date,
        }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const toIntOrNull = (val: string) => (val.trim() === '' ? null : Number(val));

        form.transform((data) => ({
            posted_date: data.posted_date,
            content_id: data.content_id === '' ? null : Number(data.content_id),
            title: data.title,
            account_id: Number(data.account_id),
            pillar_id: data.pillar_id === '' ? null : Number(data.pillar_id),
            evaluation: data.evaluation.trim() || null,
            impressions: toIntOrNull(data.impressions),
            reach: toIntOrNull(data.reach),
            views: toIntOrNull(data.views),
            likes: toIntOrNull(data.likes),
            comments: toIntOrNull(data.comments),
            shares: toIntOrNull(data.shares),
            saves: toIntOrNull(data.saves),
            link_clicks: toIntOrNull(data.link_clicks),
            follower_gain: toIntOrNull(data.follower_gain),
        }));

        if (report) {
            form.put(`/reports/${report.id}`, {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
            return;
        }

        form.post('/reports', {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    const handleDelete = () => {
        if (!report) {
            return;
        }

        router.delete(`/reports/${report.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setConfirmDeleteOpen(false);
                onClose();
            },
        });
    };

    return (
        <>
            <SlideOver
                isOpen={isOpen}
                onClose={onClose}
                title={report ? 'Ubah report' : 'Report baru'}
                footer={
                    <div className="flex w-full items-center justify-between gap-2">
                        {!isReadOnly && (
                            <Button
                                type="submit"
                                form="report-form"
                                variant="primary"
                                loading={form.processing}
                            >
                                Simpan report
                            </Button>
                        )}
                        {report && !isReadOnly && (
                            <Button variant="danger" onClick={() => setConfirmDeleteOpen(true)}>
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                <span>Hapus</span>
                            </Button>
                        )}
                    </div>
                }
            >
                <form id="report-form" onSubmit={handleSubmit} className="space-y-5">
                    <Select
                        label="Pilih konten Terbit (opsional)"
                        value={String(form.data.content_id)}
                        onChange={(e) => handleContentPick(e.target.value)}
                        disabled={isReadOnly}
                    >
                        <option value="">Ketik judul bebas</option>
                        {publishedContents.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.title}
                                {item.existingReportId ? ' (Sudah ada report)' : ''}
                            </option>
                        ))}
                    </Select>

                    <Input
                        label="Judul konten"
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        error={form.errors.title}
                        disabled={isReadOnly}
                        placeholder="Judul konten yang dievaluasi"
                    />

                    <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                            type="date"
                            label="Tanggal upload"
                            value={form.data.posted_date}
                            onChange={(e) => form.setData('posted_date', e.target.value)}
                            error={form.errors.posted_date}
                            disabled={isReadOnly}
                        />

                        <Select
                            label="Akun"
                            value={String(form.data.account_id)}
                            onChange={(e) => form.setData('account_id', Number(e.target.value))}
                            error={form.errors.account_id}
                            disabled={isReadOnly}
                        >
                            {accounts.map((acc) => (
                                <option key={acc.id} value={acc.id}>
                                    {acc.name} ({acc.platformLabel})
                                </option>
                            ))}
                        </Select>

                        <Select
                            label="Pilar"
                            value={String(form.data.pillar_id)}
                            onChange={(e) => form.setData('pillar_id', e.target.value)}
                            error={form.errors.pillar_id}
                            disabled={isReadOnly}
                        >
                            <option value="">Tanpa pilar</option>
                            {pillars.map((pillar) => (
                                <option key={pillar.id} value={pillar.id}>
                                    {pillar.name}
                                </option>
                            ))}
                        </Select>
                    </div>

                    <Textarea
                        label="Evaluasi deskriptif"
                        value={form.data.evaluation}
                        onChange={(e) => form.setData('evaluation', e.target.value)}
                        placeholder="Apa yang berhasil? Apa yang perlu diperbaiki?"
                        disabled={isReadOnly}
                    />

                    <div className="space-y-3 border-t border-[var(--border)] pt-4">
                        <h3 className="text-[14px] leading-5 font-semibold text-[var(--text)]">
                            Data performa
                        </h3>

                        <div className="grid grid-cols-2 gap-3">
                            <Input
                                type="number"
                                min={0}
                                label="Tayangan"
                                value={form.data.impressions}
                                onChange={(e) => form.setData('impressions', e.target.value)}
                                disabled={isReadOnly}
                            />
                            <Input
                                type="number"
                                min={0}
                                label="Jangkauan"
                                value={form.data.reach}
                                onChange={(e) => form.setData('reach', e.target.value)}
                                disabled={isReadOnly}
                            />
                            <Input
                                type="number"
                                min={0}
                                label="Views"
                                value={form.data.views}
                                onChange={(e) => form.setData('views', e.target.value)}
                                disabled={isReadOnly}
                            />
                            <Input
                                type="number"
                                min={0}
                                label="Suka"
                                value={form.data.likes}
                                onChange={(e) => form.setData('likes', e.target.value)}
                                disabled={isReadOnly}
                            />
                            <Input
                                type="number"
                                min={0}
                                label="Komentar"
                                value={form.data.comments}
                                onChange={(e) => form.setData('comments', e.target.value)}
                                disabled={isReadOnly}
                            />
                            <Input
                                type="number"
                                min={0}
                                label="Bagikan"
                                value={form.data.shares}
                                onChange={(e) => form.setData('shares', e.target.value)}
                                disabled={isReadOnly}
                            />
                            <Input
                                type="number"
                                min={0}
                                label="Simpan"
                                value={form.data.saves}
                                onChange={(e) => form.setData('saves', e.target.value)}
                                disabled={isReadOnly}
                            />
                            <Input
                                type="number"
                                min={0}
                                label="Klik tautan"
                                value={form.data.link_clicks}
                                onChange={(e) => form.setData('link_clicks', e.target.value)}
                                disabled={isReadOnly}
                            />
                            <Input
                                type="number"
                                label="Tambahan pengikut"
                                value={form.data.follower_gain}
                                onChange={(e) => form.setData('follower_gain', e.target.value)}
                                disabled={isReadOnly}
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px]">
                            <span className="text-[var(--text-muted)]">Engagement rate otomatis</span>
                            <span className="font-semibold text-[var(--text)] tabular-nums">
                                {liveEngagement !== null ? `${liveEngagement}%` : '—'}
                            </span>
                        </div>
                    </div>
                </form>
            </SlideOver>

            <Modal
                isOpen={confirmDeleteOpen}
                onClose={() => setConfirmDeleteOpen(false)}
                title="Hapus report?"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setConfirmDeleteOpen(false)}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={handleDelete}>
                            Hapus report
                        </Button>
                    </>
                }
            >
                <p className="text-[13px] text-[var(--text-muted)]">
                    Report untuk "{report?.title}" akan dihapus secara permanen.
                </p>
            </Modal>
        </>
    );
}
