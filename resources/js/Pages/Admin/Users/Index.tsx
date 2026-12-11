import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminUserModal } from '@/Components/domain/AdminUserModal';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { ImpersonateModal } from '@/features/admin/components/ImpersonateModal';
import { RecordPaymentModal } from '@/features/admin/components/RecordPaymentModal';
import { ResetPasswordModal } from '@/features/admin/components/ResetPasswordModal';
import { RowActionMenu } from '@/features/admin/components/RowActionMenu';
import type {
    AdminCustomerItem,
    AdminPlanItem,
    PaymentMethodOption,
    SubscriptionStateStatus,
} from '@/features/admin/types/admin';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatIndonesianDate } from '@/utils/date';

interface AdminUsersIndexProps {
    users: AdminCustomerItem[];
    filters: { q: string };
    stats: {
        total: number;
        active: number;
        expired: number;
    };
    plans: AdminPlanItem[];
    methods: PaymentMethodOption[];
}

function getStatusAppearance(status: SubscriptionStateStatus): {
    color: string;
    fgColor: string;
} {
    switch (status) {
        case 'active':
            return {
                color: 'var(--status-published)',
                fgColor: 'var(--status-published-fg)',
            };
        case 'expiring_soon':
            return {
                color: 'var(--palette-orange)',
                fgColor: 'var(--palette-orange)',
            };
        case 'grace':
            return {
                color: 'var(--status-review)',
                fgColor: 'var(--status-review-fg)',
            };
        case 'expired':
            return {
                color: 'var(--danger)',
                fgColor: 'var(--danger)',
            };
        case 'suspended':
            return {
                color: 'var(--status-idea)',
                fgColor: 'var(--status-idea-fg)',
            };
    }
}

function formatDaysRemaining(days: number | null): string | null {
    if (days === null) {
        return null;
    }
    if (days === 0) {
        return 'Hari ini';
    }
    if (days > 0) {
        return `${days} hari lagi`;
    }
    return `Lewat ${Math.abs(days)} hari`;
}

