import { Link, router, usePage } from '@inertiajs/react';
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
    LogOut,
    Plus,
    Settings,
    Smartphone,
    Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AccountFilter } from '@/Components/domain/AccountFilter';
import { EffectsSwitch } from '@/Components/domain/EffectsSwitch';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { PixelIcon } from '@/Components/pixel/PixelIcon';
import { BottomSheet } from '@/Components/ui/BottomSheet';
import type { PageProps } from '@/types';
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
    const { auth, androidApp } = usePage<PageProps>().props;
    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef<HTMLDivElement | null>(null);

    const initials = (auth.user?.name ?? 'U')
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    useEffect(() => {
        if (!profileOpen) {
            return;
        }
        const handleOutside = (event: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setProfileOpen(false);
            }
        };
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleKey);
        };
    }, [profileOpen]);

    return (
        <header className="glass--strong sticky top-0 z-30 flex h-14 items-center justify-between gap-2 rounded-none border-x-0 border-t-0 px-3 md:hidden">
            <div className="flex min-w-0 items-center gap-2">
                <Link href={buildHref('/dashboard')} aria-label="Dashboard" className="shrink-0">
                    <PixelIcon name="logo-calendar" size={24} />
                </Link>
                <h1 className="truncate text-[16px] font-semibold text-[var(--text)]">
                    {title}
                </h1>
            </div>

            <div className="flex shrink-0 items-center gap-1">
                {showAccountFilter && (
                    <AccountFilter
                        accounts={accounts}
                        activeAccountId={activeAccountId}
                        className="!min-w-0 max-w-[136px]"
                    />
                )}
                <Link
                    href="/pemberitahuan"
                    aria-label="Pemberitahuan"
                    className="relative inline-flex h-11 w-11 items-center justify-center rounded-[var(--r-md)] text-[var(--text)] hover:bg-[var(--surface-hover)]"
                >
                    <Bell className="h-5 w-5" strokeWidth={1.6} />
                    {unreadCount > 0 && (
                        <span
                            className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[var(--accent)]"
                            aria-label={`${unreadCount} belum dibaca`}
                        />
                    )}
                </Link>

                <div ref={profileRef} className="relative">
                    <button
                        type="button"
                        aria-label="Menu profil"
                        aria-expanded={profileOpen}
                        onClick={() => setProfileOpen((prev) => !prev)}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--r-md)] hover:bg-[var(--surface-hover)]"
                    >
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-active)] text-[11px] font-semibold text-[var(--accent)]">
                            {initials}
                        </span>
                    </button>

                    {profileOpen && (
                        <div
                            role="menu"
                            className="glass--strong absolute right-0 z-40 mt-1.5 w-[236px] rounded-[var(--r-lg)] p-2 shadow-[var(--shadow-floating)]"
                        >
                            <div className="border-b border-[var(--border)] px-2 pb-2">
                                <p className="truncate text-[13px] font-medium text-[var(--text)]">
                                    {auth.user?.name}
                                </p>
                                <p className="truncate text-[12px] text-[var(--text-muted)]">
                                    {auth.user?.email}
                                </p>
                            </div>

                            <div className="border-b border-[var(--border)] py-2">
                                <p className="mb-1 px-2 text-[11px] font-medium text-[var(--text-muted)]">
                                    Tema
                                </p>
                                <ThemeSwitch variant="menu" />
                            </div>

                            <div className="border-b border-[var(--border)] py-2">
                                <p className="mb-1.5 px-2 text-[11px] font-medium text-[var(--text-muted)]">
                                    Efek visual
                                </p>
                                <div className="px-2">
                                    <EffectsSwitch className="w-full justify-between" />
                                </div>
                            </div>

                            <div className="space-y-0.5 pt-1.5">
                                {androidApp?.available ? (
                                    <a
                                        href={androidApp.downloadUrl}
                                        role="menuitem"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex min-h-[44px] w-full items-center gap-2 rounded-[var(--r-sm)] px-2.5 text-left text-[13px] font-medium text-[var(--accent)] hover:bg-[var(--surface-hover)]"
                                    >
                                        <Smartphone className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                                        <span>Download Aplikasi Android</span>
                                    </a>
                                ) : (
                                    <button
                                        type="button"
                                        role="menuitem"
                                        disabled
                                        className="flex min-h-[44px] w-full cursor-not-allowed items-center justify-between gap-2 rounded-[var(--r-sm)] px-2.5 text-left text-[13px] text-[var(--text-faint)] opacity-75"
                                    >
                                        <span className="inline-flex items-center gap-2">
                                            <Smartphone className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                                            <span>Download Aplikasi</span>
                                        </span>
                                        <span className="text-[10px]">Segera</span>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => router.post('/logout')}
                                    className="flex min-h-[44px] w-full items-center gap-2 rounded-[var(--r-sm)] px-2.5 text-left text-[13px] font-medium text-[var(--danger)] hover:bg-[var(--surface-hover)]"
                                >
                                    <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                                    <span>Keluar</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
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
