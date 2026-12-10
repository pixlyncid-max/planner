import { useForm } from '@inertiajs/react';
import { addMonths, format, isAfter, isEqual, parseISO, startOfDay } from 'date-fns';
import { useEffect, useMemo } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';
import { Textarea } from '@/Components/ui/Textarea';
import { formatRupiah } from '@/features/admin/types/admin';
import type {
    AdminCustomerItem,
    AdminPlanItem,
    PaymentMethodOption,
} from '@/features/admin/types/admin';
import { formatIndonesianDate } from '@/utils/date';

interface RecordPaymentFormData {
    plan_id: number;
    billing_cycle: 'monthly' | 'yearly';
    quantity: number;
    extra_member_packs: number;
    method: 'transfer' | 'qris' | 'cash' | 'other';
    paid_at: string;
    note: string;
    is_complimentary: boolean;
    proof: File | null;
}

export interface RecordPaymentModalProps {
    isOpen: boolean;
    customer: AdminCustomerItem | null;
    initialCycle?: 'monthly' | 'yearly';
    plans: AdminPlanItem[];
    methods: PaymentMethodOption[];
    onClose: () => void;
}

export function RecordPaymentModal({
    isOpen,
    customer,
    initialCycle,
    plans,
    methods,
    onClose,
}: RecordPaymentModalProps) {
    const activePlans = useMemo(
        () => plans.filter((p) => p.isActive || p.id === customer?.planId),
        [plans, customer?.planId],
    );

    const todayStr = format(new Date(), 'yyyy-MM-dd');

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<RecordPaymentFormData>({
            plan_id: customer?.planId ?? activePlans[0]?.id ?? 1,
            billing_cycle: initialCycle ?? customer?.subscriptionPlan ?? 'monthly',
            quantity: 1,
            extra_member_packs: customer?.extraMemberPacks ?? 0,
            method: 'transfer',
            paid_at: todayStr,
            note: '',
            is_complimentary: false,
            proof: null,
        });

    useEffect(() => {
        if (!isOpen || !customer) {
            return;
        }

        clearErrors();
        setData({
            plan_id: customer.planId ?? activePlans[0]?.id ?? 1,
            billing_cycle: initialCycle ?? customer.subscriptionPlan ?? 'monthly',
            quantity: 1,
            extra_member_packs: customer.extraMemberPacks ?? 0,
            method: 'transfer',
            paid_at: format(new Date(), 'yyyy-MM-dd'),
            note: '',
            is_complimentary: false,
            proof: null,
        });
    }, [isOpen, customer, initialCycle]);

    const selectedPlan = useMemo(
        () => plans.find((p) => p.id === Number(data.plan_id)) ?? plans[0],
        [plans, data.plan_id],
    );

    const selectedPrice = useMemo(
        () => selectedPlan?.prices.find((pr) => pr.billingCycle === data.billing_cycle),
        [selectedPlan, data.billing_cycle],
    );

    const qty = Math.max(1, Number(data.quantity) || 1);
    const packs = selectedPlan?.canAddMembers
        ? Math.max(0, Number(data.extra_member_packs) || 0)
        : 0;

    const baseAmount = data.is_complimentary ? 0 : (selectedPrice?.price ?? 0) * qty;
    const memberAmount = data.is_complimentary
        ? 0
        : packs * (selectedPrice?.memberPackPrice ?? 0) * qty;
    const totalAmount = baseAmount + memberAmount;

    const previewDates = useMemo(() => {
        const months = (data.billing_cycle === 'yearly' ? 12 : 1) * qty;
        const today = startOfDay(new Date());
        const currentEnd = customer?.subscriptionEndsAt
            ? startOfDay(parseISO(customer.subscriptionEndsAt))
            : null;

        const baseDate =
            currentEnd && (isAfter(currentEnd, today) || isEqual(currentEnd, today))
                ? currentEnd
                : today;
        const newEnd = addMonths(baseDate, months);

        return {
            oldLabel: customer?.subscriptionEndsAt
                ? formatIndonesianDate(customer.subscriptionEndsAt)
                : 'Belum ada',
            newLabel: formatIndonesianDate(format(newEnd, 'yyyy-MM-dd')),
        };
    }, [customer?.subscriptionEndsAt, data.billing_cycle, qty]);

    const handleClose = () => {
        reset();
        clearErrors();
        onClose();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!customer?.workspaceId) {
            return;
        }

        post(`/admin/workspaces/${customer.workspaceId}/payments`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => handleClose(),
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={`Catat pembayaran: ${customer?.name ?? ''}`}
            footer={
                <>
                    <Button variant="ghost" onClick={handleClose}>
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="record-payment-form"
                        variant="primary"
                        loading={processing}
                    >
                        Simpan pembayaran
                    </Button>
                </>
            }
        >
            <form id="record-payment-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Select
                        id="payment-plan"
                        label="Paket"
                        value={String(data.plan_id)}
                        onChange={(e) => setData('plan_id', Number(e.target.value))}
                        options={activePlans.map((p) => ({
                            value: String(p.id),
                            label: p.name,
                        }))}
                        error={errors.plan_id}
                    />
                    <Select
                        id="payment-cycle"
                        label="Siklus"
                        value={data.billing_cycle}
                        onChange={(e) =>
                            setData('billing_cycle', e.target.value as 'monthly' | 'yearly')
                        }
                        options={[
                            { value: 'monthly', label: 'Bulanan' },
                            { value: 'yearly', label: 'Tahunan' },
                        ]}
                        error={errors.billing_cycle}
                    />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                        id="payment-quantity"
                        type="number"
                        min={1}
                        max={36}
                        label="Jumlah periode"
                        value={String(data.quantity)}
                        onChange={(e) => setData('quantity', Math.max(1, Number(e.target.value) || 1))}
                        error={errors.quantity}
                    />
                    {selectedPlan?.canAddMembers && (
                        <Input
                            id="payment-member-packs"
                            type="number"
                            min={0}
                            max={50}
                            label={`Paket anggota (x${selectedPlan.memberPackSize} anggota)`}
                            value={String(data.extra_member_packs)}
                            onChange={(e) =>
                                setData('extra_member_packs', Math.max(0, Number(e.target.value) || 0))
                            }
                            error={errors.extra_member_packs}
                        />
                    )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Select
                        id="payment-method"
                        label="Metode"
                        value={data.method}
                        onChange={(e) =>
                            setData(
                                'method',
                                e.target.value as 'transfer' | 'qris' | 'cash' | 'other',
                            )
                        }
                        options={methods.map((m) => ({
                            value: m.value,
                            label: m.label,
                        }))}
                        error={errors.method}
                    />
                    <Input
                        id="payment-paid-at"
                        type="date"
                        label="Tanggal bayar"
                        value={data.paid_at}
                        onChange={(e) => setData('paid_at', e.target.value)}
                        error={errors.paid_at}
                    />
                </div>

                <label className="flex items-center gap-2 text-[13px] text-[var(--text)]">
                    <input
                        type="checkbox"
                        checked={data.is_complimentary}
                        onChange={(e) => setData('is_complimentary', e.target.checked)}
                    />
                    <span>Perpanjang gratis (nominal Rp 0, alasan wajib)</span>
                </label>

                <Textarea
                    id="payment-note"
                    label={data.is_complimentary ? 'Alasan perpanjangan gratis' : 'Catatan (opsional)'}
                    rows={2}
                    value={data.note}
                    onChange={(e) => setData('note', e.target.value)}
                    placeholder={
                        data.is_complimentary
                            ? 'Contoh: Kompensasi gangguan teknis'
                            : 'Nomor referensi transfer atau catatan lain'
                    }
                    error={errors.note}
                />

                <div>
                    <label
                        htmlFor="payment-proof"
                        className="mb-1.5 block text-[12px] font-medium text-[var(--text-muted)]"
                    >
                        Bukti bayar (opsional, JPG/PNG/PDF maks. 5 MB)
                    </label>
                    <input
                        id="payment-proof"
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.pdf"
                        onChange={(e) => setData('proof', e.target.files?.[0] ?? null)}
                        className="block w-full text-[12px] text-[var(--text-muted)] file:mr-3 file:rounded-[var(--r-sm)] file:border file:border-[var(--border)] file:bg-[var(--surface-2)] file:px-3 file:py-1.5 file:text-[12px] file:text-[var(--text)]"
                    />
                    {errors.proof && (
                        <p className="mt-1 text-[12px] text-[var(--danger)]">{errors.proof}</p>
                    )}
                </div>

                <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 text-[13px]">
                    <p className="mb-2 text-[12px] font-medium text-[var(--text-muted)]">
                        Rincian
                    </p>
                    <div className="space-y-1.5">
                        <div className="flex justify-between">
                            <span className="text-[var(--text-muted)]">
                                Paket {selectedPlan?.name} ({data.billing_cycle === 'yearly' ? 'Tahunan' : 'Bulanan'}) x{qty}
                            </span>
                            <span className="tabular-nums">{formatRupiah(baseAmount)}</span>
                        </div>
                        {packs > 0 && (
                            <div className="flex justify-between">
                                <span className="text-[var(--text-muted)]">
                                    Paket anggota {packs} x ({qty} periode)
                                </span>
                                <span className="tabular-nums">{formatRupiah(memberAmount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between border-t border-[var(--border)] pt-1.5 font-semibold">
                            <span>Total</span>
                            <span className="tabular-nums">{formatRupiah(totalAmount)}</span>
                        </div>
                        <div className="pt-1 text-[12px] text-[var(--text-muted)]">
                            Masa aktif baru:{' '}
                            <span className="font-medium text-[var(--text)]">
                                {previewDates.oldLabel} &rarr; {previewDates.newLabel}
                            </span>
                        </div>
                    </div>
                </div>
            </form>
        </Modal>
    );
}
