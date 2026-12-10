import { router, useForm } from '@inertiajs/react';
import { History, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';
import { SlideOver } from '@/Components/ui/SlideOver';
import { Textarea } from '@/Components/ui/Textarea';
import { formatRupiah } from '@/features/admin/types/admin';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatIndonesianDate } from '@/utils/date';

interface CouponRedemptionItem {
    id: number;
    workspaceName: string;
    discountAmount: number;
    freeDays: number;
    redeemedAt: string;
    paymentStatus: string;
}

interface CouponItem {
    id: number;
    code: string;
    name: string;
    type: 'percent' | 'fixed' | 'free_days';
    typeLabel: string;
    value: number;
    valueFormatted: string;
    planId: number | null;
    planName: string;
    billingCycle: 'monthly' | 'yearly' | null;
    billingCycleLabel: string;
    validFrom: string | null;
    validUntil: string | null;
    maxRedemptions: number | null;
    onePerWorkspace: boolean;
    isActive: boolean;
    note: string;
    redemptionsCount: number;
    redemptions: CouponRedemptionItem[];
}

interface CouponsIndexProps {
    coupons: CouponItem[];
    plans: Array<{ id: number; name: string }>;
    types: Array<{ value: 'percent' | 'fixed' | 'free_days'; label: string }>;
}

