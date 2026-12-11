import { Link, router, useForm } from '@inertiajs/react';
import { BarChart3, Copy, ExternalLink, ListChecks, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ChecklistList } from '@/Components/domain/ChecklistList';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';
import { SlideOver } from '@/Components/ui/SlideOver';
import { Textarea } from '@/Components/ui/Textarea';
import type {
    ContentFormatValue,
    ContentItem,
    ContentStatusValue,
    PillarItem,
    PlatformValue,
    SidebarAccount,
} from '@/types/domain';
import { getAssetDomainLabel } from '@/utils/url';

interface ContentFormSlideOverProps {
    isOpen: boolean;
    content: ContentItem | null;
    defaultAccountId: number | null;
    defaultStatus?: ContentStatusValue;
    defaultPublishDate?: string;
    accounts: SidebarAccount[];
    pillars: PillarItem[];
    isReadOnly: boolean;
    onClose: () => void;
    onToast?: (message: string, variant?: 'default' | 'error') => void;
}

const CONTENT_TYPES: Array<{ value: ContentFormatValue; label: string }> = [
    { value: 'reels', label: 'Reels' },
    { value: 'carousel', label: 'Carousel' },
    { value: 'feed', label: 'Feed' },
    { value: 'story', label: 'Story' },
    { value: 'video', label: 'Video' },
    { value: 'thread', label: 'Thread' },
];

const PLATFORM_OPTIONS: Array<{ value: PlatformValue; label: string }> = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'threads', label: 'Threads' },
    { value: 'x', label: 'X' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'facebook', label: 'Facebook' },
];

const CONTENT_STATUSES: Array<{ value: ContentStatusValue; label: string }> = [
    { value: 'idea', label: 'Ide' },
    { value: 'production', label: 'Produksi' },
    { value: 'review', label: 'Review' },
    { value: 'scheduled', label: 'Terjadwal' },
    { value: 'published', label: 'Terbit' },
];

function LinkBadge({ url }: { url: string }) {
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
        return null;
    }

    const label = getAssetDomainLabel(trimmed) || 'Tautan';

    return (
        <a
            href={trimmed}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-[12px] text-[var(--accent)] hover:underline"
        >
            <span>{label}</span>
            <ExternalLink className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
        </a>
    );
}

