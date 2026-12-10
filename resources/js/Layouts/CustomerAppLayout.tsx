import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Bell,
    Calendar,
    CheckSquare,
    ChevronDown,
    LayoutDashboard,
    LayoutList,
    LogOut,
    Menu,
    Settings,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AccountFilter } from '@/Components/domain/AccountFilter';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { Banner } from '@/Components/ui/Banner';
import { IconButton } from '@/Components/ui/IconButton';
import type { PageProps } from '@/types';

export interface CustomerAppLayoutProps {
    title: string;
    activeAccountId?: number | null;
    showAccountFilter?: boolean;
    headerActions?: ReactNode;
    banners?: ReactNode;
    children: ReactNode;
}

interface NavItem {
    href: string;
    label: string;
    Icon: typeof LayoutDashboard;
    matchPrefix: string;
    hidden?: boolean;
}

const NAV_ITEMS: NavItem[] = [
    { href: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, matchPrefix: '/dashboard' },
    { href: '/konten', label: 'Content Planner', Icon: LayoutList, matchPrefix: '/konten' },
    { href: '/calendar', label: 'Calendar', Icon: Calendar, matchPrefix: '/calendar' },
    { href: '/tugas', label: 'Checklist To Do', Icon: CheckSquare, matchPrefix: '/tugas' },
    { href: '/report', label: 'Report', Icon: BarChart3, matchPrefix: '/report' },
    { href: '/tim', label: 'Tim', Icon: Users, matchPrefix: '/tim', hidden: true },
    { href: '/pengaturan', label: 'Pengaturan', Icon: Settings, matchPrefix: '/pengaturan' },
];

