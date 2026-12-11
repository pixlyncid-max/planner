import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Archive, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/EmptyState';
import { GlassCard } from '@/Components/ui/GlassCard';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import type { PageProps } from '@/types';

interface PillarItem {
    id: number;
    name: string;
    color: string;
    contentCount: number;
}

interface ManagePillarsProps {
    pillars: PillarItem[];
    palette: string[];
}

export default function Manage({ pillars, palette }: ManagePillarsProps) {
    const { subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<PillarItem | null>(null);
    const [archiving, setArchiving] = useState<PillarItem | null>(null);

    const form = useForm({
        name: '',
        color: palette[0] ?? '#e8883a',
    });

    const openCreate = () => {
        setEditing(null);
        form.setData({ name: '', color: palette[0] ?? '#e8883a' });
        form.clearErrors();
        setModalOpen(true);
    };

    const openEdit = (pillar: PillarItem) => {
        setEditing(pillar);
        form.setData({ name: pillar.name, color: pillar.color });
        form.clearErrors();
        setModalOpen(true);
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (editing) {
            form.put(`/pillars/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/pillars', {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const confirmArchive = () => {
        if (!archiving) return;
        router.post(
            `/pillars/${archiving.id}/archive`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setArchiving(null),
            },
        );
    };

    return (
        <CustomerAppLayout
            title="Pilar konten"
            showAccountFilter={false}
            headerActions={
                <Button variant="primary" disabled={isReadOnly} onClick={openCreate}>
                    <Plus className="h-4 w-4" strokeWidth={1.75} />
                    <span>Tambah pilar</span>
                </Button>
            }
        >
            <Head title="Pilar konten" />

            {pillars.length === 0 ? (
                <GlassCard>
                    <EmptyState
                        pose="mascot-sleepy"
                        message="Belum ada pilar konten. Tambahkan pilar untuk mengelompokkan topik."
                        actionLabel={isReadOnly ? undefined : 'Tambah pilar'}
                        onAction={openCreate}
                    />
                </GlassCard>
            ) : (
                <GlassCard className="p-0 overflow-hidden">
                    <ul className="divide-y divide-[var(--border)]">
                        {pillars.map((pillar) => (
                            <li
                                key={pillar.id}
                                className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[var(--surface-hover)]"
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className="h-3 w-3 shrink-0 rounded-full"
                                        style={{ backgroundColor: pillar.color }}
                                        aria-hidden="true"
                                    />
                                    <div>
                                        <p className="text-[14px] font-medium text-[var(--text)]">
                                            {pillar.name}
                                        </p>
                                        <p className="tabular-nums text-[12px] text-[var(--text-muted)]">
                                            {pillar.contentCount} konten
                                        </p>
                                    </div>
                                </div>

                                {!isReadOnly && (
                                    <div className="flex items-center gap-1.5">
                                        <Button variant="ghost" onClick={() => openEdit(pillar)}>
                                            <Pencil className="h-3.5 w-3.5" />
                                            <span className="hidden sm:inline">Ubah</span>
                                        </Button>
                                        <Button variant="danger" onClick={() => setArchiving(pillar)}>
                                            <Archive className="h-3.5 w-3.5" />
                                            <span className="hidden sm:inline">Arsipkan</span>
                                        </Button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </GlassCard>
            )}

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Ubah pilar konten' : 'Tambah pilar konten'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        id="pillar-name"
                        label="Nama pilar"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        error={form.errors.name}
                    />
                    <div>
                        <p className="mb-2 text-[13px] font-medium text-[var(--text)]">Warna</p>
                        <div className="flex flex-wrap gap-2">
                            {palette.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    aria-label={`Pilih warna ${color}`}
                                    onClick={() => form.setData('color', color)}
                                    className={`h-7 w-7 rounded-full border-2 transition-transform ${
                                        form.data.color === color
                                            ? 'scale-110 border-[var(--text)]'
                                            : 'border-transparent'
                                    }`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="ghost" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={form.processing}>
                            Simpan pilar
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={Boolean(archiving)}
                onClose={() => setArchiving(null)}
                title="Arsipkan pilar?"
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
                    Pilar <strong className="text-[var(--text)]">{archiving?.name}</strong> akan disembunyikan dari
                    pilihan konten baru.
                </p>
            </Modal>
        </CustomerAppLayout>
    );
}
