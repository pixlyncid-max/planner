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
import { Download, GripVertical, Plus, Smartphone, Trash2, Upload } from 'lucide-react';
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
import { AccountsTab } from '@/features/accounts/components/AccountsTab';
import type {
    AdminContact,
    PlanInfo,
    SettingsAccountItem,
} from '@/features/accounts/components/AccountsTab';
import { PillarsTab } from '@/features/pillars/components/PillarsTab';
import type { SettingsPillarItem } from '@/features/pillars/components/PillarsTab';
import { AppearanceTab } from '@/features/settings/components/AppearanceTab';
import { PlanTab } from '@/features/settings/components/PlanTab';
import { ProfileTab } from '@/features/settings/components/ProfileTab';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import type { PageProps } from '@/types';
import type { ChecklistTemplateItem, ContentFormatValue, PlatformValue } from '@/types/domain';

type SettingsSection =
    | 'profil'
    | 'tampilan'
    | 'akun'
    | 'pilar'
    | 'paket'
    | 'data'
    | 'template';

interface SettingsIndexProps {
    accountsList: SettingsAccountItem[];
    pillarsList: SettingsPillarItem[];
    templates: ChecklistTemplateItem[];
    formats: Array<{ id: ContentFormatValue; label: string }>;
    platforms: Array<{ id: PlatformValue; label: string }>;
    palette: string[];
    planInfo: PlanInfo;
    adminContact: AdminContact;
    isOwner: boolean;
}

interface ImportPreviewCounts {
    accounts: number;
    pillars: number;
    contents: number;
    checklist_items: number;
    checklist_templates: number;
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
                    className="h-7 flex-1 rounded-[var(--r-xs)] border border-[var(--border-strong)] bg-[var(--bg)] px-2 text-[13px] text-[var(--text)]"
                />
            ) : (
                <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="flex-1 text-left text-[13px] text-[var(--text)] hover:text-[var(--accent)]"
                >
                    {template.label}
                </button>
            )}

            <IconButton
                aria-label={`Hapus template ${template.label}`}
                onClick={() => onDelete(template)}
                className="h-7 w-7 text-[var(--text-faint)] hover:text-[var(--danger)]"
            >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </IconButton>
        </div>
    );
}

