import { Head } from '@inertiajs/react';
import { Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { AccountFilter } from '@/Components/domain/AccountFilter';
import { MetricChart } from '@/Components/domain/MetricChart';
import { PillarChip } from '@/Components/domain/PillarChip';
import { StatusChip } from '@/Components/domain/StatusChip';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { Banner } from '@/Components/ui/Banner';
import { Button } from '@/Components/ui/Button';
import { Dropdown } from '@/Components/ui/Dropdown';
import { EmptyState } from '@/Components/ui/EmptyState';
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
import type { SidebarAccount } from '@/types/domain';

const SAMPLE_ACCOUNTS: SidebarAccount[] = [
    {
        id: 1,
        name: 'Kopi Senja',
        platform: 'instagram',
        platformLabel: 'Instagram',
        color: '#e8883a',
        weeklyTarget: 3,
        weeklyCount: 2,
        contentCount: 4,
    },
    {
        id: 2,
        name: 'Kopi Senja',
        platform: 'tiktok',
        platformLabel: 'TikTok',
        color: '#9b6ee8',
        weeklyTarget: 3,
        weeklyCount: 0,
        contentCount: 2,
    },
    {
        id: 3,
        name: 'Studio Rina',
        platform: 'linkedin',
        platformLabel: 'LinkedIn',
        color: '#4a86f0',
        weeklyTarget: 3,
        weeklyCount: 3,
        contentCount: 5,
    },
];

const SAMPLE_CHART_DATA = [
    { date: '01 Des', reach: 1200, interactions: 85 },
    { date: '03 Des', reach: 1680, interactions: 124 },
    { date: '05 Des', reach: 1450, interactions: 102 },
    { date: '07 Des', reach: 2150, interactions: 176 },
    { date: '09 Des', reach: 2480, interactions: 210 },
];

const TOKEN_SWATCHES = [
    { name: '--bg', varName: 'var(--bg)' },
    { name: '--sidebar', varName: 'var(--sidebar)' },
    { name: '--surface', varName: 'var(--surface)' },
    { name: '--surface-hover', varName: 'var(--surface-hover)' },
    { name: '--surface-active', varName: 'var(--surface-active)' },
    { name: '--accent', varName: 'var(--accent)' },
    { name: '--danger', varName: 'var(--danger)' },
    { name: '--success', varName: 'var(--success)' },
];

const PALETTE_SWATCHES = [
    { name: 'Oranye', color: 'var(--palette-orange)', hex: '#e8883a' },
    { name: 'Ungu', color: 'var(--palette-purple)', hex: '#9b6ee8' },
    { name: 'Biru', color: 'var(--palette-blue)', hex: '#4a86f0' },
    { name: 'Hijau', color: 'var(--palette-green)', hex: '#3fa56a' },
    { name: 'Merah muda', color: 'var(--palette-pink)', hex: '#e56ba0' },
    { name: 'Teal', color: 'var(--palette-teal)', hex: '#2fb5a8' },
    { name: 'Kuning', color: 'var(--palette-yellow)', hex: '#d9b13b' },
    { name: 'Merah', color: 'var(--palette-red)', hex: '#e5605a' },
];

export default function StyleGuide() {
    const [tab, setTab] = useState('tabel');
    const [period, setPeriod] = useState('30');
    const [dropdownValue, setDropdownValue] = useState('all');
    const [activeAccountFilter, setActiveAccountFilter] = useState<number | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [slideOpen, setSlideOpen] = useState(false);
    const [toastMode, setToastMode] = useState<'none' | 'default' | 'undo' | 'error'>('none');
    const [searchText, setSearchText] = useState('');

    return (
        <>
            <Head title="Style guide" />
            <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
                <div className="space-y-0">
                    <Banner
                        variant="warning"
                        message="Paket Pro berakhir 3 hari lagi. Hubungi admin untuk memperpanjang."
                        action={<Button variant="secondary">Hubungi admin</Button>}
                        onDismiss={() => {}}
                    />
                    <Banner
                        variant="readonly"
                        message="Paket Anda sudah berakhir. Data tetap bisa dilihat dan diunduh."
                    />
                    <Banner
                        variant="info"
                        message="Pembaruan jadwal pemeliharaan sistem akhir pekan ini."
                        action={<Button variant="ghost">Tandai sudah dibaca</Button>}
                        onDismiss={() => {}}
                    />
                    <Banner
                        variant="impersonate"
                        message="Anda masuk sebagai Rina (Kopi Senja) — Hanya lihat — Alasan: bantu isi report — sisa 27 menit"
                        action={<Button variant="secondary">Keluar dari mode ini</Button>}
                    />
                </div>

                <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 lg:px-8">
                    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
                        <div>
                            <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                                Sistem desain Content Planner
                            </h1>
                            <p className="mt-1 text-[14px] text-[var(--text-muted)]">
                                Referensi token, tema gelap & terang, serta seluruh komponen UI dan domain.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <ThemeSwitch />
                        </div>
                    </header>

                    <section className="space-y-3">
                        <h2 className="text-[16px] leading-6 font-medium">Token permukaan & aksen</h2>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {TOKEN_SWATCHES.map((item) => (
                                <div
                                    key={item.name}
                                    className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3"
                                >
                                    <div
                                        className="h-10 rounded-[var(--r-sm)] border border-[var(--border)]"
                                        style={{ backgroundColor: item.varName }}
                                    />
                                    <p className="mt-2 text-[12px] font-medium text-[var(--text)]">
                                        {item.name}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-[16px] leading-6 font-medium">Tombol & status</h2>
                        <div className="flex flex-wrap items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
                            <Button variant="primary">
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                <span>Simpan konten</span>
                            </Button>
                            <Button variant="secondary">Batal</Button>
                            <Button variant="ghost">Duplikat</Button>
                            <Button variant="danger">Hapus konten</Button>
                            <Button variant="primary" loading>
                                Menyimpan
                            </Button>
                            <Button variant="secondary" disabled>
                                Nonaktif
                            </Button>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-[16px] leading-6 font-medium">
                            Chip status, akun & pilar
                        </h2>
                        <div className="space-y-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <StatusChip status="idea" />
                                <StatusChip status="production" />
                                <StatusChip status="review" />
                                <StatusChip status="scheduled" />
                                <StatusChip status="published" />
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                {SAMPLE_ACCOUNTS.map((acc) => (
                                    <AccountChip
                                        key={acc.id}
                                        name={acc.name}
                                        platformLabel={acc.platformLabel}
                                        color={acc.color}
                                    />
                                ))}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                {PALETTE_SWATCHES.map((item) => (
                                    <PillarChip
                                        key={item.name}
                                        name={item.name}
                                        color={item.hex}
                                    />
                                ))}
                            </div>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-[16px] leading-6 font-medium">
                            Input, dropdown, tab, segmented & tooltip
                        </h2>
                        <div className="grid gap-4 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-2">
                            <Input
                                label="Judul konten"
                                placeholder="Contoh: Menu baru bulan ini"
                            />
                            <Input
                                label="Link design"
                                defaultValue="bukan-url"
                                error="Link tidak valid. Awali dengan https://."
                            />
                            <Input
                                label="Kotak cari"
                                isSearch
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                onClear={() => setSearchText('')}
                                placeholder="Cari konten"
                            />
                            <Select label="Platform" defaultValue="instagram">
                                <option value="instagram">Instagram</option>
                                <option value="tiktok">TikTok</option>
                                <option value="linkedin">LinkedIn</option>
                            </Select>
                            <div className="md:col-span-2">
                                <Textarea
                                    label="Evaluasi"
                                    placeholder="Apa yang berhasil? Apa yang perlu diperbaiki?"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                                <Dropdown
                                    ariaLabel="Contoh dropdown"
                                    value={dropdownValue}
                                    onChange={setDropdownValue}
                                    options={[
                                        { value: 'all', label: 'Semua status' },
                                        { value: 'idea', label: 'Ide' },
                                        { value: 'production', label: 'Produksi' },
                                        { value: 'review', label: 'Review' },
                                        { value: 'scheduled', label: 'Terjadwal' },
                                        { value: 'published', label: 'Terbit' },
                                    ]}
                                />
                                <AccountFilter
                                    accounts={SAMPLE_ACCOUNTS}
                                    activeAccountId={activeAccountFilter}
                                    onChange={setActiveAccountFilter}
                                />
                                <Segmented
                                    ariaLabel="Periode"
                                    value={period}
                                    onChange={setPeriod}
                                    options={[
                                        { value: '7', label: '7 hari' },
                                        { value: '30', label: '30 hari' },
                                        { value: '90', label: '90 hari' },
                                    ]}
                                />
                                <span className="inline-flex items-center gap-1 text-[13px] text-[var(--text-muted)]">
                                    <span>Engagement rate</span>
                                    <Tooltip content="Total interaksi dibagi jangkauan dikali 100%." />
                                </span>
                            </div>
                            <div className="md:col-span-2 border-t border-[var(--border)] pt-3">
                                <Tabs
                                    value={tab}
                                    onChange={setTab}
                                    items={[
                                        { id: 'tabel', label: 'Tabel' },
                                        { id: 'papan', label: 'Papan' },
                                    ]}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-[16px] leading-6 font-medium">
                            Progress bar, modal, slide-over, toast & keadaan kosong
                        </h2>
                        <div className="space-y-4 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-[12px] tabular-nums">
                                        <span>Kopi Senja Instagram</span>
                                        <span className="text-[var(--text-muted)]">2/3</span>
                                    </div>
                                    <ProgressBar value={2} max={3} color="#e8883a" />
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-[12px] tabular-nums">
                                        <span>Studio Rina LinkedIn</span>
                                        <span className="text-[var(--success)]">3/3</span>
                                    </div>
                                    <ProgressBar value={3} max={3} color="#4a86f0" />
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <Button variant="secondary" onClick={() => setModalOpen(true)}>
                                    Buka modal
                                </Button>
                                <Button variant="secondary" onClick={() => setSlideOpen(true)}>
                                    Buka slide-over
                                </Button>
                                <Button variant="secondary" onClick={() => setToastMode('default')}>
                                    Toast simpan
                                </Button>
                                <Button variant="secondary" onClick={() => setToastMode('undo')}>
                                    Toast urungkan
                                </Button>
                                <Button variant="danger" onClick={() => setToastMode('error')}>
                                    Toast galat
                                </Button>
                            </div>

                            <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg)]">
                                <EmptyState
                                    message="Belum ada konten. Klik Konten baru untuk mulai."
                                    actionLabel="Konten baru"
                                    onAction={() => setSlideOpen(true)}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-[16px] leading-6 font-medium">
                            Grafik performa (Recharts + tabel alternatif)
                        </h2>
                        <div className="grid gap-4 lg:grid-cols-2">
                            <MetricChart
                                title="Tren jangkauan & interaksi"
                                comparisonLabel="+12% dari 30 hari lalu"
                                data={SAMPLE_CHART_DATA}
                                xKey="date"
                                type="line"
                                series={[
                                    { key: 'reach', label: 'Jangkauan' },
                                    { key: 'interactions', label: 'Interaksi' },
                                ]}
                            />
                            <MetricChart
                                title="Jangkauan harian"
                                data={SAMPLE_CHART_DATA}
                                xKey="date"
                                type="bar"
                                series={[{ key: 'reach', label: 'Jangkauan' }]}
                            />
                        </div>
                    </section>
                </div>

                <Modal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    title="Contoh modal"
                    footer={
                        <>
                            <Button variant="ghost" onClick={() => setModalOpen(false)}>
                                Batal
                            </Button>
                            <Button variant="primary" onClick={() => setModalOpen(false)}>
                                Simpan
                            </Button>
                        </>
                    }
                >
                    <p className="text-[13px] text-[var(--text-muted)]">
                        Modal menjebak fokus keyboard dan dapat ditutup dengan tombol Esc.
                    </p>
                </Modal>

                <SlideOver
                    isOpen={slideOpen}
                    onClose={() => setSlideOpen(false)}
                    title="Detail konten"
                    footer={
                        <div className="flex w-full items-center justify-between">
                            <Button variant="primary" onClick={() => setSlideOpen(false)}>
                                Simpan konten
                            </Button>
                            <Button variant="danger" onClick={() => setSlideOpen(false)}>
                                Hapus
                            </Button>
                        </div>
                    }
                >
                    <div className="space-y-4">
                        <Input label="Judul" defaultValue="Menu baru bulan ini" />
                        <Textarea label="Caption" defaultValue="Kenalan dengan menu terbaru kami." />
                        <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
                            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Tekan Esc untuk menutup panel.</span>
                        </div>
                    </div>
                </SlideOver>

                {toastMode === 'default' && (
                    <Toast
                        message="Konten disimpan"
                        onDismiss={() => setToastMode('none')}
                    />
                )}
                {toastMode === 'undo' && (
                    <Toast
                        message="Konten dihapus"
                        action={{
                            label: 'Urungkan',
                            onClick: () => setToastMode('default'),
                        }}
                        onDismiss={() => setToastMode('none')}
                    />
                )}
                {toastMode === 'error' && (
                    <Toast
                        variant="error"
                        message="Belum bisa dijadwalkan: isi tanggal tayang dan caption dulu."
                        onDismiss={() => setToastMode('none')}
                    />
                )}
            </div>
        </>
    );
}
