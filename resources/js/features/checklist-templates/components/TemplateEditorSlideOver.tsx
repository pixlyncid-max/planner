import { DndContext, closestCenter } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useForm } from '@inertiajs/react';
import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Select } from '@/Components/ui/Select';
import { SlideOver } from '@/Components/ui/SlideOver';

export interface TemplateStepInput {
    uid: string;
    title: string;
    start_offset_days: number;
    end_offset_days: number;
}

export interface ChecklistTemplateData {
    id: number;
    name: string;
    description: string | null;
    contentType: string | null;
    items: {
        id: number;
        title: string;
        start_offset_days: number;
        end_offset_days: number;
    }[];
}

interface SortableStepRowProps {
    step: TemplateStepInput;
    index: number;
    errorStart?: string;
    errorEnd?: string;
    errorTitle?: string;
    onChange: (index: number, patch: Partial<TemplateStepInput>) => void;
    onRemove: (index: number) => void;
    canRemove: boolean;
}

function SortableStepRow({
    step,
    index,
    errorStart,
    errorEnd,
    errorTitle,
    onChange,
    onRemove,
    canRemove,
}: SortableStepRowProps) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
        id: step.uid,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2.5"
        >
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label="Geser urutan langkah"
                    className="cursor-grab text-[var(--text-faint)] hover:text-[var(--text)]"
                    {...attributes}
                    {...listeners}
                >
                    <GripVertical className="h-4 w-4" />
                </button>
                <div className="flex-1">
                    <Input
                        placeholder={`Langkah ${index + 1}`}
                        value={step.title}
                        onChange={(e) => onChange(index, { title: e.target.value })}
                        error={errorTitle}
                    />
                </div>
                {canRemove && (
                    <Button variant="danger" onClick={() => onRemove(index)}>
                        <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                )}
            </div>
            <div className="grid grid-cols-2 gap-2.5 pl-6">
                <Input
                    type="number"
                    label="Mulai (H-)"
                    value={String(step.start_offset_days)}
                    onChange={(e) =>
                        onChange(index, { start_offset_days: Number(e.target.value) })
                    }
                    error={errorStart}
                />
                <Input
                    type="number"
                    label="Selesai (H-)"
                    value={String(step.end_offset_days)}
                    onChange={(e) =>
                        onChange(index, { end_offset_days: Number(e.target.value) })
                    }
                    error={errorEnd}
                />
            </div>
        </div>
    );
}

interface TemplateEditorSlideOverProps {
    isOpen: boolean;
    onClose: () => void;
    template: ChecklistTemplateData | null;
    contentTypes: { value: string; label: string }[];
}

export function TemplateEditorSlideOver({
    isOpen,
    onClose,
    template,
    contentTypes,
}: TemplateEditorSlideOverProps) {
    const form = useForm<{
        name: string;
        description: string;
        content_type: string;
        items: TemplateStepInput[];
    }>({
        name: '',
        description: '',
        content_type: '',
        items: [{ uid: 'step-0', title: '', start_offset_days: -3, end_offset_days: -1 }],
    });

    useEffect(() => {
        if (!isOpen) return;
        if (template) {
            form.setData({
                name: template.name,
                description: template.description ?? '',
                content_type: template.contentType ?? '',
                items: template.items.map((item, idx) => ({
                    uid: `step-${item.id}-${idx}`,
                    title: item.title,
                    start_offset_days: item.start_offset_days,
                    end_offset_days: item.end_offset_days,
                })),
            });
        } else {
            form.setData({
                name: '',
                description: '',
                content_type: '',
                items: [
                    { uid: `step-${Date.now()}`, title: '', start_offset_days: -3, end_offset_days: -1 },
                ],
            });
        }
        form.clearErrors();
    }, [isOpen, template]);

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        const oldIndex = form.data.items.findIndex((i) => i.uid === active.id);
        const newIndex = form.data.items.findIndex((i) => i.uid === over.id);
        if (oldIndex !== -1 && newIndex !== -1) {
            form.setData('items', arrayMove(form.data.items, oldIndex, newIndex));
        }
    };

    const updateStep = (index: number, patch: Partial<TemplateStepInput>) => {
        const next = form.data.items.map((item, idx) =>
            idx === index ? { ...item, ...patch } : item,
        );
        form.setData('items', next);
    };

    const removeStep = (index: number) => {
        form.setData(
            'items',
            form.data.items.filter((_, idx) => idx !== index),
        );
    };

    const addStep = () => {
        form.setData('items', [
            ...form.data.items,
            {
                uid: `step-${Date.now()}-${form.data.items.length}`,
                title: '',
                start_offset_days: -1,
                end_offset_days: 0,
            },
        ]);
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (template) {
            form.put(`/template-checklist/${template.id}`, {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        } else {
            form.post('/template-checklist', {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        }
    };

    const errors = form.errors as Record<string, string | undefined>;

    return (
        <SlideOver
            isOpen={isOpen}
            onClose={onClose}
            title={template ? 'Ubah template checklist' : 'Template checklist baru'}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    id="tpl-name"
                    label="Nama template"
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    error={form.errors.name}
                />
                <Input
                    id="tpl-desc"
                    label="Deskripsi (opsional)"
                    value={form.data.description}
                    onChange={(e) => form.setData('description', e.target.value)}
                    error={form.errors.description}
                />
                <Select
                    id="tpl-type"
                    label="Saran tipe konten (opsional)"
                    value={form.data.content_type}
                    onChange={(e) => form.setData('content_type', e.target.value)}
                    options={[
                        { value: '', label: 'Semua tipe' },
                        ...contentTypes,
                    ]}
                />

                <div className="space-y-2.5 pt-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[13px] font-semibold text-[var(--text)]">Langkah</p>
                            <p className="text-[12px] text-[var(--text-muted)]">
                                H-6 artinya 6 hari sebelum tanggal tayang.
                            </p>
                        </div>
                        <Button variant="secondary" onClick={addStep}>
                            <Plus className="h-3.5 w-3.5" />
                            <span>Tambah langkah</span>
                        </Button>
                    </div>

                    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        <SortableContext
                            items={form.data.items.map((i) => i.uid)}
                            strategy={verticalListSortingStrategy}
                        >
                            <div className="space-y-2.5">
                                {form.data.items.map((step, index) => (
                                    <SortableStepRow
                                        key={step.uid}
                                        step={step}
                                        index={index}
                                        errorTitle={errors[`items.${index}.title`]}
                                        errorStart={errors[`items.${index}.start_offset_days`]}
                                        errorEnd={errors[`items.${index}.end_offset_days`]}
                                        onChange={updateStep}
                                        onRemove={removeStep}
                                        canRemove={form.data.items.length > 1}
                                    />
                                ))}
                            </div>
                        </SortableContext>
                    </DndContext>
                </div>

                <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-4">
                    <Button variant="ghost" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="submit" variant="primary" loading={form.processing}>
                        Simpan template
                    </Button>
                </div>
            </form>
        </SlideOver>
    );
}