export default function Index({
    accountsList,
    pillarsList,
    templates,
    formats,
    platforms,
    palette,
    planInfo,
    adminContact,
    isOwner,
}: SettingsIndexProps) {
    const { url } = usePage<PageProps>();
    const { flash, backupStatus, subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);
    const { canInstall, promptInstall } = usePwaInstall();

    const resolveInitialSection = (): SettingsSection => {
        if (typeof window === 'undefined') {
            return 'profil';
        }
        const param = new URLSearchParams(window.location.search).get('bagian');
        if (
            param === 'profil' ||
            param === 'tampilan' ||
            param === 'akun' ||
            param === 'pilar' ||
            param === 'paket' ||
            param === 'data' ||
            param === 'template'
        ) {
            return param;
        }
        return 'profil';
    };

    const [activeSection, setActiveSection] = useState<SettingsSection>(resolveInitialSection);

    useEffect(() => {
        setActiveSection(resolveInitialSection());
    }, [url]);
    const [activeFormat, setActiveFormat] = useState<ContentFormatValue>(
        formats[0]?.id ?? 'reels',
    );
    const [localTemplates, setLocalTemplates] = useState<ChecklistTemplateItem[]>(templates);
    const [newLabel, setNewLabel] = useState('');
    const [saving, setSaving] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewCounts, setPreviewCounts] = useState<ImportPreviewCounts | null>(null);
    const [importError, setImportError] = useState<string | null>(null);
    const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
    const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);
    const [importing, setImporting] = useState(false);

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

    const sectionTabs: TabItem<SettingsSection>[] = useMemo(() => {
        const items: TabItem<SettingsSection>[] = [
            { id: 'profil', label: 'Profil' },
            { id: 'tampilan', label: 'Tampilan' },
        ];

        if (isOwner) {
            items.push({ id: 'paket', label: 'Paket' });
            items.push({ id: 'data', label: 'Data' });
        }

        return items;
    }, [isOwner]);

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

    const handleAddTemplate = (event: FormEvent<HTMLFormElement>) => {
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

    const handleDeleteTemplate = (template: ChecklistTemplateItem) => {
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
                setImportError(
                    errors?.file?.[0] ?? 'File tidak bisa diimpor. Data Anda tidak berubah.',
                );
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
                    errors.file ?? 'Gagal mengimpor file. Data Anda tidak berubah.',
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

    const isSidebarSection =
        activeSection === 'akun' ||
        activeSection === 'pilar' ||
        activeSection === 'template';

    const pageTitle =
        activeSection === 'akun'
            ? 'Akun media sosial'
            : activeSection === 'pilar'
              ? 'Pilar konten'
              : activeSection === 'template'
                ? 'Template checklist'
                : 'Pengaturan';

    return (
        <>
            <Head title={pageTitle} />
            <CustomerAppLayout title={pageTitle} showAccountFilter={false}>
                <div className="max-w-[720px] space-y-6">
                    {!isSidebarSection && (
                        <div className="overflow-x-auto border-b border-[var(--border)]">
                            <Tabs
                                items={sectionTabs}
                                value={activeSection}
                                onChange={setActiveSection}
                                ariaLabel="Bagian pengaturan"
                            />
                        </div>
                    )}

                    {activeSection === 'profil' && <ProfileTab isReadOnly={isReadOnly} />}

                    {activeSection === 'tampilan' && <AppearanceTab />}

                    {activeSection === 'akun' && (
                        <AccountsTab
                            accounts={accountsList}
                            platforms={platforms}
                            palette={palette}
                            planInfo={planInfo}
                            adminContact={adminContact}
                            isReadOnly={isReadOnly}
                        />
                    )}

                    {activeSection === 'pilar' && (
                        <PillarsTab
                            pillars={pillarsList}
                            palette={palette}
                            isReadOnly={isReadOnly}
                        />
                    )}

                    {activeSection === 'paket' && isOwner && (
                        <PlanTab planInfo={planInfo} adminContact={adminContact} />
                    )}

                    {activeSection === 'data' && isOwner && (
                        <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-5">
                            <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                                Data & cadangan
                            </h2>
                            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                                {backupStatus?.lastBackupLabel
                                    ? `Cadangan terakhir: ${backupStatus.lastBackupLabel}`
                                    : 'Belum ada cadangan. Unduh file JSON secara berkala untuk mengamankan data Anda.'}
                            </p>

                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] p-3.5">
                                    <a
                                        href="/data/export/json"
                                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface-hover)] px-3.5 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--border-strong)]"
                                    >
                                        <Download className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        <span>Unduh JSON</span>
                                    </a>
                                    <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                                        Salinan lengkap seluruh akun, pilar, template checklist, konten, tugas, dan report dalam satu file arsip.
                                    </p>
                                </div>
                                <div className="rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] p-3.5">
                                    <a
                                        href="/data/export/csv"
                                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface-hover)] px-3.5 py-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--border-strong)]"
                                    >
                                        <Download className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        <span>Unduh CSV</span>
                                    </a>
                                    <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                                        Daftar konten dalam format spreadsheet yang langsung terbuka rapi di Excel.
                                    </p>
                                </div>
                            </div>

                            {!isReadOnly && (
                                <div className="mt-5 border-t border-[var(--border)] pt-5">
                                    <h3 className="text-[14px] font-medium text-[var(--text)]">
                                        Impor dari file JSON
                                    </h3>
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept=".json,application/json"
                                            onChange={handleFileSelect}
                                            className="sr-only"
                                        />
                                        <Button
                                            variant="secondary"
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            <Upload className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                            <span>
                                                {selectedFile ? selectedFile.name : 'Pilih file JSON'}
                                            </span>
                                        </Button>
                                    </div>

                                    {importError && (
                                        <p className="mt-2 text-[12px] text-[var(--danger)]" role="alert">
                                            {importError}
                                        </p>
                                    )}

                                    {previewCounts && (
                                        <div className="mt-3 space-y-3 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] p-3">
                                            <p className="text-[13px] font-medium text-[var(--text)]">
                                                Pratinjau isi file:
                                            </p>
                                            <ul className="grid grid-cols-2 gap-1 text-[12px] text-[var(--text-muted)] tabular-nums sm:grid-cols-3">
                                                <li>{previewCounts.accounts} akun</li>
                                                <li>{previewCounts.pillars} pilar</li>
                                                <li>{previewCounts.contents} konten</li>
                                                <li>{previewCounts.checklist_items} item checklist</li>
                                                <li>{previewCounts.checklist_templates} template</li>
                                            </ul>

                                            <div className="flex flex-wrap gap-4 pt-1 text-[13px]">
                                                <label className="flex items-center gap-1.5">
                                                    <input
                                                        type="radio"
                                                        name="import_mode"
                                                        checked={importMode === 'merge'}
                                                        onChange={() => setImportMode('merge')}
                                                    />
                                                    <span>Gabung</span>
                                                </label>
                                                <label className="flex items-center gap-1.5 text-[var(--danger)]">
                                                    <input
                                                        type="radio"
                                                        name="import_mode"
                                                        checked={importMode === 'replace'}
                                                        onChange={() => setImportMode('replace')}
                                                    />
                                                    <span>Ganti semua</span>
                                                </label>
                                            </div>

                                            <Button
                                                variant={importMode === 'replace' ? 'danger' : 'primary'}
                                                loading={importing}
                                                onClick={() => {
                                                    if (importMode === 'replace') {
                                                        setConfirmReplaceOpen(true);
                                                    } else {
                                                        executeImport();
                                                    }
                                                }}
                                            >
                                                Jalankan impor
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </section>
                    )}

                    {activeSection === 'template' && (
                        <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-5">
                            <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                                Template checklist per format
                            </h2>
                            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                                Langkah di bawah disalin otomatis saat konten baru dibuat.
                            </p>

                            <div className="mt-4 border-b border-[var(--border)]">
                                <Tabs
                                    items={formatTabs}
                                    value={activeFormat}
                                    onChange={setActiveFormat}
                                    ariaLabel="Pilih format konten"
                                />
                            </div>

                            <div className="mt-4 space-y-1.5">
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
                                                onDelete={handleDeleteTemplate}
                                            />
                                        ))}
                                    </SortableContext>
                                </DndContext>

                                {activeTemplates.length === 0 && (
                                    <p className="py-3 text-[13px] text-[var(--text-muted)]">
                                        Belum ada template untuk format ini.
                                    </p>
                                )}
                            </div>

                            <form onSubmit={handleAddTemplate} className="mt-4 flex gap-2">
                                <Input
                                    value={newLabel}
                                    onChange={(e) => setNewLabel(e.target.value)}
                                    placeholder="Tambah langkah template baru"
                                    aria-label="Langkah template baru"
                                />
                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={saving}
                                    disabled={newLabel.trim() === ''}
                                >
                                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                    <span>Tambah</span>
                                </Button>
                            </form>
                        </section>
                    )}

                    {canInstall && (
                        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--r-md)] border border-[var(--accent)]/40 bg-[var(--surface)] p-4">
                            <div>
                                <h2 className="text-[14px] font-semibold text-[var(--text)]">
                                    Pasang sebagai aplikasi
                                </h2>
                                <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                                    Buka Content Planner langsung dari layar utama tanpa bilah browser.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="primary"
                                onClick={() => void promptInstall()}
                                className="min-h-[44px]"
                            >
                                <Smartphone className="h-4 w-4" strokeWidth={1.6} />
                                <span>Pasang aplikasi</span>
                            </Button>
                        </section>
                    )}

                    <section className="space-y-2 border-t border-[var(--border)] pt-5 md:hidden">
                        <h2 className="text-[14px] font-semibold text-[var(--text)]">Lainnya</h2>
                        <div className="grid grid-cols-2 gap-2">
                            <Link
                                href="/report"
                                className="glass flex min-h-[44px] items-center rounded-[var(--r-md)] px-3 py-2.5 text-[14px] font-medium text-[var(--text)]"
                            >
                                Report
                            </Link>
                            <Link
                                href="/akun"
                                className="glass flex min-h-[44px] items-center rounded-[var(--r-md)] px-3 py-2.5 text-[14px] font-medium text-[var(--text)]"
                            >
                                Akun media sosial
                            </Link>
                            <Link
                                href="/pilar-konten"
                                className="glass flex min-h-[44px] items-center rounded-[var(--r-md)] px-3 py-2.5 text-[14px] font-medium text-[var(--text)]"
                            >
                                Pilar konten
                            </Link>
                            <Link
                                href="/template"
                                className="glass flex min-h-[44px] items-center rounded-[var(--r-md)] px-3 py-2.5 text-[14px] font-medium text-[var(--text)]"
                            >
                                Template checklist
                            </Link>
                            {isOwner && subscription?.canManageTeam && (
                                <Link
                                    href="/tim"
                                    className="glass flex min-h-[44px] items-center rounded-[var(--r-md)] px-3 py-2.5 text-[14px] font-medium text-[var(--text)]"
                                >
                                    Tim
                                </Link>
                            )}
                        </div>
                    </section>
                </div>

                <Modal
                    isOpen={confirmReplaceOpen}
                    onClose={() => setConfirmReplaceOpen(false)}
                    title="Ganti seluruh data?"
                    footer={
                        <>
                            <Button
                                variant="ghost"
                                onClick={() => setConfirmReplaceOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                variant="danger"
                                loading={importing}
                                onClick={executeImport}
                            >
                                Ya, ganti semua data
                            </Button>
                        </>
                    }
                >
                    <p className="text-[13px] text-[var(--text-muted)]">
                        Seluruh akun, pilar, konten, dan checklist yang ada saat ini akan dihapus dan diganti dengan isi file JSON. Tindakan ini tidak bisa dibatalkan.
                    </p>
                </Modal>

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
