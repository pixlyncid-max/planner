import { router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Input } from '@/Components/ui/Input';
import { Select } from '@/Components/ui/Select';
import { SlideOver } from '@/Components/ui/SlideOver';
import { Textarea } from '@/Components/ui/Textarea';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatIndonesianDate } from '@/utils/date';

interface AnnouncementItem {
    id: number;
    title: string;
    body: string;
    level: 'info' | 'important';
    levelLabel: string;
    target: 'all' | 'plan' | 'workspace';
    targetPlanId: number | null;
    targetWorkspaceId: number | null;
    targetLabel: string;
    startsAt: string | null;
    endsAt: string | null;
    isActive: boolean;
    readsCount: number;
}

interface AnnouncementsIndexProps {
    announcements: AnnouncementItem[];
    plans: Array<{ id: number; name: string }>;
    workspaces: Array<{ id: number; name: string }>;
    levels: Array<{ value: 'info' | 'important'; label: string }>;
}

export default function Index({
    announcements,
    plans,
    workspaces,
    levels,
}: AnnouncementsIndexProps) {
    const [slideOpen, setSlideOpen] = useState(false);
    const [editing, setEditing] = useState<AnnouncementItem | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        title: '',
        body: '',
        level: 'info' as 'info' | 'important',
        target: 'all' as 'all' | 'plan' | 'workspace',
        target_plan_id: '' as string,
        target_workspace_id: '' as string,
        starts_at: '',
        ends_at: '',
        is_active: true,
    });

    const openCreate = () => {
        clearErrors();
        setEditing(null);
        setData({
            title: '',
            body: '',
            level: 'info',
            target: 'all',
            target_plan_id: '',
            target_workspace_id: '',
            starts_at: '',
            ends_at: '',
            is_active: true,
        });
        setSlideOpen(true);
    };

    const openEdit = (item: AnnouncementItem) => {
        clearErrors();
        setEditing(item);
        setData({
            title: item.title,
            body: item.body,
            level: item.level,
            target: item.target,
            target_plan_id: item.targetPlanId ? String(item.targetPlanId) : '',
            target_workspace_id: item.targetWorkspaceId ? String(item.targetWorkspaceId) : '',
            starts_at: item.startsAt ?? '',
            ends_at: item.endsAt ?? '',
            is_active: item.isActive,
        });
        setSlideOpen(true);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setSlideOpen(false);
            },
        };

        if (editing) {
            put(`/admin/announcements/${editing.id}`, options);
        } else {
            post('/admin/announcements', options);
        }
    };

    return (
        <AdminLayout title="Pengumuman" activeTab="announcements">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                        Pengumuman
                    </h1>
                    <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                        Kirim pemberitahuan ke pelanggan. Pengumuman Penting muncul sebagai
                        banner sampai ditandai dibaca.
                    </p>
                </div>
                <Button variant="primary" onClick={openCreate}>
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Buat pengumuman</span>
                </Button>
            </div>

            <div className="mt-6">
                {announcements.length === 0 ? (
                    <EmptyState
                        message="Belum ada pengumuman."
                        actionLabel="Buat pengumuman"
                        onAction={openCreate}
                    />
                ) : (
                    <div className="overflow-x-auto rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                    <th className="px-4 py-2.5 font-normal">Judul</th>
                                    <th className="px-4 py-2.5 font-normal">Tingkat</th>
                                    <th className="px-4 py-2.5 font-normal">Target</th>
                                    <th className="px-4 py-2.5 font-normal">Periode</th>
                                    <th className="px-4 py-2.5 font-normal">Status</th>
                                    <th className="px-4 py-2.5 font-normal">Pembaca</th>
                                    <th className="px-4 py-2.5 text-right font-normal">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {announcements.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-b border-[var(--border)] text-[13px] last:border-b-0"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-[var(--text)]">
                                                {item.title}
                                            </div>
                                            <div className="line-clamp-1 max-w-xs text-[12px] text-[var(--text-muted)]">
                                                {item.body}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Chip
                                                color={
                                                    item.level === 'important'
                                                        ? 'var(--danger)'
                                                        : 'var(--palette-blue)'
                                                }
                                                fgColor={
                                                    item.level === 'important'
                                                        ? 'var(--danger)'
                                                        : 'var(--palette-blue)'
                                                }
                                                dot
                                            >
                                                {item.levelLabel}
                                            </Chip>
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-muted)]">
                                            {item.targetLabel}
                                        </td>
                                        <td className="tabular-nums px-4 py-3 text-[12px] text-[var(--text-muted)]">
                                            {item.startsAt || item.endsAt
                                                ? `${item.startsAt ? formatIndonesianDate(item.startsAt) : '—'} s/d ${item.endsAt ? formatIndonesianDate(item.endsAt) : '—'}`
                                                : 'Selalu tampil'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Chip
                                                color={
                                                    item.isActive
                                                        ? 'var(--status-published)'
                                                        : 'var(--status-idea)'
                                                }
                                                fgColor={
                                                    item.isActive
                                                        ? 'var(--status-published-fg)'
                                                        : 'var(--status-idea-fg)'
                                                }
                                                dot
                                            >
                                                {item.isActive ? 'Aktif' : 'Nonaktif'}
                                            </Chip>
                                        </td>
                                        <td className="tabular-nums px-4 py-3 text-[var(--text-muted)]">
                                            {item.readsCount} pengguna
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1.5">
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => openEdit(item)}
                                                >
                                                    Ubah
                                                </Button>
                                                <Button
                                                    variant="danger"
                                                    onClick={() =>
                                                        router.delete(
                                                            `/admin/announcements/${item.id}`,
                                                            { preserveScroll: true },
                                                        )
                                                    }
                                                >
                                                    Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <SlideOver
                isOpen={slideOpen}
                onClose={() => setSlideOpen(false)}
                title={editing ? 'Ubah pengumuman' : 'Buat pengumuman'}
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setSlideOpen(false)}>
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="announcement-form"
                            variant="primary"
                            loading={processing}
                        >
                            Simpan pengumuman
                        </Button>
                    </>
                }
            >
                <form id="announcement-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <Input
                        id="announcement-title"
                        label="Judul"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        error={errors.title}
                    />
                    <Textarea
                        id="announcement-body"
                        label="Isi pengumuman"
                        rows={4}
                        value={data.body}
                        onChange={(e) => setData('body', e.target.value)}
                        error={errors.body}
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <Select
                            id="announcement-level"
                            label="Tingkat"
                            value={data.level}
                            onChange={(e) =>
                                setData('level', e.target.value as 'info' | 'important')
                            }
                            options={levels}
                        />
                        <Select
                            id="announcement-target"
                            label="Target"
                            value={data.target}
                            onChange={(e) =>
                                setData('target', e.target.value as 'all' | 'plan' | 'workspace')
                            }
                            options={[
                                { value: 'all', label: 'Semua pelanggan' },
                                { value: 'plan', label: 'Paket tertentu' },
                                { value: 'workspace', label: 'Pelanggan tertentu' },
                            ]}
                        />
                    </div>
                    {data.target === 'plan' && (
                        <Select
                            id="announcement-target-plan"
                            label="Pilih paket"
                            value={data.target_plan_id}
                            onChange={(e) => setData('target_plan_id', e.target.value)}
                            options={[
                                { value: '', label: 'Pilih paket...' },
                                ...plans.map((p) => ({ value: String(p.id), label: p.name })),
                            ]}
                            error={errors.target_plan_id}
                        />
                    )}
                    {data.target === 'workspace' && (
                        <Select
                            id="announcement-target-workspace"
                            label="Pilih pelanggan"
                            value={data.target_workspace_id}
                            onChange={(e) => setData('target_workspace_id', e.target.value)}
                            options={[
                                { value: '', label: 'Pilih pelanggan...' },
                                ...workspaces.map((w) => ({
                                    value: String(w.id),
                                    label: w.name,
                                })),
                            ]}
                            error={errors.target_workspace_id}
                        />
                    )}
                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            id="announcement-starts"
                            type="date"
                            label="Tampil dari"
                            value={data.starts_at}
                            onChange={(e) => setData('starts_at', e.target.value)}
                        />
                        <Input
                            id="announcement-ends"
                            type="date"
                            label="Tampil sampai"
                            value={data.ends_at}
                            onChange={(e) => setData('ends_at', e.target.value)}
                            error={errors.ends_at}
                        />
                    </div>
                    <label className="flex items-center gap-2 text-[13px] text-[var(--text)]">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                        />
                        <span>Pengumuman aktif</span>
                    </label>
                </form>
            </SlideOver>
        </AdminLayout>
    );
}
