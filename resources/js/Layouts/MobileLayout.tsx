import { Link } from '@inertiajs/react';
import {
    AtSign,
    Bell,
    Calendar,
    CheckSquare,
    FileBarChart2,
    Layers,
    LayoutDashboard,
    LayoutGrid,
    LayoutList,
    ListChecks,
    ListPlus,
    Plus,
    Settings,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { AccountFilter } from '@/Components/domain/AccountFilter';
import { PixelIcon } from '@/Components/pixel/PixelIcon';
import { BottomSheet } from '@/Components/ui/BottomSheet';
import type { SidebarAccount } from '@/types/domain';

export interface MobileLayoutTopBarProps {
    title: string;
    accounts: SidebarAccount[];
    activeAccountId: number | null;
    showAccountFilter: boolean;
    unreadCount: number;
    buildHref: (path: string) => string;
}

export function MobileTopBar({
    title,
    accounts,
    activeAccountId,
    showAccountFilter,
    unreadCount,
    buildHref,
}: MobileLayoutTopBarProps) {
    return (
        <header className="glass--strong sticky top-0 z-30 flex h-14 items-center justify-between gap-2 rounded-none border-x-0 border-t-0 px-3 md:hidden">
            <div className="flex min-w-0 items-center gap-2">
                <Link href={buildHref('/dashboard')} aria-label="Dashboard">
                    <PixelIcon name="logo-calendar" size={24} />
                </Link>
                <h1 className="truncate text-[16px] font-semibold text-[var(--text)]">
                    {title}
                </h1>
            </div>

            <div className="flex items-center gap-1.5">
                {showAccountFilter && (
                    <AccountFilter
                        accounts={accounts}
                        activeAccountId={activeAccountId}
                    />
                )}
                <Link
                    href="/pemberitahuan"
                    aria-label="Pemberitahuan"
                    className="relative inline-flex h-10 w-10 items-center justify-center rounded-[var(--r-md)] text-[var(--text)] hover:bg-[var(--surface-hover)]"
                >
                    <Bell className="h-5 w-5" strokeWidth={1.6} />
                    {unreadCount > 0 && (
                        <span
                            className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[var(--accent)]"
                            aria-label={`${unreadCount} belum dibaca`}
                        />
                    )}
                </Link>
            </div>
        </header>
    );
}

const MOBILE_NAV_ITEMS = [
    { href: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, prefix: '/dashboard' },
    { href: '/calendar', label: 'Calendar', Icon: Calendar, prefix: '/calendar' },
    { href: '/tugas', label: 'To Do', Icon: CheckSquare, prefix: '/tugas' },
    { href: '/konten', label: 'Konten', Icon: LayoutList, prefix: '/konten' },
];

const MORE_PREFIXES = [
    '/report',
    '/akun',
    '/pilar-konten',
    '/template',
    '/tim',
    '/pemberitahuan',
    '/pengaturan',
];

export interface MobileBottomNavProps {
    currentPath: string;
    buildHref: (path: string) => string;
    isReadOnly?: boolean;
    canManageTeam?: boolean;
}

export function MobileBottomNav({
    currentPath,
    buildHref,
    isReadOnly = false,
    canManageTeam = false,
}: MobileBottomNavProps) {
    const [sheetOpen, setSheetOpen] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);

    const isMoreActive = MORE_PREFIXES.some((prefix) => currentPath.startsWith(prefix));

    return (
        <>
            {!isReadOnly && (
                <button
                    type="button"
                    aria-label="Aksi cepat tambah baru"
                    onClick={() => setSheetOpen(true)}
                    className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+88px)] z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-text)] shadow-[0_0_20px_var(--accent-glow)] transition-transform active:scale-95 md:hidden"
                >
                    <Plus className="h-6 w-6" strokeWidth={2.2} />
                </button>
            )}

            <nav
                aria-label="Navigasi bawah Android"
                className="glass--strong fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+10px)] left-3 z-30 flex items-center justify-around rounded-[var(--r-xl)] border border-[var(--glass-border)] px-1.5 py-1.5 shadow-[var(--shadow-floating)] md:hidden"
            >
                {MOBILE_NAV_ITEMS.map(({ href, label, Icon, prefix }) => {
                    const active = currentPath.startsWith(prefix);
                    return (
                        <Link
                            key={href}
                            href={buildHref(href)}
                            aria-current={active ? 'page' : undefined}
                            className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-[var(--r-md)] px-2 py-1 text-[11px] font-medium transition-all ${
                                active
                                    ? 'is-selected bg-[var(--surface-active)] text-[var(--accent)]'
                                    : 'border border-transparent text-[var(--text-muted)]'
                            }`}
                        >
                            <Icon className="h-[22px] w-[22px]" strokeWidth={1.6} aria-hidden="true" />
                            <span>{label}</span>
                        </Link>
                    );
                })}

                <button
                    type="button"
                    onClick={() => setMoreOpen(true)}
                    aria-expanded={moreOpen}
                    className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-[var(--r-md)] px-2 py-1 text-[11px] font-medium transition-all ${
                        isMoreActive || moreOpen
                            ? 'is-selected bg-[var(--surface-active)] text-[var(--accent)]'
                            : 'border border-transparent text-[var(--text-muted)]'
                    }`}
                >
                    <LayoutGrid className="h-[22px] w-[22px]" strokeWidth={1.6} aria-hidden="true" />
                    <span>Lainnya</span>
                </button>
            </nav>

            <BottomSheet
                isOpen={moreOpen}
                onClose={() => setMoreOpen(false)}
                title="Lainnya"
            >
                <div className="grid grid-cols-2 gap-2">
                    <Link
                        href={buildHref('/report')}
                        onClick={() => setMoreOpen(false)}
                        className="flex min-h-[48px] items-center gap-2.5 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                        <FileBarChart2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>Report</span>
                    </Link>
                    <Link
                        href={buildHref('/akun')}
                        onClick={() => setMoreOpen(false)}
                        className="flex min-h-[48px] items-center gap-2.5 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                        <AtSign className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>Akun media sosial</span>
                    </Link>
                    <Link
                        href={buildHref('/pilar-konten')}
                        onClick={() => setMoreOpen(false)}
                        className="flex min-h-[48px] items-center gap-2.5 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                        <Layers className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>Pilar konten</span>
                    </Link>
                    <Link
                        href={buildHref('/template')}
                        onClick={() => setMoreOpen(false)}
                        className="flex min-h-[48px] items-center gap-2.5 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                        <ListChecks className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>Template checklist</span>
                    </Link>
                    {canManageTeam && (
                        <Link
                            href={buildHref('/tim')}
                            onClick={() => setMoreOpen(false)}
                            className="flex min-h-[48px] items-center gap-2.5 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                        >
                            <Users className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                            <span>Tim</span>
                        </Link>
                    )}
                    <Link
                        href="/pemberitahuan"
                        onClick={() => setMoreOpen(false)}
                        className="flex min-h-[48px] items-center gap-2.5 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                        <Bell className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>Pemberitahuan</span>
                    </Link>
                    <Link
                        href="/pengaturan"
                        onClick={() => setMoreOpen(false)}
                        className="col-span-2 flex min-h-[48px] items-center gap-2.5 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-[13px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                        <Settings className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>Pengaturan</span>
                    </Link>
                </div>
            </BottomSheet>

            <BottomSheet
                isOpen={sheetOpen}
                onClose={() => setSheetOpen(false)}
                title="Buat baru"
            >
                <div className="space-y-2">
                    <Link
                        href={buildHref('/konten?aksi=baru')}
                        onClick={() => setSheetOpen(false)}
                        className="flex min-h-[48px] items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                        <LayoutList className="h-5 w-5 text-[var(--accent)]" />
                        <span>Konten baru</span>
                    </Link>
                    <Link
                        href={buildHref('/report?aksi=baru')}
                        onClick={() => setSheetOpen(false)}
                        className="flex min-h-[48px] items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                        <FileBarChart2 className="h-5 w-5 text-[var(--accent)]" />
                        <span>Report baru</span>
                    </Link>
                    <Link
                        href={buildHref('/tugas?aksi=baru')}
                        onClick={() => setSheetOpen(false)}
                        className="flex min-h-[48px] items-center gap-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                        <ListPlus className="h-5 w-5 text-[var(--accent)]" />
                        <span>Tugas baru</span>
                    </Link>
                </div>
            </BottomSheet>
        </>
    );
}
