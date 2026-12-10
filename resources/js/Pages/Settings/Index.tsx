import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
    SortableContext,
    arrayMove,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Head, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { ArrowLeft, Download, GripVertical, Plus, Trash2, Upload } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, CSSProperties, FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { IconButton } from '@/Components/ui/IconButton';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Tabs } from '@/Components/ui/Tabs';
import type { TabItem } from '@/Components/ui/Tabs';
import { Toast } from '@/Components/ui/Toast';
import type { ToastVariant } from '@/Components/ui/Toast';
import type { PageProps } from '@/types';
import type { ChecklistTemplateItem, ContentFormatValue } from '@/types/domain';

interface SettingsIndexProps {
    templates: ChecklistTemplateItem[];
    formats: Array<{ id: ContentFormatValue; label: string }>;
}

interface SortableTemplateRowProps {
    template: ChecklistTemplateItem;
    onRename: (template: ChecklistTemplateItem, label: string) => void;
    onDelete: (template: ChecklistTemplateItem) => void;
}

function SortableTemplateRow({
    template,
    onRename,
    onDelete,
}: SortableTemplateRowProps) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(template.label);

    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
        id: template.id,
    });

    const style: CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    useEffect(() => {
        setDraft(template.label);
    }, [template.label]);

    const commit = () => {
        setEditing(false);
        const trimmed = draft.trim();
        if (trimmed === '' || trimmed === template.label) {
            setDraft(template.label);
            return;
        }
        onRename(template, trimmed);
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="group flex items-center gap-2 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5"
        >
            <button
                type="button"
                aria-label={`Urutkan ${template.label}`}
                {...attributes}
                {...listeners}
                className="cursor-grab touch-none text-[var(--text-muted)] active:cursor-grabbing"
            >
                <GripVertical className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>

            {editing ? (
                <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={commit}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            commit();
                        } else if (e.key === 'Escape') {
                            setDraft(template.label);
                            setEditing(false);
                        }
                    }}
                    autoFocus
                    aria-label="Edit teks template"
                    maxLength={160}
                    className="h-7 min-w-0 flex-1 rounded-[var(--r-xs)] border border-[var(--border-strong)] bg-[var(--bg)] px-2 text-[13px] text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                />
            ) : (
                <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="min-w-0 flex-1 truncate text-left text-[13px] text-[var(--text)]"
                >
                    {template.label}
                </button>
            )}

            <IconButton
                aria-label={`Hapus ${template.label}`}
                onClick={() => onDelete(template)}
                className="h-7 w-7 opacity-70 hover:opacity-100"
            >
                <Trash2 className="h-3.5 w-3.5 text-[var(--text-muted)] hover:text-[var(--danger)]" strokeWidth={1.5} />
            </IconButton>
        </div>
    );
}

interface ImportPreviewCounts {
    accounts: number;
    pillars: number;
    contents: number;
    checklist_items: number;
    checklist_templates: number;
}

