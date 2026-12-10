import { useForm } from '@inertiajs/react';
import { addMonths, addYears, format } from 'date-fns';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';

export interface AdminUserItem {
    id: number;
    name: string;
    email: string;
    subscriptionPlan: 'monthly' | 'yearly';
    subscriptionPlanLabel: string;
    subscriptionEndsAt: string | null;
    isActive: boolean;
    hasActiveSubscription: boolean;
    accountsCount: number;
    contentsCount: number;
}

interface AdminUserFormData {
    name: string;
    email: string;
    password: string;
    subscription_plan: 'monthly' | 'yearly';
    subscription_ends_at: string;
    is_active: boolean;
}

export interface AdminUserModalProps {
    isOpen: boolean;
    user: AdminUserItem | null;
    onClose: () => void;
}

function defaultEndDate(plan: 'monthly' | 'yearly'): string {
    const now = new Date();
    const next = plan === 'yearly' ? addYears(now, 1) : addMonths(now, 1);
    return format(next, 'yyyy-MM-dd');
}

export function AdminUserModal({ isOpen, user, onClose }: AdminUserModalProps) {
    const isEditing = Boolean(user);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm<AdminUserFormData>({
            name: user?.name ?? '',
            email: user?.email ?? '',
            password: '',
            subscription_plan: user?.subscriptionPlan ?? 'monthly',
            subscription_ends_at: user?.subscriptionEndsAt ?? defaultEndDate('monthly'),
            is_active: user?.isActive ?? true,
        });

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        clearErrors();
        setData({
            name: user?.name ?? '',
            email: user?.email ?? '',
            password: '',
            subscription_plan: user?.subscriptionPlan ?? 'monthly',
            subscription_ends_at: user?.subscriptionEndsAt ?? defaultEndDate('monthly'),
            is_active: user?.isActive ?? true,
        });
    }, [isOpen, user]);

    const handleClose = () => {
        reset();
        clearErrors();
        onClose();
    };

    const handlePlanChange = (nextPlan: 'monthly' | 'yearly') => {
        setData((prev) => ({
            ...prev,
            subscription_plan: nextPlan,
            subscription_ends_at: isEditing
                ? prev.subscription_ends_at
                : defaultEndDate(nextPlan),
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
            title={isEditing ? 'Ubah pengguna' : 'Tambah pengguna'}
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
                        Simpan pengguna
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

                <Input
                    id="user-password"
                    type="password"
                    label={isEditing ? 'Kata sandi baru (opsional)' : 'Kata sandi'}
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    placeholder={isEditing ? 'Kosongkan jika tidak diubah' : 'Minimal 8 karakter'}
                    error={errors.password}
                />

                <Select
                    id="user-plan"
                    label="Paket langganan"
                    value={data.subscription_plan}
                    onChange={(e) =>
                        handlePlanChange(e.target.value as 'monthly' | 'yearly')
                    }
                    options={[
                        { value: 'monthly', label: 'Bulanan' },
                        { value: 'yearly', label: 'Tahunan' },
                    ]}
                    error={errors.subscription_plan}
                />

                <Input
                    id="user-ends-at"
                    type="date"
                    label="Berakhir pada"
                    value={data.subscription_ends_at}
                    onChange={(e) => setData('subscription_ends_at', e.target.value)}
                    error={errors.subscription_ends_at}
                />

                <label className="flex items-center gap-2 text-[13px] text-[var(--text)]">
                    <input
                        type="checkbox"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                    />
                    <span>Akun aktif</span>
                </label>
            </form>
        </Modal>
    );
}
