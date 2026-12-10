import { Link, router, usePage } from '@inertiajs/react';
import { BarChart3, Check, Download, LogOut, Menu, MoreHorizontal, Plus, Settings, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { getStatusColor } from '@/Components/domain/StatusChip';
import { Button } from '@/Components/ui/Button';
import { IconButton } from '@/Components/ui/IconButton';
import { Input } from '@/Components/ui/Input';
import { ProgressBar } from '@/Components/ui/ProgressBar';
import { Tabs } from '@/Components/ui/Tabs';
import type { TabItem } from '@/Components/ui/Tabs';
import type { PageProps } from '@/types';
import type {
    ContentStatusValue,
    PlannerView,
    SidebarAccount,
    StatusSummary,
} from '@/types/domain';

const VIEW_TABS: TabItem<PlannerView>[] = [
    { id: 'table', label: 'Tabel' },
    { id: 'board', label: 'Papan' },
    { id: 'calendar', label: 'Kalender' },
];

export interface AppLayoutProps {
    title: string;
    accounts: SidebarAccount[];
    totalContentCount: number;
    statusSummaries: StatusSummary[];
    activeAccountId: number | null;
    activeStatus: ContentStatusValue | null;
    activeView?: PlannerView;
    searchQuery?: string;
    showPlannerControls?: boolean;
    lastBackupLabel?: string | null;
    onSelectAccount?: (accountId: number | null) => void;
    onSelectStatus?: (status: ContentStatusValue | null) => void;
    onChangeView?: (view: PlannerView) => void;
    onSearchChange?: (query: string) => void;
    onNewContent?: () => void;
    onNewAccount?: () => void;
    onEditAccount?: (account: SidebarAccount) => void;
    onArchiveAccount?: (account: SidebarAccount) => void;
    children: ReactNode;
}

export function AppLayout({
    title,
    accounts,
    totalContentCount,
    statusSummaries,
    activeAccountId,
    activeStatus,
    activeView = 'table',
    searchQuery = '',
    showPlannerControls = true,
    lastBackupLabel = null,
    onSelectAccount,
    onSelectStatus,
    onChangeView,
    onSearchChange,
    onNewContent,
    onNewAccount,
    onEditAccount,
    onArchiveAccount,
    children,
}: AppLayoutProps) {
    const { backupStatus, subscription } = usePage<PageProps>().props;
    const isReadOnly = subscription?.isReadOnly ?? false;
    const resolvedBackupLabel = lastBackupLabel ?? backupStatus?.lastBackupLabel ?? null;
    const needsBackupReminder = backupStatus?.needsReminder ?? false;
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [openMenuAccountId, setOpenMenuAccountId] = useState<number | null>(null);
    const menuContainerRef = useRef<HTMLUListElement | null>(null);

    useEffect(() => {
        if (!drawerOpen && openMenuAccountId === null) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setDrawerOpen(false);
                setOpenMenuAccountId(null);
            }
        };

        const handleClickOutside = (event: MouseEvent) => {
            if (
                openMenuAccountId !== null &&
                menuContainerRef.current &&
                event.target instanceof Node &&
                !menuContainerRef.current.contains(event.target)
            ) {
                setOpenMenuAccountId(null);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [drawerOpen, openMenuAccountId]);

    const targets = accounts.filter(
        (account) =>
            account.weeklyTarget > 0 &&
            (activeAccountId === null || account.id === activeAccountId),
    );

    const sidebarContent = (
        <div className="flex h-full flex-col overflow-y-auto px-3 py-4">
            <div className="mb-4 flex items-center justify-between px-2">
                <span className="text-[15px] leading-5 font-semibold text-[var(--text)]">
                    Content Planner
                </span>
                <IconButton
                    aria-label="Tutup menu"
                    onClick={() => setDrawerOpen(false)}
                    className="lg:hidden"
                >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                </IconButton>
            </div>

            <button
                type="button"
                onClick={() => {
                    onSelectAccount?.(null);
                    setDrawerOpen(false);
                }}
                className={`flex h-8 w-full items-center justify-between rounded-[var(--r-sm)] px-2 text-[13px] leading-5 transition-colors duration-[var(--dur-fast)] ${
                    activeAccountId === null
                        ? 'bg-[var(--surface-active)] font-medium text-[var(--text)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                }`}
            >
                <span>Semua akun</span>
                <span className="tabular-nums text-[12px] text-[var(--text-muted)]">
                    {totalContentCount}
                </span>
            </button>

            <section className="mt-5" aria-label="Akun">
                <div className="mb-1 flex items-center justify-between px-2">
                    <h2 className="text-[12px] leading-4 font-normal text-[var(--text-muted)]">
                        Akun
                    </h2>
                    <IconButton
                        aria-label="Tambah akun"
                        onClick={() => onNewAccount?.()}
                        className="h-6 w-6"
                    >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </IconButton>
                </div>
                <ul ref={menuContainerRef} className="space-y-0.5">
                    {accounts.map((account) => {
                        const isActive = activeAccountId === account.id;
                        const isMenuOpen = openMenuAccountId === account.id;

                        return (
                            <li key={account.id} className="group relative flex items-center">
                                <button
                                    type="button"
                                    onClick={() => {
                                        onSelectAccount?.(account.id);
                                        setDrawerOpen(false);
                                    }}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`flex h-8 w-full items-center justify-between gap-2 rounded-[var(--r-sm)] px-2 text-left transition-colors duration-[var(--dur-fast)] ${
                                        isActive
                                            ? 'bg-[var(--surface-active)] text-[var(--text)]'
                                            : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                                    }`}
                                >
                                    <span className="flex min-w-0 items-center gap-2">
                                        <span
                                            className="h-2 w-2 shrink-0 rounded-full"
                                            style={{ backgroundColor: account.color }}
                                            aria-hidden="true"
                                        />
                                        <span className="truncate text-[13px] leading-5 font-medium text-[var(--text)]">
                                            {account.name}
                                        </span>
                                        <span className="shrink-0 text-[11px] leading-4 text-[var(--text-muted)]">
                                            {account.platformLabel}
                                        </span>
                                    </span>
                                    <span
                                        className={`tabular-nums shrink-0 text-[12px] text-[var(--text-muted)] transition-opacity ${
                                            isMenuOpen
                                                ? 'opacity-0'
                                                : 'group-hover:opacity-0 group-focus-within:opacity-0'
                                        }`}
                                    >
                                        {account.contentCount}
                                    </span>
                                </button>
                                <IconButton
                                    aria-label={`Opsi akun ${account.name} ${account.platformLabel}`}
                                    aria-expanded={isMenuOpen}
                                    aria-haspopup="menu"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuAccountId(isMenuOpen ? null : account.id);
                                    }}
                                    className={`absolute right-1 h-6 w-6 transition-opacity ${
                                        isMenuOpen
                                            ? 'opacity-100'
                                            : 'opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 focus-visible:opacity-100'
                                    }`}
                                >
                                    <MoreHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </IconButton>
                                {isMenuOpen && (
                                    <div
                                        role="menu"
                                        className="absolute top-8 right-1 z-30 w-36 rounded-[var(--r-md)] border border-[var(--border-strong)] bg-[var(--surface-hover)] p-1 shadow-[var(--shadow-floating)]"
                                    >
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setOpenMenuAccountId(null);
                                                onEditAccount?.(account);
                                            }}
                                            className="flex h-7 w-full items-center rounded-[var(--r-xs)] px-2 text-left text-[13px] text-[var(--text)] hover:bg-[var(--surface-active)]"
                                        >
                                            Ubah
                                        </button>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setOpenMenuAccountId(null);
                                                onArchiveAccount?.(account);
                                            }}
                                            className="flex h-7 w-full items-center rounded-[var(--r-xs)] px-2 text-left text-[13px] text-[var(--danger)] hover:bg-[color-mix(in_srgb,var(--danger)_12%,transparent)]"
                                        >
                                            Arsipkan
                                        </button>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </section>

            {targets.length > 0 && (
                <section className="mt-6" aria-label="Target minggu ini">
                    <h2 className="mb-2 px-2 text-[12px] leading-4 font-normal text-[var(--text-muted)]">
                        Target minggu ini
                    </h2>
                    <div className="space-y-3 px-2">
                        {targets.map((account) => {
                            const reached = account.weeklyCount >= account.weeklyTarget;

                            return (
                                <div key={account.id}>
                                    <div className="mb-1 flex items-center justify-between gap-2">
                                        <div className="flex min-w-0 items-baseline gap-1.5">
                                            <span className="truncate text-[13px] leading-5 font-medium text-[var(--text)]">
                                                {account.name}
                                            </span>
                                            <span className="shrink-0 text-[11px] leading-4 text-[var(--text-muted)]">
                                                {account.platformLabel}
                                            </span>
                                        </div>
                                        <span
                                            className={`tabular-nums inline-flex shrink-0 items-center gap-0.5 text-[12px] leading-4 ${
                                                reached
                                                    ? 'text-[var(--text)]'
                                                    : 'text-[var(--text-muted)]'
                                            }`}
                                        >
                                            <span>{account.weeklyCount}</span>
                                            {reached ? (
                                                <Check
                                                    className="h-3 w-3 text-[var(--text)]"
                                                    strokeWidth={1.75}
                                                    aria-label="dari"
                                                />
                                            ) : (
                                                <span>/</span>
                                            )}
                                            <span>{account.weeklyTarget}</span>
                                        </span>
                                    </div>
                                    <ProgressBar
                                        value={account.weeklyCount}
                                        max={account.weeklyTarget}
                                        color={account.color}
                                        label={`Target ${account.name} ${account.platformLabel}`}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            <section className="mt-6" aria-label="Ringkasan">
                <h2 className="mb-1 px-2 text-[12px] leading-4 font-normal text-[var(--text-muted)]">
                    Ringkasan
                </h2>
                <ul className="space-y-0.5">
                    {statusSummaries.map((item) => {
                        const isActive = activeStatus === item.status;

                        return (
                            <li key={item.status}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onSelectStatus?.(isActive ? null : item.status);
                                        setDrawerOpen(false);
                                    }}
                                    aria-pressed={isActive}
                                    className={`flex h-8 w-full items-center justify-between rounded-[var(--r-sm)] px-2 text-[13px] leading-5 transition-colors duration-[var(--dur-fast)] ${
                                        isActive
                                            ? 'bg-[var(--surface-active)] font-medium text-[var(--text)]'
                                            : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                                    }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <span
                                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                                            style={{ backgroundColor: getStatusColor(item.status) }}
                                            aria-hidden="true"
                                        />
                                        <span>{item.label}</span>
                                    </span>
                                    <span className="tabular-nums text-[12px] text-[var(--text-muted)]">
                                        {item.count}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section className="mt-auto pt-6" aria-label="Data">
                <h2 className="mb-1.5 px-2 text-[12px] leading-4 font-normal text-[var(--text-muted)]">
                    Data
                </h2>
                <div className="space-y-1.5 px-2">
                    <p className="text-[12px] leading-4 text-[var(--text-muted)]">
                        {resolvedBackupLabel
                            ? `Cadangan: ${resolvedBackupLabel}`
                            : 'Belum ada cadangan data.'}
                    </p>
                    {needsBackupReminder && (
                        <p className="text-[11px] leading-4 text-[var(--text-muted)]">
                            Ekspor atau cadangkan data secara berkala.
                        </p>
                    )}
                    <a
                        href="/data/export/json"
                        className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] text-[12px] leading-4 font-medium text-[var(--text-muted)] transition-colors duration-[var(--dur-fast)] hover:text-[var(--text)]"
                    >
                        <Download className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        <span>Unduh JSON</span>
                    </a>
                    <Link
                        href="/pilar"
                        className="flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] text-[12px] leading-4 font-medium text-[var(--text-muted)] transition-colors duration-[var(--dur-fast)] hover:text-[var(--text)]"
                    >
                        <BarChart3 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        <span>Pilar</span>
                    </Link>
                    <Link
                        href="/pengaturan"
                        className="flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] text-[12px] leading-4 font-medium text-[var(--text-muted)] transition-colors duration-[var(--dur-fast)] hover:text-[var(--text)]"
                    >
                        <Settings className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        <span>Pengaturan</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="flex h-8 w-full items-center gap-1.5 rounded-[var(--r-sm)] text-[12px] leading-4 font-medium text-[var(--text-muted)] transition-colors duration-[var(--dur-fast)] hover:text-[var(--text)]"
                    >
                        <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        <span>Keluar</span>
                    </button>
                </div>
            </section>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[var(--bg)] text-[var(--text)]">
            <aside className="hidden w-[236px] shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] lg:sticky lg:top-0 lg:block lg:h-screen">
                {sidebarContent}
            </aside>

            {drawerOpen && (
                <div className="fixed inset-0 z-40 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-[var(--scrim)]"
                        onClick={() => setDrawerOpen(false)}
                        aria-hidden="true"
                    />
                    <aside
                        aria-label="Navigasi samping"
                        className="relative z-10 h-full w-[236px] border-r border-[var(--border)] bg-[var(--sidebar)] shadow-[var(--shadow-floating)]"
                    >
                        {sidebarContent}
                    </aside>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="px-4 pt-6 lg:px-8 lg:pt-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                            <IconButton
                                aria-label="Buka menu"
                                variant="secondary"
                                onClick={() => setDrawerOpen(true)}
                                className="lg:hidden"
                            >
                                <Menu className="h-4 w-4" strokeWidth={1.5} />
                            </IconButton>
                            <h1 className="truncate text-[28px] leading-[34px] font-semibold tracking-[-0.01em] text-[var(--text)]">
                                {title}
                            </h1>
                        </div>

                        {showPlannerControls && (
                            <div className="flex w-full items-center gap-2 sm:w-auto">
                                <div className="flex-1 sm:w-[180px] sm:flex-initial">
                                    <Input
                                        type="search"
                                        isSearch
                                        value={searchQuery}
                                        onChange={(e) => onSearchChange?.(e.target.value)}
                                        onClear={() => onSearchChange?.('')}
                                        placeholder="Cari konten"
                                        aria-label="Cari konten"
                                    />
                                </div>
                                <Button variant="primary" onClick={() => onNewContent?.()}>
                                    Konten baru
                                </Button>
                            </div>
                        )}
                    </div>

                    {showPlannerControls && (
                        <Tabs
                            items={VIEW_TABS}
                            value={activeView}
                            onChange={(view) => onChangeView?.(view)}
                            className="mt-4"
                        />
                    )}
                </header>

                <main className="min-w-0 flex-1 px-4 py-6 lg:px-8">
                    {isReadOnly && (
                        <div
                            role="status"
                            className="mb-5 rounded-[var(--r-md)] border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-[13px] leading-5 text-[var(--text-muted)]"
                        >
                            Masa aktif langganan berakhir (mode baca saja). Anda tetap dapat melihat dan mengekspor data, hubungi admin untuk memperpanjang.
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