export default function Index({ templates, formats }: SettingsIndexProps) {
    const { flash, backupStatus } = usePage<PageProps>().props;
    const [activeFormat, setActiveFormat] = useState<ContentFormatValue>(
        formats[0]?.id ?? 'reels',
    );
    const [localTemplates, setLocalTemplates] =
        useState<ChecklistTemplateItem[]>(templates);
    const [newLabel, setNewLabel] = useState('');
    const [saving, setSaving] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewCounts, setPreviewCounts] = useState<ImportPreviewCounts | null>(null);
    const [importError, setImportError] = useState<string | null>(null);
    const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
    const [importing, setImporting] = useState(false);
    const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);

    const [toast, setToast] = useState<{
        message: string;
        variant: ToastVariant;
    } | null>(null);

    useEffect(() => {
        setLocalTemplates(templates);
    }, [templates]);

    useEffect(() => {
        if (flash?.success) {
            setToast({ message: flash.success, variant: 'default' });
        } else if (flash?.error) {
            setToast({ message: flash.error, variant: 'error' });
        }
    }, [flash?.success, flash?.error]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    const formatTabs: TabItem<ContentFormatValue>[] = formats.map((f) => ({
        id: f.id,
        label: f.label,
    }));

    const activeTemplates = useMemo(
        () =>
            localTemplates
                .filter((t) => t.format === activeFormat)
                .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
        [localTemplates, activeFormat],
    );

    const handleAdd = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmed = newLabel.trim();
        if (trimmed === '') {
            return;
        }

        setSaving(true);
        router.post(
            '/checklist-templates',
            { format: activeFormat, label: trimmed },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
                onSuccess: () => setNewLabel(''),
            },
        );
    };

    const handleRename = (template: ChecklistTemplateItem, label: string) => {
        router.patch(
            `/checklist-templates/${template.id}`,
            { label },
            { preserveScroll: true },
        );
    };

    const handleDelete = (template: ChecklistTemplateItem) => {
        router.delete(`/checklist-templates/${template.id}`, {
            preserveScroll: true,
        });
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) {
            return;
        }

        const oldIndex = activeTemplates.findIndex((t) => t.id === Number(active.id));
        const newIndex = activeTemplates.findIndex((t) => t.id === Number(over.id));
        if (oldIndex === -1 || newIndex === -1) {
            return;
        }

        const reordered = arrayMove(activeTemplates, oldIndex, newIndex).map(
            (item, idx) => ({ ...item, sortOrder: idx + 1 }),
        );

        const previous = localTemplates;
        setLocalTemplates((prev) =>
            prev.map((item) => {
                const updated = reordered.find((r) => r.id === item.id);
                return updated ?? item;
            }),
        );

        router.patch(
            '/checklist-templates/reorder',
            { format: activeFormat, ids: reordered.map((t) => t.id) },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => setLocalTemplates(previous),
            },
        );
    };

    const handleFileSelect = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        setSelectedFile(file);
        setPreviewCounts(null);
        setImportError(null);

        if (!file) {
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post<{ counts: ImportPreviewCounts }>(
                '/data/import/preview',
                formData,
            );
            setPreviewCounts(response.data.counts);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const errors = error.response?.data?.errors as
                    | Record<string, string[]>
                    | undefined;
                const firstMessage = errors?.file?.[0] ?? 'File tidak bisa diimpor. Data Anda tidak berubah.';
                setImportError(firstMessage);
            } else {
                setImportError('File tidak bisa diimpor. Data Anda tidak berubah.');
            }
        }
    };

    const executeImport = () => {
        if (!selectedFile) {
            return;
        }

        setImporting(true);
        setConfirmReplaceOpen(false);

        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('mode', importMode);

        router.post('/data/import', formData, {
            preserveScroll: true,
            onFinish: () => setImporting(false),
            onError: (errors) => {
                setImportError(
                    errors.file ?? 'Impor gagal. Data Anda tidak berubah.',
                );
            },
            onSuccess: () => {
                setSelectedFile(null);
                setPreviewCounts(null);
                setImportError(null);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    };

    const handleImportSubmit = () => {
        if (!selectedFile || !previewCounts) {
            return;
        }

        if (importMode === 'replace') {
            setConfirmReplaceOpen(true);
            return;
        }

        executeImport();
    };

    return (
        <>
            <Head title="Pengaturan" />
            <main className="mx-auto max-w-[720px] px-4 py-8 text-[var(--text)] lg:px-8">
                <Link
                    href="/konten"
                    className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Kembali ke konten</span>
                </Link>

                <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                    Pengaturan
                </h1>

                <section className="mt-8">
                    <h2 className="text-[16px] leading-6 font-medium">
                        Template checklist
                    </h2>
                    <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                        Template otomatis disalin ke konten baru sesuai formatnya.
                    </p>

                    <Tabs
                        items={formatTabs}
                        value={activeFormat}
                        onChange={setActiveFormat}
                        ariaLabel="Format konten"
                        className="mt-4"
                    />

                    <div className="mt-4 space-y-2">
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={activeTemplates.map((t) => t.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                {activeTemplates.map((template) => (
                                    <SortableTemplateRow
                                        key={template.id}
                                        template={template}
                                        onRename={handleRename}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </SortableContext>
                        </DndContext>

                        {activeTemplates.length === 0 && (
                            <p className="py-4 text-[13px] text-[var(--text-muted)]">
                                Belum ada template untuk format ini.
                            </p>
                        )}
                    </div>

                    <form onSubmit={handleAdd} className="mt-4 flex items-center gap-2">
                        <div className="flex-1">
                            <Input
                                value={newLabel}
                                onChange={(e) => setNewLabel(e.target.value)}
                                placeholder="Tambah langkah template baru"
                                maxLength={160}
                                aria-label="Tambah langkah template baru"
                            />
                        </div>
                        <Button type="submit" variant="secondary" loading={saving}>
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            <span>Tambah</span>
                        </Button>
                    </form>
                </section>

                <section className="mt-10 border-t border-[var(--border)] pt-8">
                    <h2 className="text-[16px] leading-6 font-medium">Data</h2>
                    <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                        {backupStatus?.lastBackupLabel
                            ? `Cadangan atau ekspor terakhir: ${backupStatus.lastBackupLabel}.`
                            : 'Belum ada cadangan data.'}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                        <a
                            href="/data/export/json"
                            className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--text)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                        >
                            <Download className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Unduh JSON</span>
                        </a>
                        <a
                            href="/data/export/csv"
                            className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--text)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                        >
                            <Download className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Unduh CSV</span>
                        </a>
                    </div>

                    <div className="mt-6 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
                        <h3 className="text-[14px] font-medium text-[var(--text)]">
                            Impor dari JSON
                        </h3>
                        <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                            Pilih file ekspor JSON untuk melihat pratinjau jumlah data sebelum diimpor.
                        </p>

                        <div className="mt-3">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".json,application/json"
                                onChange={handleFileSelect}
                                aria-label="Pilih file JSON"
                                className="block w-full text-[13px] text-[var(--text-muted)] file:mr-3 file:h-8 file:rounded-[var(--r-sm)] file:border file:border-[var(--border)] file:bg-[var(--bg)] file:px-3 file:text-[13px] file:font-medium file:text-[var(--text)] hover:file:border-[var(--border-strong)]"
                            />
                        </div>

                        {importError && (
                            <p className="mt-2 text-[12px] text-[var(--danger)]" role="alert">
                                {importError}
                            </p>
                        )}

                        {previewCounts && (
                            <div className="mt-4 space-y-4 border-t border-[var(--border)] pt-4">
                                <div className="grid grid-cols-2 gap-2 text-[13px] sm:grid-cols-5">
                                    <div>
                                        <span className="block text-[12px] text-[var(--text-muted)]">Akun</span>
                                        <span className="tabular-nums font-medium">{previewCounts.accounts}</span>
                                    </div>
                                    <div>
                                        <span className="block text-[12px] text-[var(--text-muted)]">Pilar</span>
                                        <span className="tabular-nums font-medium">{previewCounts.pillars}</span>
                                    </div>
                                    <div>
                                        <span className="block text-[12px] text-[var(--text-muted)]">Konten</span>
                                        <span className="tabular-nums font-medium">{previewCounts.contents}</span>
                                    </div>
                                    <div>
                                        <span className="block text-[12px] text-[var(--text-muted)]">Checklist</span>
                                        <span className="tabular-nums font-medium">{previewCounts.checklist_items}</span>
                                    </div>
                                    <div>
                                        <span className="block text-[12px] text-[var(--text-muted)]">Template</span>
                                        <span className="tabular-nums font-medium">{previewCounts.checklist_templates}</span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-4 text-[13px]">
                                    <label className="flex cursor-pointer items-center gap-2">
                                        <input
                                            type="radio"
                                            name="import-mode"
                                            value="merge"
                                            checked={importMode === 'merge'}
                                            onChange={() => setImportMode('merge')}
                                        />
                                        <span>Gabung (tambah data baru)</span>
                                    </label>
                                    <label className="flex cursor-pointer items-center gap-2">
                                        <input
                                            type="radio"
                                            name="import-mode"
                                            value="replace"
                                            checked={importMode === 'replace'}
                                            onChange={() => setImportMode('replace')}
                                        />
                                        <span className="text-[var(--danger)]">Ganti semua</span>
                                    </label>
                                </div>

                                <Button
                                    variant="primary"
                                    onClick={handleImportSubmit}
                                    loading={importing}
                                >
                                    <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                                    <span>Impor data</span>
                                </Button>
                            </div>
                        )}
                    </div>
                </section>

                <Modal
                    isOpen={confirmReplaceOpen}
                    onClose={() => setConfirmReplaceOpen(false)}
                    title="Ganti seluruh data"
                    footer={
                        <>
                            <Button variant="ghost" onClick={() => setConfirmReplaceOpen(false)}>
                                Batal
                            </Button>
                            <Button variant="danger" onClick={executeImport} loading={importing}>
                                Ganti semua data
                            </Button>
                        </>
                    }
                >
                    <p className="text-[13px] leading-5 text-[var(--text-muted)]">
                        Seluruh akun, pilar, konten, checklist, dan template saat ini akan dihapus lalu diganti dengan isi file impor. Lanjutkan?
                    </p>
                </Modal>

                {toast && (
                    <Toast
                        message={toast.message}
                        variant={toast.variant}
                        onDismiss={() => setToast(null)}
                    />
                )}
            </main>
        </>
    );
}
