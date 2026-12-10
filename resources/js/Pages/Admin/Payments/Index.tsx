import { router, useForm } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';
import { Textarea } from '@/Components/ui/Textarea';
import { formatRupiah } from '@/features/admin/types/admin';
import type {
    AdminPaymentItem,
    PaymentMethodOption,
} from '@/features/admin/types/admin';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatIndonesianDate } from '@/utils/date';

interface PaymentsIndexProps {
    payments: AdminPaymentItem[];
    pagination: {
        currentPage: number;
        lastPage: number;
        total: number;
    };
    filters: {
        bulan: string;
        pelanggan: string;
        metode: string;
    };
    workspaces: Array<{ id: number; name: string }>;
    methods: PaymentMethodOption[];
}

export default function Index({
    payments,
    pagination,
    filters,
    workspaces,
    methods,
}: PaymentsIndexProps) {
    const [voidTarget, setVoidTarget] = useState<AdminPaymentItem | null>(null);
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        reason: '',
    });

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        const params: Record<string, string> = {};
        if (merged.bulan !== '') params.bulan = merged.bulan;
        if (merged.pelanggan !== '') params.pelanggan = merged.pelanggan;
        if (merged.metode !== '') params.metode = merged.metode;

        router.get('/admin/payments', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleOpenVoid = (payment: AdminPaymentItem) => {
        clearErrors();
        setData('reason', '');
        setVoidTarget(payment);
    };

    const handleVoidSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!voidTarget) {
            return;
        }

        post(`/admin/payments/${voidTarget.id}/void`, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setVoidTarget(null);
            },
        });
    };

    const hasActiveFilter =
        filters.bulan !== '' || filters.pelanggan !== '' || filters.metode !== '';

    return (
        <AdminLayout title="Pembayaran" activeTab="payments">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                        Pembayaran
                    </h1>
                    <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                        Riwayat pembayaran manual dan perpanjangan langganan pelanggan.
                    </p>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap items-end gap-3">
                <div className="w-full sm:w-[170px]">
                    <Input
                        id="filter-month"
                        type="month"
                        label="Bulan"
                        value={filters.bulan}
                        onChange={(e) => applyFilter({ bulan: e.target.value })}
                    />
                </div>
                <div className="w-full sm:w-[220px]">
                    <Select
                        id="filter-customer"
                        label="Pelanggan"
                        value={filters.pelanggan}
                        onChange={(e) => applyFilter({ pelanggan: e.target.value })}
                        options={[
                            { value: '', label: 'Semua pelanggan' },
                            ...workspaces.map((w) => ({
                                value: String(w.id),
                                label: w.name,
                            })),
                        ]}
                    />
                </div>
                <div className="w-full sm:w-[170px]">
                    <Select
                        id="filter-method"
                        label="Metode"
                        value={filters.metode}
                        onChange={(e) => applyFilter({ metode: e.target.value })}
                        options={[
                            { value: '', label: 'Semua metode' },
                            ...methods.map((m) => ({
                                value: m.value,
                                label: m.label,
                            })),
                        ]}
                    />
                </div>
                {hasActiveFilter && (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            applyFilter({ bulan: '', pelanggan: '', metode: '' })
                        }
                    >
                        Reset filter
                    </Button>
                )}
            </div>

            <div className="mt-6">
                {payments.length === 0 ? (
                    <EmptyState
                        message="Belum ada data pembayaran yang sesuai filter."
                        actionLabel={hasActiveFilter ? 'Reset filter' : undefined}
                        onAction={
                            hasActiveFilter
                                ? () =>
                                      applyFilter({
                                          bulan: '',
                                          pelanggan: '',
                                          metode: '',
                                      })
                                : undefined
                        }
                    />
                ) : (
                    <div className="overflow-x-auto rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                    <th scope="col" className="px-4 py-2.5 font-normal">
                                        Tanggal
                                    </th>
                                    <th scope="col" className="px-4 py-2.5 font-normal">
                                        Pelanggan
                                    </th>
                                    <th scope="col" className="px-4 py-2.5 font-normal">
                                        Paket
                                    </th>
                                    <th scope="col" className="px-4 py-2.5 font-normal">
                                        Siklus
                                    </th>
                                    <th scope="col" className="px-4 py-2.5 font-normal">
                                        Total
                                    </th>
                                    <th scope="col" className="px-4 py-2.5 font-normal">
                                        Metode
                                    </th>
                                    <th scope="col" className="px-4 py-2.5 font-normal">
                                        Status
                                    </th>
                                    <th scope="col" className="px-4 py-2.5 font-normal">
                                        Pencatat
                                    </th>
                                    <th scope="col" className="px-4 py-2.5 text-right font-normal">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((payment) => (
                                    <tr
                                        key={payment.id}
                                        className="border-b border-[var(--border)] text-[13px] last:border-b-0"
                                    >
                                        <td className="tabular-nums px-4 py-3 text-[var(--text-muted)]">
                                            {formatIndonesianDate(payment.paidAt)}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-[var(--text)]">
                                            {payment.workspaceName}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Chip
                                                color={
                                                    payment.planCode === 'pro'
                                                        ? 'var(--palette-purple)'
                                                        : 'var(--palette-blue)'
                                                }
                                            >
                                                {payment.planName}
                                            </Chip>
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-muted)]">
                                            {payment.billingCycleLabel} x{payment.quantity}
                                        </td>
                                        <td className="tabular-nums px-4 py-3">
                                            <span className="font-medium">
                                                {formatRupiah(payment.totalAmount)}
                                            </span>
                                            {payment.isComplimentary && (
                                                <span className="ml-1.5 text-[11px] text-[var(--text-muted)]">
                                                    (Gratis)
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-muted)]">
                                            {payment.methodLabel}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Chip
                                                color={
                                                    payment.status === 'paid'
                                                        ? 'var(--status-published)'
                                                        : 'var(--danger)'
                                                }
                                                fgColor={
                                                    payment.status === 'paid'
                                                        ? 'var(--status-published-fg)'
                                                        : 'var(--danger)'
                                                }
                                                dot
                                            >
                                                {payment.statusLabel}
                                            </Chip>
                                            {payment.voidReason && (
                                                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                                                    {payment.voidReason}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-[12px] text-[var(--text-muted)]">
                                            {payment.recorderName}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1.5">
                                                {payment.hasProof && payment.proofUrl && (
                                                    <a
                                                        href={payment.proofUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex h-8 items-center gap-1 rounded-[var(--r-sm)] border border-[var(--border)] px-2.5 text-[12px] text-[var(--text)] hover:bg-[var(--surface-2)]"
                                                    >
                                                        <span>Bukti</span>
                                                        <ExternalLink
                                                            className="h-3 w-3"
                                                            strokeWidth={1.5}
                                                        />
                                                    </a>
                                                )}
                                                {payment.status === 'paid' && (
                                                    <Button
                                                        variant="danger"
                                                        onClick={() => handleOpenVoid(payment)}
                                                    >
                                                        Batalkan
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {pagination.lastPage > 1 && (
                    <div className="mt-4 flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                        <span>Total {pagination.total} pembayaran</span>
                        <div className="flex gap-2">
                            {pagination.currentPage > 1 && (
                                <Button
                                    variant="ghost"
                                    onClick={() =>
                                        router.get('/admin/payments', {
                                            ...filters,
                                            page: pagination.currentPage - 1,
                                        })
                                    }
                                >
                                    Sebelumnya
                                </Button>
                            )}
                            {pagination.currentPage < pagination.lastPage && (
                                <Button
                                    variant="ghost"
                                    onClick={() =>
                                        router.get('/admin/payments', {
                                            ...filters,
                                            page: pagination.currentPage + 1,
                                        })
                                    }
                                >
                                    Berikutnya
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <Modal
                isOpen={voidTarget !== null}
                onClose={() => setVoidTarget(null)}
                title="Batalkan pembayaran"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setVoidTarget(null)}>
                            Tutup
                        </Button>
                        <Button
                            type="submit"
                            form="void-payment-form"
                            variant="danger"
                            loading={processing}
                        >
                            Konfirmasi pembatalan
                        </Button>
                    </>
                }
            >
                <form
                    id="void-payment-form"
                    onSubmit={handleVoidSubmit}
                    className="space-y-4"
                    noValidate
                >
                    <p className="text-[13px] text-[var(--text-muted)]">
                        Pembayaran oleh <strong>{voidTarget?.workspaceName}</strong> sebesar{' '}
                        <strong>{formatRupiah(voidTarget?.totalAmount ?? 0)}</strong> akan
                        ditandai dibatalkan dan masa aktif pelanggan dihitung ulang.
                    </p>
                    <Textarea
                        id="void-reason"
                        label="Alasan pembatalan"
                        rows={3}
                        value={data.reason}
                        onChange={(e) => setData('reason', e.target.value)}
                        placeholder="Contoh: Salah nominal atau salah pilih pelanggan"
                        error={errors.reason}
                    />
                </form>
            </Modal>
        </AdminLayout>
    );
}
