import { Head, Link, router, usePage } from '@inertiajs/react';
import { LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { Button } from '@/Components/ui/Button';
import { Toast } from '@/Components/ui/Toast';
import type { ToastVariant } from '@/Components/ui/Toast';
import type { AdminTabKey } from '@/features/admin/types/admin';
import type { PageProps } from '@/types';

interface AdminNavTab {
    key: AdminTabKey;
    label: string;
    href: string;
}

const ADMIN_TABS: AdminNavTab[] = [
    { key: 'users', label: 'Pengguna', href: '/admin/users' },
    { key: 'tokens', label: 'Token', href: '/admin/tokens' },
    { key: 'payments', label: 'Pembayaran', href: '/admin/payments' },
    { key: 'plans', label: 'Paket dan harga', href: '/admin/plans' },
    { key: 'coupons', label: 'Kupon', href: '/admin/coupons' },
    { key: 'summary', label: 'Ringkasan', href: '/admin/summary' },
    { key: 'announcements', label: 'Pengumuman', href: '/admin/announcements' },
    { key: 'activity-logs', label: 'Log aktivitas', href: '/admin/activity-logs' },
    { key: 'settings', label: 'Pengaturan', href: '/admin/settings' },
];

export interface AdminLayoutProps {
    title: string;
    activeTab: AdminTabKey;
    children: ReactNode;
}

export function AdminLayout({ title, activeTab, children }: AdminLayoutProps) {
    const { auth, flash } = usePage<PageProps>().props;
    const [toast, setToast] = useState<{
        message: string;
        variant: ToastVariant;
    } | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ message: flash.success, variant: 'default' });
        } else if (flash?.error) {
            setToast({ message: flash.error, variant: 'error' });
        }
    }, [flash?.success, flash?.error]);

    return (
        <>
            <Head title={title} />
            <div data-effects="lite" className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
                <header className="border-b border-[var(--border)] bg-[var(--sidebar)] px-4 pt-4 lg:px-8">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 pb-3">
                        <div>
                            <span className="text-[16px] font-semibold text-[var(--text)]">
                                Content Planner Admin
                            </span>
                            <p className="text-[12px] text-[var(--text-muted)]">
                                Masuk sebagai {auth.user?.email}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <ThemeSwitch />
                            <Button
                                variant="ghost"
                                onClick={() => router.post('/logout')}
                            >
                                <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                <span>Keluar</span>
                            </Button>
                        </div>
                    </div>

                    <nav
                        aria-label="Navigasi admin"
                        className="mx-auto flex max-w-6xl items-center gap-5 overflow-x-auto"
                    >
                        {ADMIN_TABS.map((tab) => {
                            const isActive = tab.key === activeTab;
                            return (
                                <Link
                                    key={tab.key}
                                    href={tab.href}
                                    className={`whitespace-nowrap border-b-2 pb-2.5 text-[13px] font-medium transition-colors ${
                                        isActive
                                            ? 'border-[var(--accent)] text-[var(--text)]'
                                            : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
                                    }`}
                                >
                                    {tab.label}
                                </Link>
                            );
                        })}
                    </nav>
                </header>

                <main className="mx-auto max-w-6xl px-4 py-7 lg:px-8">
                    {children}
                </main>

                {toast && (
                    <Toast
                        message={toast.message}
                        variant={toast.variant}
                        onDismiss={() => setToast(null)}
                    />
                )}
            </div>
        </>
    );
}