export function ContentFormSlideOver({
    isOpen,
    content,
    defaultAccountId,
    defaultStatus = 'idea',
    defaultPublishDate = '',
    accounts,
    pillars,
    isReadOnly,
    onClose,
    onToast,
}: ContentFormSlideOverProps) {
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

    const form = useForm({
        title: '',
        account_id: defaultAccountId ?? accounts[0]?.id ?? 0,
        platform: 'instagram' as PlatformValue,
        pillar_id: '' as string | number,
        format: 'feed' as ContentFormatValue,
        content_type: 'feed' as ContentFormatValue,
        status: defaultStatus as ContentStatusValue,
        publish_date: '',
        reference_url: '',
        brief_url: '',
        design_url: '',
        hook_text: '',
        body_copy: '',
        caption: '',
    });

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        if (content) {
            const type = content.contentType ?? content.format;
            form.setData({
                title: content.title,
                account_id: content.accountId,
                platform: content.platform ?? content.account.platform ?? 'instagram',
                pillar_id: content.pillarId ?? '',
                format: type,
                content_type: type,
                status: content.status,
                publish_date: content.publishDate ?? content.publishAt ?? '',
                reference_url: content.referenceUrl ?? '',
                brief_url: content.briefUrl ?? '',
                design_url: content.designUrl ?? content.assetUrl ?? '',
                hook_text: content.hookText ?? '',
                body_copy: content.bodyCopy ?? '',
                caption: content.caption ?? '',
            });
        } else {
            const fallbackAccount = accounts.find(
                (acc) => acc.id === (defaultAccountId ?? accounts[0]?.id),
            );
            form.setData({
                title: '',
                account_id: defaultAccountId ?? accounts[0]?.id ?? 0,
                platform: fallbackAccount?.platform ?? 'instagram',
                pillar_id: '',
                format: 'feed',
                content_type: 'feed',
                status: defaultStatus,
                publish_date: defaultPublishDate,
                reference_url: '',
                brief_url: '',
                design_url: '',
                hook_text: '',
                body_copy: '',
                caption: '',
            });
        }
        form.clearErrors();
    }, [isOpen, content, defaultAccountId, defaultStatus, defaultPublishDate]);

    const selectedAccount = accounts.find((a) => a.id === Number(form.data.account_id));

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const payload = {
            ...form.data,
            pillar_id: form.data.pillar_id === '' ? null : Number(form.data.pillar_id),
            format: form.data.content_type,
            publish_at: form.data.publish_date || null,
            publish_date: form.data.publish_date || null,
            reference_url: form.data.reference_url.trim() || null,
            brief_url: form.data.brief_url.trim() || null,
            design_url: form.data.design_url.trim() || null,
            hook_text: form.data.hook_text.trim() || null,
            body_copy: form.data.body_copy.trim() || null,
            caption: form.data.caption.trim() || null,
        };

        form.transform(() => payload);

        if (content) {
            form.put(`/contents/${content.id}`, {
                preserveScroll: true,
                onSuccess: () => onClose(),
                onError: (errors) => {
                    if (errors.status && onToast) {
                        onToast(errors.status, 'error');
                    }
                },
            });
            return;
        }

        form.post('/contents', {
            preserveScroll: true,
            onSuccess: () => onClose(),
            onError: (errors) => {
                if (errors.limit && onToast) {
                    onToast(errors.limit, 'error');
                }
            },
        });
    };

    const handleDuplicate = () => {
        if (!content) {
            return;
        }

        router.post(
            `/contents/${content.id}/duplicate`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => onClose(),
            },
        );
    };

    const handleDelete = () => {
        if (!content) {
            return;
        }

        router.delete(`/contents/${content.id}`, {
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
                title={content ? 'Ubah konten' : 'Konten baru'}
                footer={
                    <div className="flex w-full flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            {!isReadOnly && (
                                <Button
                                    type="submit"
                                    form="content-planner-form"
                                    variant="primary"
                                    loading={form.processing}
                                >
                                    Simpan konten
                                </Button>
                            )}
                            {content && !isReadOnly && (
                                <Button variant="secondary" onClick={handleDuplicate}>
                                    <Copy className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                    <span>Duplikat</span>
                                </Button>
                            )}
                            {content && !isReadOnly && (
                                <Link
                                    href={`/tugas?dari_template_konten=${content.id}`}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--text)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                                >
                                    <ListChecks className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                    <span>Buat checklist produksi</span>
                                </Link>
                            )}
                            {content && content.status === 'published' && (
                                <Link
                                    href={`/report?konten=${content.id}`}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--text)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                                >
                                    <BarChart3 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                    <span>Isi report</span>
                                </Link>
                            )}
                        </div>

                        {content && !isReadOnly && (
                            <Button variant="danger" onClick={() => setConfirmDeleteOpen(true)}>
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                <span>Hapus</span>
                            </Button>
                        )}
                    </div>
                }
            >
                <form id="content-planner-form" onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <input
                            type="text"
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            disabled={isReadOnly}
                            placeholder="Judul konten..."
                            aria-label="Judul konten"
                            className="w-full border-0 bg-transparent px-0 py-1 text-[20px] leading-7 font-semibold text-[var(--text)] placeholder:text-[var(--text-faint)] focus:outline-none"
                        />
                        {form.errors.title && (
                            <p className="mt-1 text-[12px] text-[var(--danger)]" role="alert">
                                {form.errors.title}
                            </p>
                        )}
                    </div>

                    <section className="space-y-3">
                        <h3 className="text-[14px] leading-5 font-semibold text-[var(--text)]">
                            Informasi dasar
                        </h3>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <Select
                                label="Akun"
                                value={String(form.data.account_id)}
                                onChange={(e) => form.setData('account_id', Number(e.target.value))}
                                error={form.errors.account_id}
                                disabled={isReadOnly}
                            >
                                {accounts.map((acc) => (
                                    <option key={acc.id} value={acc.id}>
                                        {acc.name}
                                    </option>
                                ))}
                            </Select>

                            <Select
                                label="Platform"
                                value={form.data.platform}
                                onChange={(e) =>
                                    form.setData('platform', e.target.value as PlatformValue)
                                }
                                error={form.errors.platform}
                                disabled={isReadOnly}
                            >
                                {PLATFORM_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </Select>

                            <Input
                                type="date"
                                label="Tanggal tayang"
                                value={form.data.publish_date}
                                onChange={(e) => form.setData('publish_date', e.target.value)}
                                error={form.errors.publish_date}
                                disabled={isReadOnly}
                            />

                            <Select
                                label="Tipe konten"
                                value={form.data.content_type}
                                onChange={(e) => {
                                    const val = e.target.value as ContentFormatValue;
                                    form.setData((prev) => ({
                                        ...prev,
                                        content_type: val,
                                        format: val,
                                    }));
                                }}
                                error={form.errors.format}
                                disabled={isReadOnly}
                            >
                                {CONTENT_TYPES.map((t) => (
                                    <option key={t.value} value={t.value}>
                                        {t.label}
                                    </option>
                                ))}
                            </Select>

                            <Select
                                label="Content pillar"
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

                            <Select
                                label="Status"
                                value={form.data.status}
                                onChange={(e) =>
                                    form.setData('status', e.target.value as ContentStatusValue)
                                }
                                error={form.errors.status}
                                disabled={isReadOnly}
                            >
                                {CONTENT_STATUSES.map((s) => (
                                    <option key={s.value} value={s.value}>
                                        {s.label}
                                    </option>
                                ))}
                            </Select>
                        </div>
                    </section>

                    <section className="space-y-3 border-t border-[var(--border)] pt-4">
                        <h3 className="text-[14px] leading-5 font-semibold text-[var(--text)]">
                            Tautan
                        </h3>

                        <div>
                            <Input
                                type="url"
                                label="Referensi"
                                value={form.data.reference_url}
                                onChange={(e) => form.setData('reference_url', e.target.value)}
                                error={form.errors.reference_url}
                                placeholder="https://..."
                                disabled={isReadOnly}
                            />
                            <LinkBadge url={form.data.reference_url} />
                        </div>

                        <div>
                            <Input
                                type="url"
                                label="Link brief"
                                value={form.data.brief_url}
                                onChange={(e) => form.setData('brief_url', e.target.value)}
                                error={form.errors.brief_url}
                                placeholder="https://..."
                                disabled={isReadOnly}
                            />
                            <LinkBadge url={form.data.brief_url} />
                        </div>

                        <div>
                            <Input
                                type="url"
                                label="Link design"
                                value={form.data.design_url}
                                onChange={(e) => form.setData('design_url', e.target.value)}
                                error={form.errors.design_url}
                                placeholder="https://canva.com/..."
                                disabled={isReadOnly}
                            />
                            <LinkBadge url={form.data.design_url} />
                        </div>
                    </section>

                    <section className="space-y-3 border-t border-[var(--border)] pt-4">
                        <h3 className="text-[14px] leading-5 font-semibold text-[var(--text)]">
                            Copywriting
                        </h3>

                        <div>
                            <div className="mb-1 flex items-center justify-between">
                                <label
                                    htmlFor="content-hook-text"
                                    className="text-[13px] leading-5 font-medium text-[var(--text)]"
                                >
                                    Hook / teks cover
                                </label>
                                <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                                    {form.data.hook_text.length}/300
                                </span>
                            </div>
                            <Input
                                id="content-hook-text"
                                value={form.data.hook_text}
                                onChange={(e) => form.setData('hook_text', e.target.value)}
                                error={form.errors.hook_text}
                                disabled={isReadOnly}
                            />
                        </div>

                        <Textarea
                            label="Body copy"
                            value={form.data.body_copy}
                            onChange={(e) => form.setData('body_copy', e.target.value)}
                            error={form.errors.body_copy}
                            disabled={isReadOnly}
                        />

                        <div>
                            <div className="mb-1 flex items-center justify-between">
                                <label
                                    htmlFor="content-caption"
                                    className="text-[13px] leading-5 font-medium text-[var(--text)]"
                                >
                                    Caption
                                </label>
                                <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                                    {form.data.caption.length}/2200
                                </span>
                            </div>
                            <Textarea
                                id="content-caption"
                                value={form.data.caption}
                                onChange={(e) => form.setData('caption', e.target.value)}
                                error={form.errors.caption}
                                disabled={isReadOnly}
                            />
                        </div>
                    </section>

                    {content && (
                        <section className="border-t border-[var(--border)] pt-4">
                            <ChecklistList
                                contentId={content.id}
                                initialItems={content.checklistItems ?? []}
                            />
                        </section>
                    )}
                </form>
            </SlideOver>

            <Modal
                isOpen={confirmDeleteOpen}
                onClose={() => setConfirmDeleteOpen(false)}
                title="Hapus konten?"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setConfirmDeleteOpen(false)}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={handleDelete}>
                            Hapus konten
                        </Button>
                    </>
                }
            >
                <p className="text-[13px] text-[var(--text-muted)]">
                    Konten "{content?.title}" akan dihapus. Anda masih dapat mengurungkannya sesaat setelah dihapus.
                </p>
            </Modal>
        </>
    );
}
