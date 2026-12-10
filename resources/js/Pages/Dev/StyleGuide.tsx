import { Head } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { FormatLabel } from '@/Components/domain/FormatLabel';
import { StatusChip } from '@/Components/domain/StatusChip';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { IconButton } from '@/Components/ui/IconButton';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { ProgressBar } from '@/Components/ui/ProgressBar';
import { Select } from '@/Components/ui/Select';
import { SlideOver } from '@/Components/ui/SlideOver';
import { Tabs } from '@/Components/ui/Tabs';
import { Textarea } from '@/Components/ui/Textarea';
import { Toast } from '@/Components/ui/Toast';
import type { ToastVariant } from '@/Components/ui/Toast';
import type { ContentFormatValue, ContentStatusValue } from '@/types/domain';

const PALETTE_TOKENS = [
    { name: 'Oranye', token: 'var(--palette-orange)' },
    { name: 'Ungu', token: 'var(--palette-purple)' },
    { name: 'Biru', token: 'var(--palette-blue)' },
    { name: 'Hijau', token: 'var(--palette-green)' },
    { name: 'Merah muda', token: 'var(--palette-pink)' },
    { name: 'Teal', token: 'var(--palette-teal)' },
    { name: 'Kuning', token: 'var(--palette-yellow)' },
    { name: 'Merah', token: 'var(--palette-red)' },
];

const STATUSES: ContentStatusValue[] = [
    'idea',
    'production',
    'review',
    'scheduled',
    'published',
];

const FORMATS: ContentFormatValue[] = [
    'reels',
    'carousel',
    'feed',
    'story',
    'video',
    'thread',
];

