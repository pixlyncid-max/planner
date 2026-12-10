import { router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ChecklistList } from '@/Components/domain/ChecklistList';
import { Button } from '@/Components/ui/Button';
import { Modal } from '@/Components/ui/Modal';
import { SlideOver } from '@/Components/ui/SlideOver';
import type {
    ContentFormatValue,
    ContentItem,
    ContentStatusValue,
    PillarItem,
    SidebarAccount,
} from '@/types/domain';

const FORMAT_OPTIONS: Array<{ value: ContentFormatValue; label: string }> = [
    { value: 'reels', label: 'Reels' },
    { value: 'carousel', label: 'Carousel' },
    { value: 'feed', label: 'Feed' },
    { value: 'story', label: 'Story' },
    { value: 'video', label: 'Video' },
    { value: 'thread', label: 'Thread' },
];

const STATUS_OPTIONS: Array<{ value: ContentStatusValue; label: string }> = [
    { value: 'idea', label: 'Ide' },
    { value: 'production', label: 'Produksi' },
    { value: 'review', label: 'Review' },
    { value: 'scheduled', label: 'Terjadwal' },
    { value: 'published', label: 'Terbit' },
];

const PILLAR_COLORS = [
    { value: '#e8883a', token: 'var(--palette-orange)', label: 'Oranye' },
    { value: '#4a86f0', token: 'var(--palette-blue)', label: 'Biru' },
    { value: '#9b6ee8', token: 'var(--palette-purple)', label: 'Ungu' },
    { value: '#2fb5a8', token: 'var(--palette-teal)', label: 'Teal' },
    { value: '#d9b13b', token: 'var(--palette-yellow)', label: 'Kuning' },
    { value: '#3fa56a', token: 'var(--palette-green)', label: 'Hijau' },
    { value: '#e56ba0', token: 'var(--palette-pink)', label: 'Merah muda' },
    { value: '#e5605a', token: 'var(--palette-red)', label: 'Merah' },
];

interface ContentFormData {
    title: string;
    account_id: string;
    pillar_id: string;
    format: ContentFormatValue;
    status: ContentStatusValue;
    publish_at: string;
    caption: string;
    production_notes: string;
    asset_url: string;
}

export interface ContentSlideOverProps {
    isOpen: boolean;
    content: ContentItem | null;
    accounts: SidebarAccount[];
    pillars: PillarItem[];
    defaultAccountId: number | null;
    defaultStatus?: ContentStatusValue;
    defaultPublishAt?: string;
    onClose: () => void;
}

const PROPERTY_INPUT_CLASS =
    'h-8 w-full rounded-[var(--r-sm)] border border-transparent bg-transparent px-2 text-[13px] leading-5 text-[var(--text)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--border)] focus:border-[var(--border-strong)] focus:bg-[var(--bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