export default function Index({
    users,
    filters,
    stats,
    plans,
    methods,
}: AdminUsersIndexProps) {
    const [search, setSearch] = useState(filters.q);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<AdminCustomerItem | null>(null);
    const [deletingUser, setDeletingUser] = useState<AdminCustomerItem | null>(null);
    const [resettingUser, setResettingUser] = useState<AdminCustomerItem | null>(null);
    const [impersonatingUser, setImpersonatingUser] = useState<AdminCustomerItem | null>(null);
    const [paymentTarget, setPaymentTarget] = useState<{
        customer: AdminCustomerItem;
        cycle: 'monthly' | 'yearly';
    } | null>(null);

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

    const handleToggleActive = (user: AdminCustomerItem) => {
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
        <AdminLayout title="Kelola pengguna" activeTab="users">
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
                        <span>Tambah pelanggan</span>
                    </Button>
                </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 sm:max-w-md">
                <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                    <span className="block text-[12px] text-[var(--text-muted)]">
                        Total pelanggan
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
                        Kedaluwarsa / Nonaktif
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
                                ? `Tidak ada pelanggan yang cocok dengan '${filters.q}'.`
                                : 'Belum ada pelanggan terdaftar. Klik Tambah pelanggan untuk mulai.'
                        }
                        actionLabel={filters.q !== '' ? 'Hapus pencarian' : 'Tambah pelanggan'}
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
                                        Siklus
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
                                    const appearance = getStatusAppearance(user.status);
                                    const daysText = formatDaysRemaining(user.daysRemaining);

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
                                                    {user.username ? ` · @${user.username}` : ''}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Chip
                                                    color={
                                                        user.planCode === 'pro'
                                                            ? 'var(--palette-purple)'
                                                            : 'var(--palette-blue)'
                                                    }
                                                >
                                                    {user.planName}
                                                </Chip>
                                            </td>
                                            <td className="px-4 py-3 text-[var(--text-muted)]">
                                                {user.subscriptionPlanLabel}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Chip
                                                        color={appearance.color}
                                                        fgColor={appearance.fgColor}
                                                        dot
                                                    >
                                                        {user.statusLabel}
                                                    </Chip>
                                                    <span className="tabular-nums text-[12px] text-[var(--text-muted)]">
                                                        {formatIndonesianDate(
                                                            user.subscriptionEndsAt,
                                                        )}
                                                        {daysText ? ` · ${daysText}` : ''}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="tabular-nums px-4 py-3 text-[12px] text-[var(--text-muted)]">
                                                {user.accountsCount} akun, {user.contentsCount}{' '}
                                                konten
                                                {user.canAddMembers
                                                    ? `, ${user.membersCount} anggota`
                                                    : ''}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap items-center justify-end gap-1.5">
                                                    <Button
                                                        variant="secondary"
                                                        onClick={() =>
                                                            setPaymentTarget({
                                                                customer: user,
                                                                cycle: 'monthly',
                                                            })
                                                        }
                                                    >
                                                        +1 Bulan
                                                    </Button>
                                                    <Button
                                                        variant="secondary"
                                                        onClick={() =>
                                                            setPaymentTarget({
                                                                customer: user,
                                                                cycle: 'yearly',
                                                            })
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
                                                        onClick={() => setImpersonatingUser(user)}
                                                    >
                                                        Masuk sebagai
                                                    </Button>
                                                    <RowActionMenu
                                                        ariaLabel={`Aksi lainnya untuk ${user.name}`}
                                                        items={[
                                                            {
                                                                label: 'Reset sandi',
                                                                onSelect: () =>
                                                                    setResettingUser(user),
                                                            },
                                                            {
                                                                label: 'Riwayat pembayaran',
                                                                onSelect: () => {
                                                                    if (user.workspaceId) {
                                                                        router.get(
                                                                            `/admin/payments?pelanggan=${user.workspaceId}`,
                                                                        );
                                                                    }
                                                                },
                                                            },
                                                            {
                                                                label: user.isActive
                                                                    ? 'Nonaktifkan'
                                                                    : 'Aktifkan',
                                                                onSelect: () =>
                                                                    handleToggleActive(user),
                                                            },
                                                            {
                                                                label: 'Hapus pelanggan',
                                                                danger: true,
                                                                onSelect: () =>
                                                                    setDeletingUser(user),
                                                            },
                                                        ]}
                                                    />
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

            <AdminUserModal
                isOpen={modalOpen}
                user={editingUser}
                plans={plans}
                methods={methods}
                onClose={() => setModalOpen(false)}
            />

            <RecordPaymentModal
                isOpen={paymentTarget !== null}
                customer={paymentTarget?.customer ?? null}
                initialCycle={paymentTarget?.cycle}
                plans={plans}
                methods={methods}
                onClose={() => setPaymentTarget(null)}
            />

            <ResetPasswordModal
                isOpen={resettingUser !== null}
                customer={resettingUser}
                onClose={() => setResettingUser(null)}
            />

            <ImpersonateModal
                isOpen={impersonatingUser !== null}
                customer={impersonatingUser}
                onClose={() => setImpersonatingUser(null)}
            />

            <Modal
                isOpen={deletingUser !== null}
                onClose={() => setDeletingUser(null)}
                title="Hapus pelanggan"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setDeletingUser(null)}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={handleDelete}>
                            Hapus pelanggan
                        </Button>
                    </>
                }
            >
                <p className="text-[13px] leading-5 text-[var(--text-muted)]">
                    Pelanggan "{deletingUser?.name}" akan dihapus lunak. Data pelanggan dapat
                    dipulihkan sebelum masa pembersihan otomatis berakhir. Lanjutkan?
                </p>
            </Modal>
        </AdminLayout>
    );
}
