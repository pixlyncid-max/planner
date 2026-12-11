import { Link, router, usePage } from '@inertiajs/react';
import {
    AtSign,
    BarChart3,
    Bell,
    Calendar,
    CheckSquare,
    ChevronDown,
    Clock,
    Layers,
    LayoutDashboard,
    LayoutList,
    ListChecks,
    LogOut,
    Megaphone,
    Menu,
    Settings,
    Smartphone,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AccountFilter } from '@/Components/domain/AccountFilter';
import { EffectsSwitch } from '@/Components/domain/EffectsSwitch';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { PixelIcon } from '@/Components/pixel/PixelIcon';
import { Banner } from '@/Components/ui/Banner';
import { Button } from '@/Components/ui/Button';
import { IconButton } from '@/Components/ui/IconButton';
import { Modal } from '@/Components/ui/Modal';
import { buildAdminContactHref } from '@/features/accounts/components/AccountsTab';
import { MobileBottomNav, MobileTopBar } from '@/Layouts/MobileLayout';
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
    bagian?: string;
    group: 'utama' | 'kelola' | 'lainnya';
    hidden?: boolean;
}

const NAV_ITEMS: NavItem[] = [
    { href: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, matchPrefix: '/dashboard', group: 'utama' },
    { href: '/konten', label: 'Content Planner', Icon: LayoutList, matchPrefix: '/konten', group: 'utama' },
    { href: '/calendar', label: 'Calendar', Icon: Calendar, matchPrefix: '/calendar', group: 'utama' },
    { href: '/tugas', label: 'Checklist To Do', Icon: CheckSquare, matchPrefix: '/tugas', group: 'utama' },
    { href: '/report', label: 'Report', Icon: BarChart3, matchPrefix: '/report', group: 'utama' },
    { href: '/akun', label: 'Akun media sosial', Icon: AtSign, matchPrefix: '/akun', group: 'kelola' },
    { href: '/pilar-konten', label: 'Pilar konten', Icon: Layers, matchPrefix: '/pilar-konten', group: 'kelola' },
    { href: '/template', label: 'Template checklist', Icon: ListChecks, matchPrefix: '/template', group: 'kelola' },
    { href: '/tim', label: 'Tim', Icon: Users, matchPrefix: '/tim', group: 'lainnya' },
    { href: '/pengaturan', label: 'Pengaturan', Icon: Settings, matchPrefix: '/pengaturan', group: 'lainnya' },
];

const NAV_GROUPS: { key: NavItem['group']; label: string }[] = [
    { key: 'utama', label: 'Utama' },
    { key: 'kelola', label: 'Kelola' },
    { key: 'lainnya', label: 'Lainnya' },
];

function expiryBannerKey(): string {
    const today = new Date().toISOString().slice(0, 10);
    return `planner.expiry_banner_dismissed.${today}`;
}