export default function StyleGuide() {
    const [search, setSearch] = useState('kopi');
    const [tab, setTab] = useState('table');
    const [modalOpen, setModalOpen] = useState(false);
    const [slideOpen, setSlideOpen] = useState(false);
    const [toastState, setToastState] = useState<{
        message: string;
        variant: ToastVariant;
    } | null>(null);

    return (
        <>
            <Head title="Style guide" />
            <main className="mx-auto max-w-4xl px-6 py-10 text-[var(--text)]">
                <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                    Style guide
                </h1>
                <p className="mt-1 text-[14px] text-[var(--text-muted)]">
                    Acuan token visual dan komponen dasar Content Planner (dark theme).
                </p>

                <section className="mt-8 space-y-3 border-t border-[var(--border)] pt-6">
                    <h2 className="text-[16px] font-medium">Palet warna akun dan pilar</h2>
                    <div className="flex flex-wrap gap-3">
                        {PALETTE_TOKENS.map((item) => (
                            <div
                                key={item.name}
                                className="flex items-center gap-2 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5"
                            >
                                <span
                                    className="h-3.5 w-3.5 rounded-full"
                                    style={{ backgroundColor: item.token }}
                                    aria-hidden="true"
                                />
                                <span className="text-[12px] font-medium">{item.name}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="mt-8 space-y-4 border-t border-[var(--border)] pt-6">
                    <h2 className="text-[16px] font-medium">Tombol</h2>
                    <div className="flex flex-wrap items-center gap-3">
                        <Button variant="primary">Konten baru</Button>
                        <Button variant="secondary">Duplikat</Button>
                        <Button variant="ghost">Batal</Button>
                        <Button variant="danger">Hapus konten</Button>
                        <Button variant="primary" loading>
                            Menyimpan
                        </Button>
                        <Button variant="secondary" disabled>
                            Nonaktif
                        </Button>
                        <IconButton aria-label="Tambah item" variant="secondary">
                            <Plus className="h-4 w-4" strokeWidth={1.5} />
                        </IconButton>
                        <IconButton aria-label="Hapus item">
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </IconButton>
                    </div>
                </section>

                <section className="mt-8 space-y-4 border-t border-[var(--border)] pt-6">
                    <h2 className="text-[16px] font-medium">Input, select, dan textarea</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            id="demo-title"
                            label="Judul konten"
                            placeholder="Menu baru bulan ini"
                        />
                        <Input
                            id="demo-error"
                            label="Link aset"
                            defaultValue="drive.google.com"
                            error="Link tidak valid. Awali dengan https://."
                        />
                        <Input
                            id="demo-search"
                            label="Kotak cari"
                            isSearch
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onClear={() => setSearch('')}
                            placeholder="Cari konten"
                        />
                        <Select
                            id="demo-format"
                            label="Format"
                            options={[
                                { value: 'carousel', label: 'Carousel' },
                                { value: 'reels', label: 'Reels' },
                                { value: 'video', label: 'Video' },
                            ]}
                        />
                    </div>
                    <Textarea
                        id="demo-caption"
                        label="Caption"
                        placeholder="Tulis caption postingan..."
                    />
                </section>

                <section className="mt-8 space-y-4 border-t border-[var(--border)] pt-6">
                    <h2 className="text-[16px] font-medium">Chip dan format</h2>
                    <div className="flex flex-wrap items-center gap-2">
                        <AccountChip
                            name="Kopi Senja"
                            platformLabel="Instagram"
                            color="var(--palette-orange)"
                        />
                        <AccountChip
                            name="Kopi Senja"
                            platformLabel="TikTok"
                            color="var(--palette-purple)"
                        />
                        <AccountChip
                            name="Studio Rina"
                            platformLabel="LinkedIn"
                            color="var(--palette-blue)"
                        />
                        <Chip color="var(--palette-teal)">Edukasi</Chip>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {STATUSES.map((status) => (
                            <StatusChip key={status} status={status} />
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        {FORMATS.map((format) => (
                            <FormatLabel key={format} format={format} />
                        ))}
                    </div>
                </section>

                <section className="mt-8 space-y-4 border-t border-[var(--border)] pt-6">
                    <h2 className="text-[16px] font-medium">Progres dan tab</h2>
                    <div className="max-w-xs space-y-3">
                        <ProgressBar value={2} max={3} color="var(--palette-orange)" />
                        <ProgressBar
                            value={5}
                            max={5}
                            color="var(--status-published)"
                            height="md"
                        />
                    </div>
                    <Tabs
                        items={[
                            { id: 'table', label: 'Tabel' },
                            { id: 'board', label: 'Papan' },
                            { id: 'calendar', label: 'Kalender' },
                        ]}
                        value={tab}
                        onChange={setTab}
                    />
                </section>

                <section className="mt-8 space-y-4 border-t border-[var(--border)] pt-6">
                    <h2 className="text-[16px] font-medium">Modal, slide-over, dan toast</h2>
                    <div className="flex flex-wrap gap-3">
                        <Button variant="secondary" onClick={() => setModalOpen(true)}>
                            Buka modal
                        </Button>
                        <Button variant="secondary" onClick={() => setSlideOpen(true)}>
                            Buka slide-over
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() =>
                                setToastState({
                                    message: 'Konten disimpan',
                                    variant: 'default',
                                })
                            }
                        >
                            Tampilkan toast
                        </Button>
                        <Button
                            variant="danger"
                            onClick={() =>
                                setToastState({
                                    message: 'Belum bisa masuk Review: 2 item checklist belum selesai.',
                                    variant: 'error',
                                })
                            }
                        >
                            Tampilkan toast galat
                        </Button>
                    </div>
                </section>

                <section className="mt-8 border-t border-[var(--border)] pt-6">
                    <h2 className="text-[16px] font-medium">Keadaan kosong</h2>
                    <EmptyState
                        message="Belum ada konten di akun ini. Klik Konten baru untuk mulai."
                        actionLabel="Konten baru"
                        onAction={() => {}}
                    />
                </section>

                <Modal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    title="Tambah akun"
                    footer={
                        <>
                            <Button variant="ghost" onClick={() => setModalOpen(false)}>
                                Batal
                            </Button>
                            <Button variant="primary" onClick={() => setModalOpen(false)}>
                                Simpan akun
                            </Button>
                        </>
                    }
                >
                    <Input id="modal-name" label="Nama akun" placeholder="Kopi Senja" />
                </Modal>

                <SlideOver
                    isOpen={slideOpen}
                    onClose={() => setSlideOpen(false)}
                    title="Detail konten"
                    footer={
                        <>
                            <div className="flex items-center gap-2">
                                <Button variant="primary" onClick={() => setSlideOpen(false)}>
                                    Simpan konten
                                </Button>
                                <Button variant="secondary" onClick={() => setSlideOpen(false)}>
                                    Duplikat
                                </Button>
                            </div>
                            <Button variant="danger" onClick={() => setSlideOpen(false)}>
                                Hapus konten
                            </Button>
                        </>
                    }
                >
                    <p className="text-[13px] text-[var(--text-muted)]">
                        Panel samping konten muncul dari kanan dengan latar tetap terlihat.
                    </p>
                </SlideOver>

                {toastState && (
                    <Toast
                        message={toastState.message}
                        variant={toastState.variant}
                        onDismiss={() => setToastState(null)}
                    />
                )}
            </main>
        </>
    );
}