export default function Index({ coupons, plans, types }: CouponsIndexProps) {
    const [slideOpen, setSlideOpen] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState<CouponItem | null>(null);
    const [historyCoupon, setHistoryCoupon] = useState<CouponItem | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        code: '',
        name: '',
        type: 'percent' as 'percent' | 'fixed' | 'free_days',
        value: 10,
        plan_id: '' as string,
        billing_cycle: '' as string,
        valid_from: '',
        valid_until: '',
        max_redemptions: '' as string,
        one_per_workspace: true,
        is_active: true,
        note: '',
    });

    const openCreate = () => {
        clearErrors();
        setEditingCoupon(null);
        setData({
            code: '',
            name: '',
            type: 'percent',
            value: 10,
            plan_id: '',
            billing_cycle: '',
            valid_from: '',
            valid_until: '',
            max_redemptions: '',
            one_per_workspace: true,
            is_active: true,
            note: '',
        });
        setSlideOpen(true);
    };

    const openEdit = (coupon: CouponItem) => {
        clearErrors();
        setEditingCoupon(coupon);
        setData({
            code: coupon.code,
            name: coupon.name,
            type: coupon.type,
            value: coupon.value,
            plan_id: coupon.planId ? String(coupon.planId) : '',
            billing_cycle: coupon.billingCycle ?? '',
            valid_from: coupon.validFrom ?? '',
            valid_until: coupon.validUntil ?? '',
            max_redemptions: coupon.maxRedemptions ? String(coupon.maxRedemptions) : '',
            one_per_workspace: coupon.onePerWorkspace,
            is_active: coupon.isActive,
            note: coupon.note,
        });
        setSlideOpen(true);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setSlideOpen(false);
            },
        };

        if (editingCoupon) {
            put(`/admin/coupons/${editingCoupon.id}`, options);
        } else {
            post('/admin/coupons', options);
        }
    };

    const handleDelete = (coupon: CouponItem) => {
        router.delete(`/admin/coupons/${coupon.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Kupon & Voucher" activeTab="coupons">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                        Kupon & Voucher
                    </h1>
                    <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                        Kelola kode diskon dan bonus hari untuk diterapkan saat mencatat pembayaran.
                    </p>
                </div>
                <Button variant="primary" onClick={openCreate}>
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Tambah kupon</span>
                </Button>
            </div>

            <div className="mt-6">
                {coupons.length === 0 ? (
                    <EmptyState
                        message="Belum ada kupon dibuat."
                        actionLabel="Tambah kupon"
                        onAction={openCreate}
                    />
                ) : (
                    <div className="overflow-x-auto rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                    <th className="px-4 py-2.5 font-normal">Kode</th>
                                    <th className="px-4 py-2.5 font-normal">Jenis</th>
                                    <th className="px-4 py-2.5 font-normal">Nilai</th>
                                    <th className="px-4 py-2.5 font-normal">Berlaku untuk</th>
                                    <th className="px-4 py-2.5 font-normal">Periode</th>
                                    <th className="px-4 py-2.5 font-normal">Pemakaian</th>
                                    <th className="px-4 py-2.5 font-normal">Status</th>
                                    <th className="px-4 py-2.5 text-right font-normal">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {coupons.map((coupon) => (
                                    <tr
                                        key={coupon.id}
                                        className="border-b border-[var(--border)] text-[13px] last:border-b-0"
                                    >
                                        <td className="px-4 py-3 font-mono font-semibold text-[var(--text)]">
                                            {coupon.code}
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-muted)]">
                                            {coupon.typeLabel}
                                        </td>
                                        <td className="tabular-nums px-4 py-3 font-medium">
                                            {coupon.valueFormatted}
                                        </td>
                                        <td className="px-4 py-3 text-[12px] text-[var(--text-muted)]">
                                            {coupon.planName} · {coupon.billingCycleLabel}
                                        </td>
                                        <td className="tabular-nums px-4 py-3 text-[12px] text-[var(--text-muted)]">
                                            {coupon.validFrom || coupon.validUntil
                                                ? `${coupon.validFrom ? formatIndonesianDate(coupon.validFrom) : '—'} s/d ${coupon.validUntil ? formatIndonesianDate(coupon.validUntil) : '—'}`
                                                : 'Tanpa batas'}
                                        </td>
                                        <td className="tabular-nums px-4 py-3 text-[var(--text-muted)]">
                                            {coupon.maxRedemptions
                                                ? `${coupon.redemptionsCount} dari ${coupon.maxRedemptions}`
                                                : `${coupon.redemptionsCount} kali`}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Chip
                                                color={
                                                    coupon.isActive
                                                        ? 'var(--status-published)'
                                                        : 'var(--status-idea)'
                                                }
                                                fgColor={
                                                    coupon.isActive
                                                        ? 'var(--status-published-fg)'
                                                        : 'var(--status-idea-fg)'
                                                }
                                                dot
                                            >
                                                {coupon.isActive ? 'Aktif' : 'Nonaktif'}
                                            </Chip>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1.5">
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => setHistoryCoupon(coupon)}
                                                >
                                                    <History className="h-3.5 w-3.5" strokeWidth={1.5} />
                                                    <span>Riwayat</span>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => openEdit(coupon)}
                                                >
                                                    Ubah
                                                </Button>
                                                <Button
                                                    variant="danger"
                                                    onClick={() => handleDelete(coupon)}
                                                >
                                                    Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <SlideOver
                isOpen={slideOpen}
                onClose={() => setSlideOpen(false)}
                title={editingCoupon ? `Ubah kupon ${editingCoupon.code}` : 'Tambah kupon'}
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setSlideOpen(false)}>
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="coupon-form"
                            variant="primary"
                            loading={processing}
                        >
                            Simpan kupon
                        </Button>
                    </>
                }
            >
                <form id="coupon-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <Input
                        id="coupon-name"
                        label="Nama kupon"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Promo akhir tahun"
                        error={errors.name}
                    />
                    <Input
                        id="coupon-code"
                        label="Kode kupon"
                        value={data.code}
                        onChange={(e) => setData('code', e.target.value.toUpperCase())}
                        placeholder="HEMAT20"
                        error={errors.code}
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <Select
                            id="coupon-type"
                            label="Jenis"
                            value={data.type}
                            onChange={(e) =>
                                setData(
                                    'type',
                                    e.target.value as 'percent' | 'fixed' | 'free_days',
                                )
                            }
                            options={types}
                            error={errors.type}
                        />
                        <Input
                            id="coupon-value"
                            type="number"
                            min={1}
                            label={
                                data.type === 'percent'
                                    ? 'Persen (%)'
                                    : data.type === 'fixed'
                                      ? 'Nominal (Rp)'
                                      : 'Jumlah hari'
                            }
                            value={String(data.value)}
                            onChange={(e) =>
                                setData('value', Math.max(1, Number(e.target.value) || 1))
                            }
                            error={errors.value}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Select
                            id="coupon-plan"
                            label="Berlaku untuk paket"
                            value={data.plan_id}
                            onChange={(e) => setData('plan_id', e.target.value)}
                            options={[
                                { value: '', label: 'Semua paket' },
                                ...plans.map((p) => ({ value: String(p.id), label: p.name })),
                            ]}
                        />
                        <Select
                            id="coupon-cycle"
                            label="Berlaku untuk siklus"
                            value={data.billing_cycle}
                            onChange={(e) => setData('billing_cycle', e.target.value)}
                            options={[
                                { value: '', label: 'Semua siklus' },
                                { value: 'monthly', label: 'Bulanan' },
                                { value: 'yearly', label: 'Tahunan' },
                            ]}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            id="coupon-valid-from"
                            type="date"
                            label="Mulai berlaku"
                            value={data.valid_from}
                            onChange={(e) => setData('valid_from', e.target.value)}
                            error={errors.valid_from}
                        />
                        <Input
                            id="coupon-valid-until"
                            type="date"
                            label="Berlaku sampai"
                            value={data.valid_until}
                            onChange={(e) => setData('valid_until', e.target.value)}
                            error={errors.valid_until}
                        />
                    </div>
                    <Input
                        id="coupon-max-redemptions"
                        type="number"
                        min={1}
                        label="Batas total pemakaian (kosong = tanpa batas)"
                        value={data.max_redemptions}
                        onChange={(e) => setData('max_redemptions', e.target.value)}
                        error={errors.max_redemptions}
                    />
                    <Textarea
                        id="coupon-note"
                        label="Catatan (opsional)"
                        rows={2}
                        value={data.note}
                        onChange={(e) => setData('note', e.target.value)}
                    />
                    <label className="flex items-center gap-2 text-[13px] text-[var(--text)]">
                        <input
                            type="checkbox"
                            checked={data.one_per_workspace}
                            onChange={(e) => setData('one_per_workspace', e.target.checked)}
                        />
                        <span>Satu kali per pelanggan</span>
                    </label>
                    <label className="flex items-center gap-2 text-[13px] text-[var(--text)]">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                        />
                        <span>Kupon aktif</span>
                    </label>
                </form>
            </SlideOver>

            <Modal
                isOpen={historyCoupon !== null}
                onClose={() => setHistoryCoupon(null)}
                title={`Riwayat pemakaian: ${historyCoupon?.code ?? ''}`}
                footer={
                    <Button variant="ghost" onClick={() => setHistoryCoupon(null)}>
                        Tutup
                    </Button>
                }
            >
                {historyCoupon && historyCoupon.redemptions.length === 0 ? (
                    <p className="text-[13px] text-[var(--text-muted)]">
                        Kupon ini belum pernah digunakan.
                    </p>
                ) : (
                    <ul className="divide-y divide-[var(--border)]">
                        {historyCoupon?.redemptions.map((item) => (
                            <li key={item.id} className="flex items-center justify-between py-2.5 text-[13px]">
                                <div>
                                    <p className="font-medium text-[var(--text)]">
                                        {item.workspaceName}
                                    </p>
                                    <p className="text-[12px] text-[var(--text-muted)]">
                                        {item.redeemedAt}
                                        {item.paymentStatus === 'void' ? ' · Pembayaran dibatalkan' : ''}
                                    </p>
                                </div>
                                <span className="tabular-nums font-medium">
                                    {item.freeDays > 0
                                        ? `+${item.freeDays} hari`
                                        : formatRupiah(item.discountAmount)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </Modal>
        </AdminLayout>
    );
}
