import { useForm } from '@inertiajs/react';
import { addMonths, addYears, format } from 'date-fns';
import { useEffect, useMemo } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';
import { Textarea } from '@/Components/ui/Textarea';
import type {
    AdminCustomerItem,
    AdminPlanItem,
    PaymentMethodOption,
} from '@/features/admin/types/admin';

interface AdminUserFormData {
    name: string;
    email: string;
    password: string;
    plan_id: number;
    billing_cycle: 'monthly' | 'yearly';
    starts_on: string;
    expires_on: string;
    extra_member_packs: number;
    notes: string;
    is_active: boolean;
    record_payment: boolean;
    payment_method: 'transfer' | 'qris' | 'cash' | 'other';
    paid_at: string;
    payment_note: string;
}

export interface AdminUserModalProps {
    isOpen: boolean;
    user: AdminCustomerItem | null;
    plans: AdminPlanItem[];
    methods: PaymentMethodOption[];
    onClose: () => void;
}

function defaultEndDate(startsOn: string, cycle: 'monthly' | 'yearly'): string {
    const base = startsOn !== '' ? new Date(startsOn) : new Date();
    const next = cycle === 'yearly' ? addYears(base, 1) : addMonths(base, 1);
    return format(next, 'yyyy-MM-dd');
}

export function AdminUserModal({
    isOpen,
    user,
    plans,
    methods,
    onClose,
}: AdminUserModalProps) {
    const isEditing = Boolean(user);
    const selectablePlans = useMemo(
        () => plans.filter((p) => p.isActive || p.id === user?.planId),
        [plans, user?.planId],
    );

    const todayStr = format(new Date(), 'yyyy-MM-dd');

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm<AdminUserFormData>({
            name: user?.name ?? '',
            email: user?.email ?? '',
            password: '',
            plan_id: user?.planId ?? selectablePlans[0]?.id ?? 1,
            billing_cycle: user?.subscriptionPlan ?? 'monthly',
            starts_on: todayStr,
            expires_on: user?.subscriptionEndsAt ?? defaultEndDate(todayStr, 'monthly'),
            extra_member_packs: user?.extraMemberPacks ?? 0,
            notes: user?.notes ?? '',
            is_active: user?.isActive ?? true,
            record_payment: false,
            payment_method: 'transfer',
            paid_at: todayStr,
            payment_note: '',
        });

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const today = format(new Date(), 'yyyy-MM-dd');
        clearErrors();
        setData({
            name: user?.name ?? '',
            email: user?.email ?? '',
            password: '',
            plan_id: user?.planId ?? selectablePlans[0]?.id ?? 1,
            billing_cycle: user?.subscriptionPlan ?? 'monthly',
            starts_on: today,
            expires_on: user?.subscriptionEndsAt ?? defaultEndDate(today, 'monthly'),
            extra_member_packs: user?.extraMemberPacks ?? 0,
            notes: user?.notes ?? '',
            is_active: user?.isActive ?? true,
            record_payment: false,
            payment_method: 'transfer',
            paid_at: today,
            payment_note: '',
        });
    }, [isOpen, user]);

    const selectedPlan = useMemo(
        () => plans.find((p) => p.id === Number(data.plan_id)) ?? plans[0],
        [plans, data.plan_id],
    );

    const handleClose = () => {
        reset();
        clearErrors();
        onClose();
    };

    const handleCycleChange = (nextCycle: 'monthly' | 'yearly') => {
        setData((prev) => ({
            ...prev,
            billing_cycle: nextCycle,
            expires_on: isEditing
                ? prev.expires_on
                : defaultEndDate(prev.starts_on, nextCycle),
        }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => handleClose(),
        };

        if (user) {
            put(`/admin/users/${user.id}`, options);
        } else {
            post('/admin/users', options);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={isEditing ? 'Ubah pelanggan' : 'Tambah pelanggan'}
            footer={
                <>
                    <Button variant="ghost" onClick={handleClose}>
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="admin-user-form"
                        variant="primary"
                        loading={processing}
                    >
                        Simpan pelanggan
                    </Button>
                </>
            }
        >
            <form id="admin-user-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
                <Input
                    id="user-name"
                    label="Nama"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder="Nama pelanggan atau tim"
                    error={errors.name}
                />

                <Input
                    id="user-email"
                    type="email"
                    label="Email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    placeholder="nama@domain.com"
                    error={errors.email}
                />

                {!isEditing && (
                    <Input
                        id="user-password"
                        type="password"
                        label="Kata sandi awal"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="Minimal 8 karakter"
                        error={errors.password}
                    />
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Select
                        id="user-plan-id"
                        label="Paket"
                        value={String(data.plan_id)}
                        onChange={(e) => setData('plan_id', Number(e.target.value))}
                        options={selectablePlans.map((p) => ({
                            value: String(p.id),
                            label: p.name,
                        }))}
                        error={errors.plan_id}
                    />
                    <Select
                        id="user-cycle"
                        label="Siklus"
                        value={data.billing_cycle}
                        onChange={(e) =>
                            handleCycleChange(e.target.value as 'monthly' | 'yearly')
                        }
                        options={[
                            { value: 'monthly', label: 'Bulanan' },
                            { value: 'yearly', label: 'Tahunan' },
                        ]}
                        error={errors.billing_cycle}
                    />
                </div>

                {!isEditing ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input
                            id="user-starts-on"
                            type="date"
                            label="Tanggal mulai"
                            value={data.starts_on}
                            onChange={(e) => {
                                const nextStart = e.target.value;
                                setData((prev) => ({
                                    ...prev,
                                    starts_on: nextStart,
                                    expires_on: defaultEndDate(nextStart, prev.billing_cycle),
                                }));
                            }}
                            error={errors.starts_on}
                        />
                        <Input
                            id="user-ends-at"
                            type="date"
                            label="Masa aktif sampai"
                            value={data.expires_on}
                            onChange={(e) => setData('expires_on', e.target.value)}
                            disabled={data.record_payment}
                            error={errors.expires_on}
                        />
                    </div>
                ) : (
                    <Input
                        id="user-ends-at"
                        type="date"
                        label="Masa aktif sampai"
                        value={data.expires_on}
                        onChange={(e) => setData('expires_on', e.target.value)}
                        error={errors.expires_on}
                    />
                )}

                {selectedPlan?.canAddMembers && (
                    <Input
                        id="user-extra-packs"
                        type="number"
                        min={0}
                        max={50}
                        label={`Paket anggota tambahan (x${selectedPlan.memberPackSize} anggota)`}
                        value={String(data.extra_member_packs)}
                        onChange={(e) =>
                            setData('extra_member_packs', Math.max(0, Number(e.target.value) || 0))
                        }
                        error={errors.extra_member_packs}
                    />
                )}

                <Textarea
                    id="user-notes"
                    label="Catatan internal (opsional)"
                    rows={2}
                    value={data.notes}
                    onChange={(e) => setData('notes', e.target.value)}
                    placeholder="Catatan khusus admin tentang pelanggan ini"
                    error={errors.notes}
                />

                {!isEditing && (
                    <div className="space-y-3 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                        <label className="flex items-center gap-2 text-[13px] font-medium text-[var(--text)]">
                            <input
                                type="checkbox"
                                checked={data.record_payment}
                                onChange={(e) => setData('record_payment', e.target.checked)}
                            />
                            <span>Catat pembayaran awal sekaligus</span>
                        </label>

                        {data.record_payment && (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <Select
                                    id="initial-payment-method"
                                    label="Metode pembayaran"
                                    value={data.payment_method}
                                    onChange={(e) =>
                                        setData(
                                            'payment_method',
                                            e.target.value as 'transfer' | 'qris' | 'cash' | 'other',
                                        )
                                    }
                                    options={methods.map((m) => ({
                                        value: m.value,
                                        label: m.label,
                                    }))}
                                />
                                <Input
                                    id="initial-paid-at"
                                    type="date"
                                    label="Tanggal bayar"
                                    value={data.paid_at}
                                    onChange={(e) => setData('paid_at', e.target.value)}
                                />
                            </div>
                        )}
                    </div>
                )}

                <label className="flex items-center gap-2 text-[13px] text-[var(--text)]">
                    <input
                        type="checkbox"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                    />
                    <span>Pelanggan aktif</span>
                </label>
            </form>
        </Modal>
    );
}
