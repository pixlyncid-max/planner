import { Head, router, usePage } from '@inertiajs/react';
import { LogOut, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminUserModal } from '@/Components/domain/AdminUserModal';
import type { AdminUserItem } from '@/Components/domain/AdminUserModal';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Toast } from '@/Components/ui/Toast';
import type { ToastVariant } from '@/Components/ui/Toast';
import type { PageProps } from '@/types';
import { formatIndonesianDate } from '@/utils/date';

interface AdminUsersIndexProps {
    users: AdminUserItem[];
    filters: { q: string };
    stats: {
        total: number;
        active: number;
        expired: number;
    };
}

export default function Index({ users, filters, stats }: AdminUsersIndexProps) {
    const { auth, flash } = usePage<PageProps>().props;
    const [search, setSearch] = useState(filters.q);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);
    const [deletingUser, setDeletingUser] = useState<AdminUserItem | null>(null);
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

    useEffect(() => {
        const timer = window.setTimeout(() => {
            if (search.trim() !== filters.q.trim()) {
                router.get(
                    '/admin/users',
                    search.trim() !== '' ? { q: search.trim() } : {},
                    { preserveState: true, preserveScroll: true, replace: true },
                );
            }
        }, 250);

        return () => window.clearTimeout(timer);
    }, [search, filters.q]);

    const handleRenew = (user: AdminUserItem, plan: 'monthly' | 'yearly') => {
        router.post(
            `/admin/users/${user.id}/renew`,
            { plan },
            { preserveScroll: true },
        );
    };

    const handleToggleActive = (user: AdminUserItem) => {
        router.post(
            `/admin/users/${user.id}/toggle-active`,
            {},
            { preserveScroll: true },
        );
    };

    const handleDelete = () => {
        if (!deletingUser) {
            return;
        }

        router.delete(`/admin/users/${deletingUser.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeletingUser(null),
        });
    };

    return (
        <>
            <Head title="Kelola pengguna" />
            <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
                <header className="border-b border-[var(--border)] bg-[var(--sidebar)] px-4 py-4 lg:px-8">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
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
                </header>

                <main className="mx-auto max-w-6xl px-4 py-7 lg:px-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                            Kelola pengguna
                        </h1>

                        <div className="flex w-full items-center gap-2 sm:w-auto">
                            <div className="flex-1 sm:w-[220px] sm:flex-initial">
                                <Input
                                    type="search"
                                    isSearch
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onClear={() => setSearch('')}
                                    placeholder="Cari nama atau email"
                                    aria-label="Cari pengguna"
                                />
                            </div>
                            <Button
                                variant="primary"
                                onClick={() => {
                                    setEditingUser(null);
                                    setModalOpen(true);
                                }}
                            >
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                <span>Tambah pengguna</span>
                            </Button>
                        </div>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-3 sm:max-w-md">
                        <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                            <span className="block text-[12px] text-[var(--text-muted)]">
                                Total pengguna
                            </span>
                            <span className="tabular-nums text-[18px] font-semibold">
                                {stats.total}
                            </span>
                        </div>
                        <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                            <span className="block text-[12px] text-[var(--text-muted)]">
                                Aktif
                            </span>
                            <span className="tabular-nums text-[18px] font-semibold text-[var(--status-published-fg)]">
                                {stats.active}
                            </span>
                        </div>
                        <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                            <span className="block text-[12px] text-[var(--text-muted)]">
                                Kedaluwarsa
                            </span>
                            <span className="tabular-nums text-[18px] font-semibold text-[var(--danger)]">
                                {stats.expired}
                            </span>
                        </div>
                    </div>

                    <div className="mt-6">
                        {users.length === 0 ? (
                            <EmptyState
                                message={
                                    filters.q !== ''
                                        ? `Tidak ada pengguna yang cocok dengan '${filters.q}'.`
                                        : 'Belum ada pengguna terdaftar. Klik Tambah pengguna untuk mulai.'
                                }
                                actionLabel={filters.q !== '' ? 'Hapus pencarian' : 'Tambah pengguna'}
                                onAction={() => {
                                    if (filters.q !== '') {
                                        setSearch('');
                                    } else {
                                        setEditingUser(null);
                                        setModalOpen(true);
                                    }
                                }}
                            />
                        ) : (
                            <div className="overflow-x-auto rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                                <table className="w-full border-collapse text-left">
                                    <thead>
                                        <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                            <th scope="col" className="px-4 py-2.5 font-normal">
                                                Pengguna
                                            </th>
                                            <th scope="col" className="px-4 py-2.5 font-normal">
                                                Paket
                                            </th>
                                            <th scope="col" className="px-4 py-2.5 font-normal">
                                                Masa aktif
                                            </th>
                                            <th scope="col" className="px-4 py-2.5 font-normal">
                                                Data
                                            </th>
                                            <th scope="col" className="px-4 py-2.5 text-right font-normal">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user) => {
                                            const statusLabel = !user.isActive
                                                ? 'Nonaktif'
                                                : user.hasActiveSubscription
                                                  ? 'Aktif'
                                                  : 'Kedaluwarsa';

                                            const statusColor = !user.isActive
                                                ? 'var(--status-idea)'
                                                : user.hasActiveSubscription
                                                  ? 'var(--status-published)'
                                                  : 'var(--danger)';

                                            const statusFg = !user.isActive
                                                ? 'var(--status-idea-fg)'
                                                : user.hasActiveSubscription
                                                  ? 'var(--status-published-fg)'
                                                  : 'var(--danger)';

                                            return (
                                                <tr
                                                    key={user.id}
                                                    className="border-b border-[var(--border)] text-[13px] last:border-b-0"
                                                >
                                                    <td className="px-4 py-3">
                                                        <div className="font-medium text-[var(--text)]">
                                                            {user.name}
                                                        </div>
                                                        <div className="text-[12px] text-[var(--text-muted)]">
                                                            {user.email}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <Chip color="var(--palette-blue)">
                                                            {user.subscriptionPlanLabel}
                                                        </Chip>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <Chip
                                                                color={statusColor}
                                                                fgColor={statusFg}
                                                                dot
                                                            >
                                                                {statusLabel}
                                                            </Chip>
                                                            <span className="tabular-nums text-[12px] text-[var(--text-muted)]">
                                                                {formatIndonesianDate(
                                                                    user.subscriptionEndsAt,
                                                                )}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="tabular-nums px-4 py-3 text-[12px] text-[var(--text-muted)]">
                                                        {user.accountsCount} akun, {user.contentsCount} konten
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-wrap justify-end gap-1.5">
                                                            <Button
                                                                variant="secondary"
                                                                onClick={() =>
                                                                    handleRenew(user, 'monthly')
                                                                }
                                                            >
                                                                +1 Bulan
                                                            </Button>
                                                            <Button
                                                                variant="secondary"
                                                                onClick={() =>
                                                                    handleRenew(user, 'yearly')
                                                                }
                                                            >
                                                                +1 Tahun
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                onClick={() => {
                                                                    setEditingUser(user);
                                                                    setModalOpen(true);
                                                                }}
                                                            >
                                                                Ubah
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                onClick={() =>
                                                                    handleToggleActive(user)
                                                                }
                                                            >
                                                                {user.isActive
                                                                    ? 'Nonaktifkan'
                                                                    : 'Aktifkan'}
                                                            </Button>
                                                            <Button
                                                                variant="danger"
                                                                onClick={() => setDeletingUser(user)}
                                                            >
                                                                Hapus
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </main>

                <AdminUserModal
                    isOpen={modalOpen}
                    user={editingUser}
                    onClose={() => setModalOpen(false)}
                />

                <Modal
                    isOpen={deletingUser !== null}
                    onClose={() => setDeletingUser(null)}
                    title="Hapus pengguna"
                    footer={
                        <>
                            <Button variant="ghost" onClick={() => setDeletingUser(null)}>
                                Batal
                            </Button>
                            <Button variant="danger" onClick={handleDelete}>
                                Hapus pengguna
                            </Button>
                        </>
                    }
                >
                    <p className="text-[13px] leading-5 text-[var(--text-muted)]">
                        Akun pengguna "{deletingUser?.name}" beserta seluruh akun media sosial dan kontennya akan dihapus permanen. Lanjutkan?
                    </p>
                </Modal>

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
