import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { EffectsSwitch } from '@/Components/domain/EffectsSwitch';
import { MetricChart } from '@/Components/domain/MetricChart';
import { PillarChip } from '@/Components/domain/PillarChip';
import { StatusCard } from '@/Components/domain/StatusCard';
import { StatusChip } from '@/Components/domain/StatusChip';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { Mascot } from '@/Components/pixel/Mascot';
import type { MascotPose } from '@/Components/pixel/Mascot';
import { PixelIcon } from '@/Components/pixel/PixelIcon';
import type { PixelIconName } from '@/Components/pixel/PixelIcon';
import { Banner } from '@/Components/ui/Banner';
import { BottomSheet } from '@/Components/ui/BottomSheet';
import { Button } from '@/Components/ui/Button';
import { Dropdown } from '@/Components/ui/Dropdown';
import { EmptyState } from '@/Components/ui/EmptyState';
import { GlassCard } from '@/Components/ui/GlassCard';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { ProgressBar } from '@/Components/ui/ProgressBar';
import { Segmented } from '@/Components/ui/Segmented';
import { Select } from '@/Components/ui/Select';
import { SlideOver } from '@/Components/ui/SlideOver';
import { Tabs } from '@/Components/ui/Tabs';
import { Textarea } from '@/Components/ui/Textarea';
import { Toast } from '@/Components/ui/Toast';
import { Tooltip } from '@/Components/ui/Tooltip';
import { useEffects } from '@/hooks/useEffects';
import { useTheme } from '@/hooks/useTheme';

const PIXEL_ICONS: PixelIconName[] = [
    'logo-calendar',
    'status-idea',
    'status-production',
    'status-review',
    'status-scheduled',
    'status-published',
    'rank-best',
    'rank-worst',
    'sparkle',
    'dot-green',
    'icon-mail',
    'icon-lock',
    'icon-ticket',
];

const MASCOT_POSES: MascotPose[] = [
    'mascot-chart',
    'mascot-wave',
    'mascot-sleepy',
    'mascot-search',
    'mascot-celebrate',
    'mascot-oops',
];

const SAMPLE_CHART_DATA = [
    { label: '01 Des', reach: 1200, impressions: 1850 },
    { label: '03 Des', reach: 1650, impressions: 2300 },
    { label: '05 Des', reach: 1420, impressions: 2100 },
    { label: '07 Des', reach: 2180, impressions: 3100 },
    { label: '09 Des', reach: 2540, impressions: 3650 },
];