export function ContentSlideOver({
    isOpen,
    content,
    accounts,
    pillars,
    defaultAccountId,
    defaultStatus = 'idea',
    defaultPublishAt = '',
    onClose,
}: ContentSlideOverProps) {
    const isEditing = Boolean(content);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
    const [addingPillar, setAddingPillar] = useState(false);
    const [newPillarName, setNewPillarName] = useState('');
    const [newPillarColor, setNewPillarColor] = useState(PILLAR_COLORS[0].value);
    const [pillarSaving, setPillarSaving] = useState(false);
    const [pillarError, setPillarError] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const resolvedDefaultAccountId =
        content?.accountId ?? defaultAccountId ?? accounts[0]?.id ?? '';

    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
        isDirty,
        reset,
        clearErrors,
    } = useForm<ContentFormData>({
        title: content?.title ?? '',
        account_id: String(resolvedDefaultAccountId),
        pillar_id: content?.pillarId ? String(content.pillarId) : '',
        format: content?.format ?? 'reels',
        status: content?.status ?? defaultStatus,
        publish_at: content?.publishAt ?? defaultPublishAt,
        caption: content?.caption ?? '',
        production_notes: content?.productionNotes ?? '',
        asset_url: content?.assetUrl ?? '',
    });

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        clearErrors();
        setAddingPillar(false);
        setNewPillarName('');
        setPillarError(null);
        setConfirmDeleteOpen(false);
        setConfirmDiscardOpen(false);
        setData({
            title: content?.title ?? '',
            account_id: String(
                content?.accountId ?? defaultAccountId ?? accounts[0]?.id ?? '',
            ),
            pillar_id: content?.pillarId ? String(content.pillarId) : '',
            format: content?.format ?? 'reels',
            status: content?.status ?? defaultStatus,
            publish_at: content?.publishAt ?? defaultPublishAt,
            caption: content?.caption ?? '',
            production_notes: content?.productionNotes ?? '',
            asset_url: content?.assetUrl ?? '',
        });
    }, [isOpen, content, defaultAccountId, defaultStatus, defaultPublishAt]);

    const closeImmediately = () => {
        reset();
        clearErrors();
        setConfirmDiscardOpen(false);
        setConfirmDeleteOpen(false);
        onClose();
    };

    const handleRequestClose = () => {
        if (isDirty) {
            setConfirmDiscardOpen(true);
            return;
        }

        closeImmediately();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                closeImmediately();
            },
        };

        if (content) {
            put(`/contents/${content.id}`, options);
        } else {
            post('/contents', options);
        }
    };

    const handleDuplicate = () => {
        if (!content) {
            return;
        }

        setActionLoading(true);
        router.post(
            `/contents/${content.id}/duplicate`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setActionLoading(false),
                onSuccess: () => closeImmediately(),
            },
        );
    };

    const handleDelete = () => {
        if (!content) {
            return;
        }

        setActionLoading(true);
        router.delete(`/contents/${content.id}`, {
            preserveScroll: true,
            onFinish: () => setActionLoading(false),
            onSuccess: () => closeImmediately(),
        });
    };

    const handleCreatePillar = () => {
        const trimmed = newPillarName.trim();
        if (trimmed === '') {
            setPillarError('Masukkan nama pilar.');
            return;
        }

        setPillarSaving(true);
        setPillarError(null);

        router.post(
            '/pillars',
            { name: trimmed, color: newPillarColor },
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setPillarSaving(false),
                onError: (errs) => {
                    setPillarError(errs.name ?? 'Gagal menambahkan pilar.');
                },
                onSuccess: () => {
                    setAddingPillar(false);
                    setNewPillarName('');
                },
            },
        );
    };

    return (
        <>
            <SlideOver
                isOpen={isOpen}
                onClose={handleRequestClose}
                title={isEditing ? 'Detail konten' : 'Konten baru'}
                footer={
                    <>
                        <div className="flex items-center gap-2">
                            <Button
                                type="submit"
                                form="content-form"
                                variant="primary"
                                loading={processing}
                            >
                                Simpan konten
                            </Button>
                            {isEditing && (
                                <Button
                                    variant="secondary"
                                    onClick={handleDuplicate}
                                    loading={actionLoading}
                                >
                                    Duplikat
                                </Button>
                            )}
                        </div>
                        {isEditing && (
                            <Button
                                variant="danger"
                                onClick={() => setConfirmDeleteOpen(true)}
                            >
                                Hapus konten
                            </Button>
                        )}
                    </>
                }
            >
                <form id="content-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
                    <div>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="Judul konten"
                            aria-label="Judul konten"
                            maxLength={160}
                            className="w-full rounded-[var(--r-sm)] border-0 bg-transparent px-0 py-1 text-[20px] leading-7 font-semibold text-[var(--text)] placeholder:text-[var(--text-faint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                        />
                        {errors.title && (
                            <p className="mt-1 text-[12px] text-[var(--danger)]" role="alert">
                                {errors.title}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5 border-y border-[var(--border)] py-3">
                        <div className="flex items-center gap-3">
                            <label
                                htmlFor="content-account"
                                className="w-[120px] shrink-0 text-[13px] text-[var(--text-muted)]"
                            >
                                Akun
                            </label>
                            <div className="min-w-0 flex-1">
                                <select
                                    id="content-account"
                                    value={data.account_id}
                                    onChange={(e) => setData('account_id', e.target.value)}
                                    className={PROPERTY_INPUT_CLASS}
                                >
                                    {accounts.map((acc) => (
                                        <option key={acc.id} value={acc.id} className="bg-[var(--surface)]">
                                            {acc.name} ({acc.platformLabel})
                                        </option>
                                    ))}
                                </select>
                                {errors.account_id && (
                                    <p className="mt-0.5 text-[12px] text-[var(--danger)]" role="alert">
                                        {errors.account_id}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <label
                                htmlFor="content-format"
                                className="w-[120px] shrink-0 text-[13px] text-[var(--text-muted)]"
                            >
                                Format
                            </label>
                            <div className="min-w-0 flex-1">
                                <select
                                    id="content-format"
                                    value={data.format}
                                    onChange={(e) =>
                                        setData('format', e.target.value as ContentFormatValue)
                                    }
                                    className={PROPERTY_INPUT_CLASS}
                                >
                                    {FORMAT_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value} className="bg-[var(--surface)]">
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <label
                                htmlFor="content-status"
                                className="w-[120px] shrink-0 text-[13px] text-[var(--text-muted)]"
                            >
                                Status
                            </label>
                            <div className="min-w-0 flex-1">
                                <select
                                    id="content-status"
                                    value={data.status}
                                    onChange={(e) =>
                                        setData('status', e.target.value as ContentStatusValue)
                                    }
                                    className={PROPERTY_INPUT_CLASS}
                                >
                                    {STATUS_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value} className="bg-[var(--surface)]">
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <label
                                htmlFor="content-publish-at"
                                className="w-[120px] shrink-0 text-[13px] text-[var(--text-muted)]"
                            >
                                Tanggal tayang
                            </label>
                            <div className="min-w-0 flex-1">
                                <input
                                    id="content-publish-at"
                                    type="date"
                                    value={data.publish_at}
                                    onChange={(e) => setData('publish_at', e.target.value)}
                                    className={PROPERTY_INPUT_CLASS}
                                />
                                {errors.publish_at && (
                                    <p className="mt-0.5 text-[12px] text-[var(--danger)]" role="alert">
                                        {errors.publish_at}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-3">
                                <label
                                    htmlFor="content-pillar"
                                    className="w-[120px] shrink-0 text-[13px] text-[var(--text-muted)]"
                                >
                                    Pilar
                                </label>
                                <div className="flex min-w-0 flex-1 items-center gap-1">
                                    <select
                                        id="content-pillar"
                                        value={data.pillar_id}
                                        onChange={(e) => setData('pillar_id', e.target.value)}
                                        className={PROPERTY_INPUT_CLASS}
                                    >
                                        <option value="" className="bg-[var(--surface)]">
                                            Tanpa pilar
                                        </option>
                                        {pillars.map((pillar) => (
                                            <option
                                                key={pillar.id}
                                                value={pillar.id}
                                                className="bg-[var(--surface)]"
                                            >
                                                {pillar.name}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        type="button"
                                        onClick={() => setAddingPillar((prev) => !prev)}
                                        aria-label="Tambah pilar"
                                        title="Tambah pilar"
                                        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[var(--r-sm)] px-2 text-[12px] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                                    >
                                        <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                                        <span>Pilar</span>
                                    </button>
                                </div>
                            </div>
                            {addingPillar && (
                                <div className="mt-2 space-y-2 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] p-2.5 sm:ml-[132px]">
                                    <input
                                        type="text"
                                        value={newPillarName}
                                        onChange={(e) => setNewPillarName(e.target.value)}
                                        placeholder="Nama pilar baru"
                                        aria-label="Nama pilar baru"
                                        maxLength={60}
                                        className="h-7 w-full rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--surface)] px-2 text-[12px] text-[var(--text)]"
                                    />
                                    <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Warna pilar">
                                        {PILLAR_COLORS.map((color) => {
                                            const selected = newPillarColor === color.value;
                                            return (
                                                <button
                                                    key={color.value}
                                                    type="button"
                                                    role="radio"
                                                    aria-checked={selected}
                                                    aria-label={color.label}
                                                    onClick={() => setNewPillarColor(color.value)}
                                                    style={{ backgroundColor: color.token }}
                                                    className={`h-5 w-5 rounded-full ${
                                                        selected
                                                            ? 'ring-2 ring-[var(--text)] ring-offset-1 ring-offset-[var(--bg)]'
                                                            : ''
                                                    }`}
                                                />
                                            );
                                        })}
                                    </div>
                                    {pillarError && (
                                        <p className="text-[12px] text-[var(--danger)]" role="alert">
                                            {pillarError}
                                        </p>
                                    )}
                                    <div className="flex justify-end gap-1.5">
                                        <Button
                                            variant="ghost"
                                            onClick={() => setAddingPillar(false)}
                                            className="h-7 px-2 text-[12px]"
                                        >
                                            Batal
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            onClick={handleCreatePillar}
                                            loading={pillarSaving}
                                            className="h-7 px-2 text-[12px]"
                                        >
                                            Tambah pilar
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <label
                                htmlFor="content-asset-url"
                                className="w-[120px] shrink-0 text-[13px] text-[var(--text-muted)]"
                            >
                                Link aset
                            </label>
                            <div className="min-w-0 flex-1">
                                <input
                                    id="content-asset-url"
                                    type="url"
                                    value={data.asset_url}
                                    onChange={(e) => setData('asset_url', e.target.value)}
                                    placeholder="https://..."
                                    className={PROPERTY_INPUT_CLASS}
                                />
                                {errors.asset_url && (
                                    <p className="mt-0.5 text-[12px] text-[var(--danger)]" role="alert">
                                        {errors.asset_url}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="content-caption"
                            className="mb-1.5 block text-[13px] font-medium text-[var(--text-muted)]"
                        >
                            Caption
                        </label>
                        <textarea
                            id="content-caption"
                            rows={4}
                            value={data.caption}
                            onChange={(e) => setData('caption', e.target.value)}
                            placeholder="Tulis caption postingan..."
                            className="w-full max-w-[70ch] rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] leading-5 text-[var(--text)] placeholder:text-[var(--text-faint)] hover:border-[var(--border-strong)]"
                        />
                    </div>

                    {content && (
                        <ChecklistList
                            contentId={content.id}
                            initialItems={content.checklistItems ?? []}
                        />
                    )}

                    <div>
                        <label
                            htmlFor="content-notes"
                            className="mb-1.5 block text-[13px] font-medium text-[var(--text-muted)]"
                        >
                            Catatan produksi
                        </label>
                        <textarea
                            id="content-notes"
                            rows={3}
                            value={data.production_notes}
                            onChange={(e) => setData('production_notes', e.target.value)}
                            placeholder="Catatan pengambilan gambar, referensi, atau arahan..."
                            className="w-full max-w-[70ch] rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[13px] leading-5 text-[var(--text)] placeholder:text-[var(--text-faint)] hover:border-[var(--border-strong)]"
                        />
                    </div>
                </form>
            </SlideOver>

            <Modal
                isOpen={confirmDeleteOpen}
                onClose={() => setConfirmDeleteOpen(false)}
                title="Hapus konten"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setConfirmDeleteOpen(false)}>
                            Batal
                        </Button>
                        <Button
                            variant="danger"
                            onClick={handleDelete}
                            loading={actionLoading}
                        >
                            Hapus konten
                        </Button>
                    </>
                }
            >
                <p className="text-[13px] leading-5 text-[var(--text-muted)]">
                    Konten "{content?.title}" akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.
                </p>
            </Modal>

            <Modal
                isOpen={confirmDiscardOpen}
                onClose={() => setConfirmDiscardOpen(false)}
                title="Perubahan belum disimpan"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setConfirmDiscardOpen(false)}>
                            Lanjut mengedit
                        </Button>
                        <Button variant="danger" onClick={closeImmediately}>
                            Tutup tanpa menyimpan
                        </Button>
                    </>
                }
            >
                <p className="text-[13px] leading-5 text-[var(--text-muted)]">
                    Ada perubahan yang belum disimpan. Yakin ingin menutup panel?
                </p>
            </Modal>
        </>
    );
}