export function CustomerAppLayout({
    title,
    activeAccountId = null,
    showAccountFilter = true,
    headerActions,
    banners,
    children,
}: CustomerAppLayoutProps) {
    const { auth, accounts, subscription } = usePage<PageProps>().props;
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
    const avatarMenuRef = useRef<HTMLDivElement | null>(null);

    const currentPath =
        typeof window !== 'undefined' ? window.location.pathname : '/dashboard';
    const currentAccountParam =
        activeAccountId !== null
            ? String(activeAccountId)
            : typeof window !== 'undefined'
              ? new URLSearchParams(window.location.search).get('akun')
              : null;

    const buildHref = (path: string): string => {
        if (!currentAccountParam || path === '/pengaturan' || path === '/tim') {
            return path;
        }
        return `${path}?akun=${encodeURIComponent(currentAccountParam)}`;
    };

    useEffect(() => {
        if (!avatarMenuOpen) {
            return;
        }

        const handleOutside = (event: MouseEvent) => {
            if (avatarMenuRef.current && !avatarMenuRef.current.contains(event.target as Node)) {
                setAvatarMenuOpen(false);
            }
        };

        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setAvatarMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);

        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [avatarMenuOpen]);

    const isOwner = auth.user?.role === 'owner' || auth.user?.role === 'user';
    const mockPackage = {
        name: subscription?.planLabel ? `Paket ${subscription.planLabel}` : 'Paket Pro',
        endsAtLabel: subscription?.endsAtLabel ?? '10 Des 2026',
        daysLeft: 19,
    };

    const userInitial = auth.user?.name?.charAt(0).toUpperCase() || 'U';

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between bg-[var(--sidebar)] px-3 py-5">
            <div>
                <div className="mb-5 flex items-center justify-between px-2.5">
                    <Link
                        href={buildHref('/dashboard')}
                        className="text-[15px] leading-5 font-semibold text-[var(--text)]"
                    >
                        Content Planner
                    </Link>
                    <IconButton
                        aria-label="Tutup menu"
                        onClick={() => setDrawerOpen(false)}
                        className="lg:hidden"
                    >
                        <X className="h-4 w-4" strokeWidth={1.5} />
                    </IconButton>
                </div>

                <nav aria-label="Menu utama" className="space-y-0.5">
                    {NAV_ITEMS.filter((item) => !item.hidden).map(({ href, label, Icon, matchPrefix }) => {
                        const active = currentPath.startsWith(matchPrefix);

                        return (
                            <Link
                                key={href}
                                href={buildHref(href)}
                                onClick={() => setDrawerOpen(false)}
                                aria-current={active ? 'page' : undefined}
                                className={`flex h-9 items-center gap-2.5 rounded-[var(--r-sm)] px-2.5 text-[13px] leading-5 font-medium transition-colors duration-[var(--dur-fast)] ${
                                    active
                                        ? 'bg-[var(--surface-active)] text-[var(--text)]'
                                        : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                                }`}
                            >
                                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                <span className="truncate">{label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {isOwner && (
                <div className="mt-6 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3">
                    <p className="text-[13px] leading-5 font-medium text-[var(--text)]">
                        {mockPackage.name}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-4 text-[var(--text-muted)] tabular-nums">
                        s.d. {mockPackage.endsAtLabel}
                    </p>
                    <p
                        className={`mt-1 text-[12px] leading-4 font-medium tabular-nums ${
                            mockPackage.daysLeft <= 7
                                ? 'text-[var(--danger)]'
                                : 'text-[var(--text-muted)]'
                        }`}
                    >
                        {mockPackage.daysLeft} hari lagi
                    </p>
                </div>
            )}
        </div>
    );

    return (
        <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
            {banners}
            {subscription?.isReadOnly && (
                <Banner
                    variant="readonly"
                    message="Paket Anda sudah berakhir. Data tetap bisa dilihat dan diunduh."
                />
            )}

            <div className="flex flex-1">
                <aside className="hidden w-[236px] shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] lg:block">
                    <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
                </aside>

                {drawerOpen && (
                    <div className="fixed inset-0 z-50 flex lg:hidden">
                        <div
                            className="fixed inset-0 bg-[var(--scrim)]"
                            onClick={() => setDrawerOpen(false)}
                            aria-hidden="true"
                        />
                        <aside className="relative z-10 h-full w-[236px] border-r border-[var(--border)] bg-[var(--sidebar)] shadow-[var(--shadow-float)]">
                            {sidebarContent}
                        </aside>
                    </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg)] px-4 py-4 lg:px-8">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <IconButton
                                aria-label="Buka menu"
                                onClick={() => setDrawerOpen(true)}
                                className="lg:hidden"
                            >
                                <Menu className="h-4 w-4" strokeWidth={1.5} />
                            </IconButton>
                            <h1 className="truncate text-[22px] leading-7 font-semibold tracking-[-0.01em] text-[var(--text)] lg:text-[28px] lg:leading-[34px]">
                                {title}
                            </h1>
                        </div>

                        <div className="flex items-center gap-2">
                            {headerActions}
                            {showAccountFilter && (
                                <AccountFilter
                                    accounts={accounts}
                                    activeAccountId={
                                        currentAccountParam ? Number(currentAccountParam) : null
                                    }
                                />
                            )}

                            <IconButton
                                aria-label="Pemberitahuan"
                                title="Pemberitahuan"
                                onClick={() => router.get('/pemberitahuan')}
                            >
                                <Bell className="h-4 w-4" strokeWidth={1.5} />
                            </IconButton>

                            <div ref={avatarMenuRef} className="relative">
                                <button
                                    type="button"
                                    aria-haspopup="menu"
                                    aria-expanded={avatarMenuOpen}
                                    aria-label="Menu akun pengguna"
                                    onClick={() => setAvatarMenuOpen((prev) => !prev)}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 text-[13px] font-medium text-[var(--text)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                                >
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface-active)] text-[11px] font-semibold text-[var(--text)]">
                                        {userInitial}
                                    </span>
                                    <ChevronDown
                                        className="h-3.5 w-3.5 text-[var(--text-muted)]"
                                        strokeWidth={1.5}
                                        aria-hidden="true"
                                    />
                                </button>

                                {avatarMenuOpen && (
                                    <div
                                        role="menu"
                                        className="absolute right-0 z-40 mt-1.5 w-[224px] rounded-[var(--r-md)] border border-[var(--border-strong)] bg-[var(--surface)] p-2 shadow-[var(--shadow-float)]"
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

                                        <div className="pt-1.5 space-y-0.5">
                                            <Link
                                                href="/pengaturan"
                                                role="menuitem"
                                                onClick={() => setAvatarMenuOpen(false)}
                                                className="flex h-8 items-center gap-2 rounded-[var(--r-sm)] px-2.5 text-[13px] text-[var(--text)] hover:bg-[var(--surface-hover)]"
                                            >
                                                <Settings className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.5} aria-hidden="true" />
                                                <span>Pengaturan</span>
                                            </Link>
                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={() => router.post('/logout')}
                                                className="flex h-8 w-full items-center gap-2 rounded-[var(--r-sm)] px-2.5 text-left text-[13px] text-[var(--danger)] hover:bg-[var(--surface-hover)]"
                                            >
                                                <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                                <span>Keluar</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 px-4 py-6 lg:px-8 lg:py-7">{children}</main>
                </div>
            </div>
        </div>
    );
}