export default function StyleGuide() {
    useTheme();
    useEffects();

    const [activeTab, setActiveTab] = useState<'a' | 'b'>('a');
    const [period, setPeriod] = useState<'7' | '30' | '90'>('30');
    const [dropdownVal, setDropdownVal] = useState<string>('all');
    const [modalOpen, setModalOpen] = useState(false);
    const [slideOpen, setSlideOpen] = useState(false);
    const [sheetOpen, setSheetOpen] = useState(false);
    const [showToast, setShowToast] = useState(false);

    return (
        <>
            <Head title="Style Guide (Dev)" />
            <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 lg:px-8">
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
                    <div>
                        <h1 className="text-[28px] leading-[34px] font-semibold text-[var(--text)]">
                            Design System — Content Planner
                        </h1>
                        <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                            Minimalis × Glassmorphism × Pixel Art (Tema gelap/terang &amp; mode Penuh/Hemat)
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <ThemeSwitch />
                        <EffectsSwitch />
                    </div>
                </header>

                <section className="space-y-3">
                    <h2 className="text-[15px] font-semibold text-[var(--text)]">Banner &amp; Kartu Kaca</h2>
                    <Banner variant="warning" message="Paket Pro berakhir 3 hari lagi. Hubungi admin untuk memperpanjang." />
                    <div className="grid gap-4 md:grid-cols-3">
                        <GlassCard>
                            <p className="text-[15px] font-semibold text-[var(--text)]">GlassCard Standar</p>
                            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                                Permukaan kaca tingkat atas dengan blur 16px di mode Penuh.
                            </p>
                        </GlassCard>
                        <GlassCard strong>
                            <p className="text-[15px] font-semibold text-[var(--text)]">GlassCard Strong</p>
                            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                                Dipakai untuk sidebar, modal, dan slide-over.
                            </p>
                        </GlassCard>
                        <GlassCard selected>
                            <p className="text-[15px] font-semibold text-[var(--text)]">Pilihan Aktif (.is-selected)</p>
                            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                                Bingkai mint bercahaya untuk item terpilih.
                            </p>
                        </GlassCard>
                    </div>
                </section>

                <section className="space-y-3">
                    <h2 className="text-[15px] font-semibold text-[var(--text)]">StatusCard &amp; Chip</h2>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                        <StatusCard status="idea" label="Ide" count={4} percentage={20} />
                        <StatusCard status="production" label="Produksi" count={6} percentage={30} selected />
                        <StatusCard status="review" label="Review" count={2} percentage={10} />
                        <StatusCard status="scheduled" label="Terjadwal" count={5} percentage={25} />
                        <StatusCard status="published" label="Terbit" count={3} percentage={15} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                        <AccountChip name="Kopi Senja" platformLabel="Instagram" color="#e8883a" />
                        <AccountChip name="Studio Rina" platformLabel="LinkedIn" color="#4a86f0" />
                        <PillarChip name="Edukasi" color="#3fa56a" />
                        <StatusChip status="idea" />
                        <StatusChip status="production" />
                        <StatusChip status="review" />
                        <StatusChip status="scheduled" />
                        <StatusChip status="published" />
                    </div>
                </section>

                <section className="space-y-3">
                    <h2 className="text-[15px] font-semibold text-[var(--text)]">Tombol, Input &amp; Kontrol</h2>
                    <GlassCard className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <Button variant="primary">Primary</Button>
                            <Button variant="secondary">Secondary</Button>
                            <Button variant="ghost">Ghost</Button>
                            <Button variant="danger">Danger</Button>
                            <Button variant="primary" onClick={() => setModalOpen(true)}>Buka Modal</Button>
                            <Button variant="secondary" onClick={() => setSlideOpen(true)}>Buka SlideOver</Button>
                            <Button variant="secondary" onClick={() => setSheetOpen(true)}>Buka BottomSheet</Button>
                            <Button variant="ghost" onClick={() => setShowToast(true)}>Tampilkan Toast</Button>
                            <Tooltip content="Contoh penjelasan istilah teknis untuk orang awam." />
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            <Input id="sg-input" label="Judul konten" placeholder="Tulis judul..." />
                            <Select
                                id="sg-select"
                                label="Tipe konten"
                                options={[
                                    { value: 'reels', label: 'Reels' },
                                    { value: 'carousel', label: 'Carousel' },
                                ]}
                            />
                            <Textarea id="sg-textarea" label="Caption" rows={2} placeholder="Tulis caption..." />
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <Tabs
                                items={[
                                    { id: 'a', label: 'Tabel' },
                                    { id: 'b', label: 'Papan' },
                                ]}
                                value={activeTab}
                                onChange={(id) => setActiveTab(id as 'a' | 'b')}
                            />
                            <Segmented
                                ariaLabel="Pilih periode grafik"
                                options={[
                                    { value: '7', label: '7' },
                                    { value: '30', label: '30' },
                                    { value: '90', label: '90' },
                                ]}
                                value={period}
                                onChange={setPeriod}
                            />
                            <Dropdown
                                value={dropdownVal}
                                onChange={setDropdownVal}
                                options={[
                                    { value: 'all', label: 'Semua akun' },
                                    { value: '1', label: 'Kopi Senja (IG)' },
                                ]}
                            />
                        </div>

                        <div className="max-w-sm">
                            <ProgressBar value={65} />
                        </div>
                    </GlassCard>
                </section>

                <section className="space-y-3">
                    <h2 className="text-[15px] font-semibold text-[var(--text)]">Grafik (MetricChart) &amp; Keadaan Kosong</h2>
                    <div className="grid gap-4 md:grid-cols-2">
                        <GlassCard>
                            <MetricChart
                                title="Tren Performa"
                                xKey="label"
                                data={SAMPLE_CHART_DATA}
                                series={[
                                    { key: 'reach', label: 'Jangkauan', color: 'var(--chart-1)' },
                                    { key: 'impressions', label: 'Tayangan', color: 'var(--chart-2)' },
                                ]}
                            />
                        </GlassCard>
                        <GlassCard>
                            <EmptyState
                                pose="mascot-chart"
                                message="Belum ada data performa. Isi report pertama untuk melihat grafik."
                                actionLabel="Isi report pertama"
                                onAction={() => setShowToast(true)}
                            />
                        </GlassCard>
                    </div>
                </section>

                <section className="space-y-3">
                    <h2 className="text-[15px] font-semibold text-[var(--text)]">PixelIcon &amp; Mascot (Placeholder / Aset public/pixel)</h2>
                    <GlassCard className="space-y-5">
                        <div className="flex flex-wrap gap-4">
                            {PIXEL_ICONS.map((name) => (
                                <div key={name} className="flex flex-col items-center gap-1.5 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3">
                                    <PixelIcon name={name} size={32} />
                                    <span className="text-[11px] text-[var(--text-muted)]">{name}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-4">
                            {MASCOT_POSES.map((pose) => (
                                <div key={pose} className="flex flex-col items-center gap-1.5">
                                    <Mascot pose={pose} size={128} />
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </section>
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Contoh Modal">
                <p className="text-[14px] text-[var(--text-muted)]">
                    Modal menggunakan .glass--strong di atas --scrim dengan fokus terjebak.
                </p>
            </Modal>

            <SlideOver isOpen={slideOpen} onClose={() => setSlideOpen(false)} title="Contoh SlideOver">
                <p className="text-[14px] text-[var(--text-muted)]">
                    Panel samping 480px untuk form konten, tugas, atau report.
                </p>
            </SlideOver>

            <BottomSheet isOpen={sheetOpen} onClose={() => setSheetOpen(false)} title="Aksi Cepat">
                <p className="text-[14px] text-[var(--text-muted)]">
                    Lembar bawah untuk tata letak Android (&lt; 768 px).
                </p>
            </BottomSheet>

            {showToast && (
                <Toast
                    message="Konten dihapus"
                    action={{ label: 'Urungkan', onClick: () => setShowToast(false) }}
                    onDismiss={() => setShowToast(false)}
                />
            )}
        </>
    );
}
