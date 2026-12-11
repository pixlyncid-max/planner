import { Head, router, usePage } from '@inertiajs/react';
import { Archive, Copy, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { GlassCard } from '@/Components/ui/GlassCard';
import { Modal } from '@/Components/ui/Modal';
import { TemplateEditorSlideOver } from '@/features/checklist-templates/components/TemplateEditorSlideOver';
import type { ChecklistTemplateData } from '@/features/checklist-templates/components/TemplateEditorSlideOver';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import type { PageProps } from '@/types';

interface ChecklistTemplateListItem extends ChecklistTemplateData {
    contentTypeLabel: string | null;
    itemsCount: number;
}

interface TemplatesPageProps {
    templates: ChecklistTemplateListItem[];
    contentTypes: { value: string; label: string }[];
}

export default function Index({ templates, contentTypes }: TemplatesPageProps) {
    const { subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);

    const [editorOpen, setEditorOpen] = useState(false);
    const [editing, setEditing] = useState<ChecklistTemplateListItem | null>(null);
    const [archiving, setArchiving] = useState<ChecklistTemplateListItem | null>(null);

    const handleDuplicate = (template: ChecklistTemplateListItem) => {
        router.post(`/template-checklist/${template.id}/duplicate`, {}, { preserveScroll: true });
    };

    const confirmArchive = () => {
        if (!archiving) return;
        router.post(
            `/template-checklist/${archiving.id}/archive`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setArchiving(null),
            },
        );
    };

    return (
        <CustomerAppLayout
            title="Template checklist"
            showAccountFilter={false}
            headerActions={
                <Button
                    variant="primary"
                    disabled={isReadOnly}
                    onClick={() => {
                        setEditing(null);
                        setEditorOpen(true);
                    }}
                >
                    <Plus className="h-4 w-4" strokeWidth={1.75} />
                    <span>Template baru</span>
                </Button>
            }
        >
            <Head title="Template checklist" />

            {templates.length === 0 ? (
                <GlassCard>
                    <EmptyState
                        pose="mascot-sleepy"
                        message="Belum ada template checklist. Buat template untuk mempercepat pembuatan tugas."
                        actionLabel={isReadOnly ? undefined : 'Template baru'}
                        onAction={() => {
                            setEditing(null);
                            setEditorOpen(true);
                        }}
                    />
                </GlassCard>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {templates.map((template) => (
                        <GlassCard key={template.id} className="flex flex-col justify-between gap-3">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-[15px] font-semibold text-[var(--text)]">
                                            {template.name}
                                        </h2>
                                        {template.contentTypeLabel && (
                                            <Chip color="var(--accent)">{template.contentTypeLabel}</Chip>
                                        )}
                                    </div>
                                    {template.description && (
                                        <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                                            {template.description}
                                        </p>
                                    )}
                                    <p className="mt-1.5 tabular-nums text-[12px] text-[var(--text-faint)]">
                                        {template.itemsCount} langkah
                                    </p>
                                </div>

                                {!isReadOnly && (
                                    <div className="flex items-center gap-1">
                                        <Button
                                            variant="ghost"
                                            onClick={() => {
                                                setEditing(template);
                                                setEditorOpen(true);
                                            }}
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button variant="ghost" onClick={() => handleDuplicate(template)}>
                                            <Copy className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button variant="danger" onClick={() => setArchiving(template)}>
                                            <Archive className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </GlassCard>
                    ))}
                </div>
            )}

            <TemplateEditorSlideOver
                isOpen={editorOpen}
                onClose={() => {
                    setEditorOpen(false);
                    setEditing(null);
                }}
                template={editing}
                contentTypes={contentTypes}
            />

            <Modal
                isOpen={Boolean(archiving)}
                onClose={() => setArchiving(null)}
                title="Arsipkan template?"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setArchiving(null)}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={confirmArchive}>
                            Arsipkan
                        </Button>
                    </>
                }
            >
                <p className="text-[14px] text-[var(--text-muted)]">
                    Template <strong className="text-[var(--text)]">{archiving?.name}</strong> akan diarsipkan.
                    Tugas yang sudah dibuat sebelumnya tidak berubah.
                </p>
            </Modal>
        </CustomerAppLayout>
    );
}