export function CustomerAppLayout({
    title,
    activeAccountId = null,
    showAccountFilter = true,
    headerActions,
    banners,
    children,
}: CustomerAppLayoutProps) {
    const {
        auth,
        accounts,
        impersonation,
        subscription,
        importantAnnouncements,
        popupAnnouncements,
        notifications,
        androidApp,
    } = usePage<PageProps>().props;
    const [dismissedPopupIds, setDismissedPopupIds] = useState<number[]>([]);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
    const [bellOpen, setBellOpen] = useState(false);
    const [expiryDismissed, setExpiryDismissed] = useState<boolean>(() => {
        if (typeof window === 'undefined') {
            return false;
        }
        try {
            return window.localStorage.getItem(expiryBannerKey()) === '1';
        } catch {
            return false;
        }
    });

    const avatarMenuRef = useRef<HTMLDivElement | null>(null);
    const bellMenuRef = useRef<HTMLDivElement | null>(null);

    const currentPath =
        typeof window !== 'undefined' ? window.location.pathname : '/dashboard';
    const currentBagian =
        typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('bagian')
            : null;
    const currentAccountParam =
        activeAccountId !== null
            ? String(activeAccountId)
            : typeof window !== 'undefined'
              ? new URLSearchParams(window.location.search).get('akun')
              : null;

    const buildHref = (path: string): string => {
        if (!currentAccountParam || path.startsWith('/pengaturan') || path === '/tim') {
            return path;
        }
        return `${path}?akun=${encodeURIComponent(currentAccountParam)}`;
    };

    useEffect(() => {
        if (!avatarMenuOpen && !bellOpen) {
            return;
        }

        const handleOutside = (event: MouseEvent) => {
            if (avatarMenuRef.current && !avatarMenuRef.current.contains(event.target as Node)) {
                setAvatarMenuOpen(false);
            }
            if (bellMenuRef.current && !bellMenuRef.current.contains(event.target as Node)) {
                setBellOpen(false);
            }
        };

        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setAvatarMenuOpen(false);
                setBellOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);

        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [avatarMenuOpen, bellOpen]);

    const isOwner = auth.user?.role === 'owner' || auth.user?.role === 'user';
    const daysLeft = subscription?.daysLeft ?? null;
    const contactHref = subscription?.adminContact
        ? buildAdminContactHref(subscription.adminContact)
        : null;
    const unreadCount = notifications?.unreadCount ?? 0;
    const latestNotifications = notifications?.latest ?? [];
    const userInitial = auth.user?.name?.charAt(0).toUpperCase() || 'U';

    const dismissExpiryBanner = () => {
        setExpiryDismissed(true);
        try {
            window.localStorage.setItem(expiryBannerKey(), '1');
        } catch {
            // Ignore storage errors
        }
    };

    const sidebarContent = (
        <div className="glass--strong flex h-full flex-col justify-between rounded-none border-y-0 border-l-0 px-3 py-5">
            <div>
                <div className="mb-6 flex items-center justify-between px-2.5">
                    <Link
                        href={buildHref('/dashboard')}
                        className="inline-flex items-center gap-2.5 text-[15px] leading-5 font-semibold text-[var(--text)]"
                    >
                        <PixelIcon name="logo-calendar" size={24} />
                        <span>Content Planner</span>
                    </Link>
                    <IconButton
                        aria-label="Tutup menu"
                        onClick={() => setDrawerOpen(false)}
                        className="lg:hidden"
                    >
                        <X className="h-4 w-4" strokeWidth={1.5} />
                    </IconButton>
                </div>

                <nav aria-label="Menu utama" className="space-y-4">
                    {NAV_GROUPS.map((group) => {
                        const items = NAV_ITEMS.filter((item) => {
                            if (item.group !== group.key || item.hidden) {
                                return false;
                            }
                            if (item.href === '/tim') {
                                return Boolean(subscription?.canManageTeam);
                            }
                            return true;
                        });
                        if (items.length === 0) {
                            return null;
                        }

                        return (
                            <div key={group.key}>
                                <p className="mb-1.5 px-2.5 text-[12px] leading-4 font-medium text-[var(--text-muted)]">
                                    {group.label}
                                </p>
                                <div className="space-y-1">
                                    {items.map(({ href, label, Icon, matchPrefix, bagian }) => {
                                        const active =
                                            matchPrefix === '/pengaturan'
                                                ? currentPath === '/pengaturan' &&
                                                  (bagian
                                                      ? currentBagian === bagian
                                                      : !['akun', 'pilar', 'template'].includes(currentBagian ?? ''))
                                                : currentPath.startsWith(matchPrefix);

                                        return (
                                            <Link
                                                key={href}
                                                href={buildHref(href)}
                                                onClick={() => setDrawerOpen(false)}
                                                aria-current={active ? 'page' : undefined}
                                                className={`flex h-9 items-center gap-2.5 rounded-[var(--r-md)] px-2.5 text-[13px] leading-5 font-medium transition-all duration-[var(--dur-fast)] ${
                                                    active
                                                        ? 'is-selected bg-[var(--surface-active)] text-[var(--text)]'
                                                        : 'border border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                                                }`}
                                            >
                                                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                                <span className="truncate">{label}</span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </nav>
            </div>

            {isOwner && subscription && (
                <div className="mt-6 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3">
                    <p className="text-[13px] leading-5 font-medium text-[var(--text)]">
                        Paket {subscription.planName ?? 'Starter'}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-4 text-[var(--text-muted)] tabular-nums">
                        {subscription.endsAtLabel
                            ? `s.d. ${subscription.endsAtLabel}`
                            : 'Belum diatur'}
                    </p>
                    <p
                        className={`mt-1 text-[12px] leading-4 font-medium tabular-nums ${
                            subscription.isReadOnly || (daysLeft !== null && daysLeft <= 7)
                                ? 'text-[var(--danger)]'
                                : 'text-[var(--text-muted)]'
                        }`}
                    >
                        {subscription.isReadOnly
                            ? 'Masa aktif berakhir'
                            : subscription.isGrace
                              ? 'Masa tenggang'
                              : daysLeft !== null
                                ? daysLeft === 0
                                    ? 'Berakhir hari ini'
                                    : `${daysLeft} hari lagi`
                                : subscription.statusLabel}
                    </p>
                </div>
            )}
        </div>
    );

    return (
        <div
            className={`flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)] ${
                impersonation ? 'border-2 border-[var(--danger)]' : ''
            }`}
        >
            {impersonation && (
                <div
                    role="alert"
                    className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2 bg-[var(--danger)] px-4 py-2 text-[12px] text-white"
                >
                    <div>
                        <strong>
                            Anda masuk sebagai {impersonation.targetName} (
                            {impersonation.workspaceName})
                        </strong>{' '}
                        &mdash; {impersonation.modeLabel} &mdash; Alasan:{' '}
                        {impersonation.reason} &mdash; sisa{' '}
                        <span className="tabular-nums">{impersonation.remainingMinutes}</span>{' '}
                        menit
                    </div>
                    <button
                        type="button"
                        onClick={() => router.post('/impersonate/stop')}
                        className="rounded-[var(--r-sm)] border border-white/40 bg-black/20 px-2.5 py-1 text-[12px] font-medium text-white hover:bg-black/30"
                    >
                        Keluar dari mode ini
                    </button>
                </div>
            )}
            {banners}
            {importantAnnouncements?.map((announcement) => (
                <Banner
                    key={announcement.id}
                    variant="warning"
                    message={`${announcement.title}: ${announcement.body}`}
                    onDismiss={() =>
                        router.post(
                            `/pengumuman/${announcement.id}/baca`,
                            {},
                            { preserveScroll: true },
                        )
                    }
                />
            ))}
            {isOwner && subscription?.isExpiringSoon && !expiryDismissed && (
                <Banner
                    variant="warning"
                    message={`Paket ${subscription.planName ?? 'Starter'} ${
                        daysLeft === 0
                            ? 'berakhir hari ini'
                            : `berakhir ${daysLeft ?? 0} hari lagi`
                    }. Hubungi admin untuk memperpanjang.`}
                    action={
                        contactHref ? (
                            <a
                                href={contactHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-7 items-center rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[12px] font-medium text-[var(--text)] hover:border-[var(--border-strong)]"
                            >
                                Hubungi admin
                            </a>
                        ) : undefined
                    }
                    onDismiss={dismissExpiryBanner}
                />
            )}
            {subscription?.isReadOnly && (
                <Banner
                    variant="readonly"
                    message="Paket Anda sudah berakhir. Data tetap bisa dilihat dan diunduh."
                />
            )}

            <div className="flex flex-1">
                <aside className="hidden w-[232px] shrink-0 lg:block">
                    <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
                </aside>

                {drawerOpen && (
                    <div className="fixed inset-0 z-50 flex lg:hidden">
                        <div
                            className="fixed inset-0 bg-[var(--scrim)]"
                            onClick={() => setDrawerOpen(false)}
                            aria-hidden="true"
                        />
                        <aside className="relative z-10 h-full w-[232px]">
                            {sidebarContent}
                        </aside>
                    </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col">
                    <MobileTopBar
                        title={title}
                        accounts={accounts}
                        activeAccountId={currentAccountParam ? Number(currentAccountParam) : null}
                        showAccountFilter={showAccountFilter}
                        unreadCount={unreadCount}
                        buildHref={buildHref}
                    />
                    <header className="hidden flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-transparent px-4 py-4 md:flex lg:px-8">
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

                            <div ref={bellMenuRef} className="relative">
                                <IconButton
                                    aria-label="Pemberitahuan"
                                    aria-expanded={bellOpen}
                                    title="Pemberitahuan"
                                    onClick={() => setBellOpen((prev) => !prev)}
                                    className="relative"
                                >
                                    <Bell className="h-4 w-4" strokeWidth={1.5} />
                                    {unreadCount > 0 && (
                                        <span
                                            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--accent)]"
                                            aria-label={`${unreadCount} belum dibaca`}
                                        />
                                    )}
                                </IconButton>

                                {bellOpen && (
                                    <div className="glass--strong absolute right-0 z-40 mt-1.5 w-[320px] sm:w-[360px] rounded-[var(--r-lg)]">
                                        <div className="flex items-center justify-between border-b border-[var(--border)] px-3.5 py-2.5">
                                            <span className="text-[13px] font-semibold text-[var(--text)]">
                                                Pemberitahuan
                                            </span>
                                            <Link
                                                href="/pemberitahuan"
                                                onClick={() => setBellOpen(false)}
                                                className="text-[12px] font-medium text-[var(--accent)] hover:underline"
                                            >
                                                Lihat semua
                                            </Link>
                                        </div>

                                        {latestNotifications.length === 0 ? (
                                            <p className="px-3.5 py-6 text-center text-[13px] text-[var(--text-muted)]">
                                                Belum ada pemberitahuan.
                                            </p>
                                        ) : (
                                            <ul className="max-h-[340px] divide-y divide-[var(--border)] overflow-y-auto">
                                                {latestNotifications.map((item) => {
                                                    const Icon = item.kind.startsWith('subscription')
                                                        ? Clock
                                                        : Megaphone;
                                                    return (
                                                        <li
                                                            key={item.id}
                                                            className={`px-3.5 py-2.5 ${
                                                                !item.readAt
                                                                    ? 'border-l-[3px] border-l-[var(--accent)] bg-[var(--bg)]'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <div className="flex items-start gap-2.5">
                                                                <Icon
                                                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                                                                    strokeWidth={1.5}
                                                                />
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="text-[13px] font-medium text-[var(--text)]">
                                                                        {item.title}
                                                                    </p>
                                                                    {item.body && (
                                                                        <p className="mt-0.5 line-clamp-2 text-[12px] text-[var(--text-muted)]">
                                                                            {item.body}
                                                                        </p>
                                                                    )}
                                                                    <p className="mt-1 text-[11px] text-[var(--text-faint)]">
                                                                        {item.relativeTime}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </div>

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
                                        className="glass--strong absolute right-0 z-40 mt-1.5 w-[224px] rounded-[var(--r-lg)] p-2"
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

                                        <div className="pt-1.5 space-y-0.5">
                                            {androidApp?.available ? (
                                                <a
                                                    href={androidApp.downloadUrl}
                                                    role="menuitem"
                                                    onClick={() => setAvatarMenuOpen(false)}
                                                    className="flex h-8 w-full items-center gap-2 rounded-[var(--r-sm)] px-2.5 text-left text-[13px] font-medium text-[var(--accent)] hover:bg-[var(--surface-hover)]"
                                                >
                                                    <Smartphone className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                                                    <span>Download Aplikasi Android</span>
                                                </a>
                                            ) : (
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    disabled
                                                    title="File aplikasi Android belum tersedia"
                                                    className="flex h-8 w-full cursor-not-allowed items-center justify-between gap-2 rounded-[var(--r-sm)] px-2.5 text-left text-[13px] text-[var(--text-faint)] opacity-75"
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <Smartphone className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                                                        <span>Download Aplikasi</span>
                                                    </span>
                                                    <span className="text-[10px]">Segera</span>
                                                </button>
                                            )}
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

                    <main className="flex-1 px-4 pt-5 pb-28 md:pb-8 lg:p-8">{children}</main>
                </div>
            </div>
            <MobileBottomNav
                currentPath={currentPath}
                buildHref={buildHref}
                isReadOnly={Boolean(subscription?.isReadOnly)}
                canManageTeam={Boolean(subscription?.canManageTeam)}
            />
            {(() => {
                const activePopup =
                    popupAnnouncements?.find((item) => !dismissedPopupIds.includes(item.id)) ??
                    null;

                const acknowledgePopup = (id: number) => {
                    setDismissedPopupIds((prev) => [...prev, id]);
                    router.post(`/pengumuman/${id}/baca`, {}, { preserveScroll: true });
                };

                return (
                    <Modal
                        isOpen={activePopup !== null}
                        onClose={() => {
                            if (activePopup) {
                                acknowledgePopup(activePopup.id);
                            }
                        }}
                        title={activePopup?.title ?? ''}
                        footer={
                            activePopup ? (
                                <Button
                                    type="button"
                                    variant="primary"
                                    onClick={() => acknowledgePopup(activePopup.id)}
                                >
                                    Mengerti
                                </Button>
                            ) : undefined
                        }
                    >
                        {activePopup && (
                            <div className="space-y-3">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-[var(--r-xs)] px-2 py-0.5 text-[11px] font-medium ${
                                        activePopup.level === 'important'
                                            ? 'bg-[color-mix(in_srgb,var(--warning)_18%,transparent)] text-[var(--warning)]'
                                            : 'bg-[var(--surface-active)] text-[var(--accent)]'
                                    }`}
                                >
                                    <Megaphone className="h-3 w-3" aria-hidden="true" />
                                    {activePopup.levelLabel}
                                </span>
                                <p className="whitespace-pre-line text-[14px] leading-6 text-[var(--text)]">
                                    {activePopup.body}
                                </p>
                            </div>
                        )}
                    </Modal>
                );
            })()}
        </div>
    );
}
