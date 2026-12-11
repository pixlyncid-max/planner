import { useForm } from '@inertiajs/react';
import { addDays, format, parseISO } from 'date-fns';
import { AlertTriangle, Check } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';

export interface TemplateOptionItem {
    id: number;
    name: string;
    description: string | null;
    contentType: string | null;
    contentTypeLabel: string | null;
    items: {
        id: number;
        title: string;
        start_offset_days: number;
        end_offset_days: number;
    }[];
}

export interface ContentOptionWithDate {
    id: number;
    title: string;
    publishDate?: string | null;
}

interface PreviewTaskRow {
    title: string;
    start_date: string;
    end_date: string;
}

interface ApplyTemplateModalProps {
    isOpen: boolean;
    onClose: () => void;
    templates: TemplateOptionItem[];
    contents: ContentOptionWithDate[];
    initialContentId?: number | null;
}

export function ApplyTemplateModal({
    isOpen,
    onClose,
    templates,
    contents,
    initialContentId = null,
}: ApplyTemplateModalProps) {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [templateId, setTemplateId] = useState<number | null>(null);
    const [contentId, setContentId] = useState<string>(initialContentId ? String(initialContentId) : '');
    const [manualRefDate, setManualRefDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
    const [previewItems, setPreviewItems] = useState<PreviewTaskRow[]>([]);

    const form = useForm<{
        template_id: number;
        content_id: number | null;
        reference_date: string;
        items: PreviewTaskRow[];
    }>({
        template_id: 0,
        content_id: null,
        reference_date: '',
        items: [],
    });

    useEffect(() => {
        if (!isOpen) return;
        setStep(1);
        setTemplateId(templates[0]?.id ?? null);
        setContentId(initialContentId ? String(initialContentId) : '');
        const preselected = initialContentId
            ? contents.find((c) => c.id === initialContentId)
            : null;
        setManualRefDate(preselected?.publishDate || format(new Date(), 'yyyy-MM-dd'));
        form.clearErrors();
    }, [isOpen, initialContentId]);

    const selectedTemplate = useMemo(
        () => templates.find((t) => t.id === templateId) ?? null,
        [templates, templateId],
    );

    const selectedContent = useMemo(
        () => (contentId ? contents.find((c) => c.id === Number(contentId)) ?? null : null),
        [contents, contentId],
    );

    const effectiveRefDate = selectedContent?.publishDate || manualRefDate;
    const todayStr = format(new Date(), 'yyyy-MM-dd');

    const goToStep3 = () => {
        if (!selectedTemplate || !effectiveRefDate) return;
        const base = parseISO(effectiveRefDate);
        const generated = selectedTemplate.items.map((item) => ({
            title: item.title,
            start_date: format(addDays(base, item.start_offset_days), 'yyyy-MM-dd'),
            end_date: format(addDays(base, item.end_offset_days), 'yyyy-MM-dd'),
        }));
        setPreviewItems(generated);
        setStep(3);
    };

    const handleSubmit = () => {
        if (!selectedTemplate) return;
        form.transform(() => ({
            template_id: selectedTemplate.id,
            content_id: selectedContent ? selectedContent.id : null,
            reference_date: effectiveRefDate,
            items: previewItems,
        }));
        form.post('/tasks/from-template', {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Dari template — Langkah ${step} dari 3`}
        >
            {step === 1 && (
                <div className="space-y-3">
                    <p className="text-[13px] text-[var(--text-muted)]">
                        Pilih template checklist yang ingin diterapkan:
                    </p>
                    <div className="max-h-64 space-y-2 overflow-y-auto">
                        {templates.map((tpl) => {
                            const selected = tpl.id === templateId;
                            return (
                                <button
                                    key={tpl.id}
                                    type="button"
                                    onClick={() => setTemplateId(tpl.id)}
                                    className={`flex w-full items-center justify-between gap-2 rounded-[var(--r-md)] border px-3.5 py-2.5 text-left ${
                                        selected
                                            ? 'is-selected bg-[var(--surface-active)] text-[var(--text)]'
                                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-hover)]'
                                    }`}
                                >
                                    <div>
                                        <p className="text-[13px] font-semibold">{tpl.name}</p>
                                        <p className="text-[12px] text-[var(--text-muted)]">
                                            {tpl.items.length} langkah
                                        </p>
                                    </div>
                                    {selected && <Check className="h-4 w-4 text-[var(--accent)]" />}
                                </button>
                            );
                        })}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="ghost" onClick={onClose}>
                            Batal
                        </Button>
                        <Button
                            variant="primary"
                            disabled={!selectedTemplate}
                            onClick={() => setStep(2)}
                        >
                            Lanjut
                        </Button>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-4">
                    <Select
                        id="tpl-content"
                        label="Hubungkan ke konten (opsional)"
                        value={contentId}
                        onChange={(e) => {
                            const nextId = e.target.value;
                            setContentId(nextId);
                            const found = contents.find((c) => c.id === Number(nextId));
                            if (found?.publishDate) {
                                setManualRefDate(found.publishDate);
                            }
                        }}
                        options={[
                            { value: '', label: 'Tanpa konten (isi tanggal acuan manual)' },
                            ...contents.map((c) => ({
                                value: String(c.id),
                                label: c.publishDate ? `${c.title} (${c.publishDate})` : `${c.title} (tanpa tanggal)`,
                            })),
                        ]}
                    />

                    <Input
                        id="tpl-ref-date"
                        type="date"
                        label="Tanggal acuan (tanggal tayang)"
                        value={effectiveRefDate}
                        onChange={(e) => setManualRefDate(e.target.value)}
                        error={form.errors.reference_date}
                    />
                    {selectedContent && !selectedContent.publishDate && (
                        <p className="text-[12px] text-[var(--warning)]">
                            Konten ini belum memiliki tanggal tayang. Tanggal acuan wajib diisi manual.
                        </p>
                    )}

                    <div className="flex justify-between gap-2 pt-2">
                        <Button variant="ghost" onClick={() => setStep(1)}>
                            Kembali
                        </Button>
                        <Button
                            variant="primary"
                            disabled={!effectiveRefDate}
                            onClick={goToStep3}
                        >
                            Pratinjau tugas
                        </Button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-3">
                    <p className="text-[12px] text-[var(--text-muted)]">
                        Sesuaikan tanggal bila perlu sebelum membuat tugas:
                    </p>
                    <div className="max-h-64 space-y-2.5 overflow-y-auto">
                        {previewItems.map((item, idx) => {
                            const isPast = item.end_date < todayStr;
                            return (
                                <div
                                    key={idx}
                                    className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-2.5 space-y-2"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[13px] font-medium text-[var(--text)]">
                                            {item.title}
                                        </span>
                                        {isPast && (
                                            <span className="inline-flex items-center gap-1 rounded-[var(--r-xs)] bg-[color-mix(in_srgb,var(--warning)_18%,transparent)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--warning)]">
                                                <AlertTriangle className="h-3 w-3" />
                                                Lewat
                                            </span>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input
                                            type="date"
                                            value={item.start_date}
                                            onChange={(e) =>
                                                setPreviewItems((prev) =>
                                                    prev.map((row, rIdx) =>
                                                        rIdx === idx ? { ...row, start_date: e.target.value } : row,
                                                    ),
                                                )
                                            }
                                        />
                                        <Input
                                            type="date"
                                            value={item.end_date}
                                            onChange={(e) =>
                                                setPreviewItems((prev) =>
                                                    prev.map((row, rIdx) =>
                                                        rIdx === idx ? { ...row, end_date: e.target.value } : row,
                                                    ),
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex justify-between gap-2 pt-2">
                        <Button variant="ghost" onClick={() => setStep(2)}>
                            Kembali
                        </Button>
                        <Button
                            variant="primary"
                            loading={form.processing}
                            onClick={handleSubmit}
                        >
                            Buat tugas
                        </Button>
                    </div>
                </div>
            )}
        </Modal>
    );
}
