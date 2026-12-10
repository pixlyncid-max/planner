import { router, useForm } from '@inertiajs/react';
import { Archive, Check, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { PillarChip } from '@/Components/domain/PillarChip';
import { Button } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';

export interface SettingsPillarItem {
    id: number;
    name: string;
    color: string;
    contentCount: number;
}

interface PillarsTabProps {
    pillars: SettingsPillarItem[];
    palette: string[];
    isReadOnly: boolean;
}

export function PillarsTab({ pillars, palette, isReadOnly }: PillarsTabProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<SettingsPillarItem | null>(null);
    const [archiving, setArchiving] = useState<SettingsPillarItem | null>(null);

    const form = useForm({
        name: '',
        color: palette[0] ?? '#e8883a',
    });

    const openCreate = () => {
        setEditing(null);
        form.setData({
            name: '',
            color: palette[0] ?? '#e8883a',
        });
        form.clearErrors();
        setModalOpen(true);
    };

    const openEdit = (pillar: SettingsPillarItem) => {
        setEditing(pillar);
        form.setData({
            name: pillar.name,
            color: pillar.color,
        });
        form.clearErrors();
        setModalOpen(true);
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (editing) {
            form.put(`/pillars/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
            return;
        }

        form.post('/pillars', {
            preserveScroll: true,
            onSuccess: () => setModalOpen(false),
        });
    };

    const confirmArchive = () => {
        if (!archiving) {
            return;
        }
        router.post(
            `/pillars/${archiving.id}/archive`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setArchiving(null),
            },
        );
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                        Pilar konten
                    </h2>
                    <p className="text-[13px] text-[var(--text-muted)]">
                        Kelompokkan topik konten seperti Promosi, Edukasi, atau Portofolio.
                    </p>
                </div>

                <Button variant="primary" disabled={isReadOnly} onClick={openCreate}>
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Tambah pilar</span>
                </Button>
            </div>

            {pillars.length === 0 ? (
                <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    <EmptyState
                        message="Belum ada pilar konten. Tambahkan pilar untuk mengelompokkan topik."
                        actionLabel={isReadOnly ? undefined : 'Tambah pilar'}
                        onAction={isReadOnly ? undefined : openCreate}
                    />
                </div>
            ) : (
                <div className="divide-y divide-[var(--border)] rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    {pillars.map((pillar) => (
                        <div
                            key={pillar.id}
                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                        >
                            <div className="flex items-center gap-3">
                                <PillarChip name={pillar.name} color={pillar.color} />
                                <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                                    {pillar.contentCount} konten
                                </span>
                            </div>

                            {!isReadOnly && (
                                <div className="flex items-center gap-1.5">
                                    <Button variant="ghost" onClick={() => openEdit(pillar)}>
                                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                        <span>Ubah</span>
                                    </Button>
                                    <Button variant="danger" onClick={() => setArchiving(pillar)}>
                                        <Archive className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                        <span>Arsipkan</span>
                                    </Button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Ubah pilar' : 'Tambah pilar'}
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="settings-pillar-form"
                            variant="primary"
                            loading={form.processing}
                        >
                            Simpan pilar
                        </Button>
                    </>
                }
            >
                <form id="settings-pillar-form" onSubmit={submit} className="space-y-4">
                    <Input
                        label="Nama pilar"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        error={form.errors.name}
                        placeholder="Contoh: Edukasi"
                    />

                    <div>
                        <span className="mb-1.5 block text-[13px] leading-5 font-medium text-[var(--text)]">
                            Warna
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {palette.map((color) => {
                                const selected = form.data.color === color;
                                return (
                                    <button
                                        key={color}
                                        type="button"
                                        aria-label={`Pilih warna ${color}`}
                                        aria-pressed={selected}
                                        onClick={() => form.setData('color', color)}
                                        className={`flex h-7 w-7 items-center justify-center rounded-full border-2 ${
                                            selected ? 'border-[var(--text)]' : 'border-transparent'
                                        }`}
                                        style={{ backgroundColor: color }}
                                    >
                                        {selected && (
                                            <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" strokeWidth={2.5} />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        {form.errors.color && (
                            <p className="mt-1 text-[12px] text-[var(--danger)]">{form.errors.color}</p>
                        )}
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={archiving !== null}
                onClose={() => setArchiving(null)}
                title="Arsipkan pilar?"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setArchiving(null)}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={confirmArchive}>
                            Arsipkan pilar
                        </Button>
                    </>
                }
            >
                <p className="text-[13px] text-[var(--text-muted)]">
                    Pilar "{archiving?.name}" tidak lagi tampil di pilihan baru, tetapi konten yang sudah memakainya tetap utuh.
                </p>
            </Modal>
        </div>
    );
}
