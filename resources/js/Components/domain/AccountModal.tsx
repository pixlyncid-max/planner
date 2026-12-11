import { useForm } from '@inertiajs/react';
import { Check, Minus, Plus } from 'lucide-react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { IconButton } from '@/Components/ui/IconButton';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import type { SidebarAccount } from '@/types/domain';

interface ColorOption {
    value: string;
    token: string;
    label: string;
}

const COLOR_OPTIONS: ColorOption[] = [
    { value: '#e8883a', token: 'var(--palette-orange)', label: 'Oranye' },
    { value: '#9b6ee8', token: 'var(--palette-purple)', label: 'Ungu' },
    { value: '#4a86f0', token: 'var(--palette-blue)', label: 'Biru' },
    { value: '#3fa56a', token: 'var(--palette-green)', label: 'Hijau' },
    { value: '#e56ba0', token: 'var(--palette-pink)', label: 'Merah muda' },
    { value: '#2fb5a8', token: 'var(--palette-teal)', label: 'Teal' },
    { value: '#d9b13b', token: 'var(--palette-yellow)', label: 'Kuning' },
    { value: '#e5605a', token: 'var(--palette-red)', label: 'Merah' },
];

interface AccountFormData {
    name: string;
    color: string;
    weekly_target: number;
    monthly_target: number;
}

export interface AccountModalProps {
    isOpen: boolean;
    account?: (SidebarAccount & { monthlyTarget?: number }) | null;
    onClose: () => void;
}

export function AccountModal({
    isOpen,
    account = null,
    onClose,
}: AccountModalProps) {
    const isEditing = Boolean(account);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm<AccountFormData>({
            name: account?.name ?? '',
            color: account?.color ?? COLOR_OPTIONS[0].value,
            weekly_target: account?.weeklyTarget ?? 3,
            monthly_target: account?.monthlyTarget ?? 12,
        });

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        clearErrors();
        setData({
            name: account?.name ?? '',
            color: account?.color ?? COLOR_OPTIONS[0].value,
            weekly_target: account?.weeklyTarget ?? 3,
            monthly_target: account?.monthlyTarget ?? 12,
        });
    }, [isOpen, account]);

    const handleClose = () => {
        reset();
        clearErrors();
        onClose();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                handleClose();
            },
        };

        if (account) {
            put(`/accounts/${account.id}`, options);
        } else {
            post('/accounts', options);
        }
    };

    const updateTarget = (next: number) => {
        const clamped = Math.min(Math.max(next, 0), 30);
        setData('weekly_target', clamped);
    };

    const updateMonthlyTarget = (next: number) => {
        const clamped = Math.min(Math.max(next, 0), 200);
        setData('monthly_target', clamped);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={isEditing ? 'Ubah akun' : 'Tambah akun'}
            footer={
                <>
                    <Button variant="ghost" onClick={handleClose}>
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="account-form"
                        variant="primary"
                        loading={processing}
                    >
                        Simpan akun
                    </Button>
                </>
            }
        >
            <form id="account-form" onSubmit={handleSubmit} className="space-y-4">
                <Input
                    id="account-name"
                    label="Nama akun"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder="Contoh: Kopi Senja"
                    maxLength={80}
                    error={errors.name}
                />

                <div>
                    <span className="mb-2 block text-[13px] leading-5 font-medium text-[var(--text)]">
                        Warna
                    </span>
                    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Warna akun">
                        {COLOR_OPTIONS.map((option) => {
                            const selected = data.color === option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    aria-label={option.label}
                                    onClick={() => setData('color', option.value)}
                                    style={{ backgroundColor: option.token }}
                                    className={`flex h-6 w-6 items-center justify-center rounded-full transition-transform duration-[var(--dur-fast)] ${
                                        selected
                                            ? 'ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]'
                                            : 'hover:scale-105'
                                    }`}
                                >
                                    {selected && (
                                        <Check
                                            className="h-3.5 w-3.5 text-[var(--accent-text)]"
                                            strokeWidth={2.5}
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    {errors.color && (
                        <p className="mt-1.5 text-[12px] leading-4 text-[var(--danger)]" role="alert">
                            {errors.color}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="account-weekly-target"
                        className="mb-1.5 block text-[13px] leading-5 font-medium text-[var(--text)]"
                    >
                        Target mingguan
                    </label>
                    <div className="flex items-center gap-2">
                        <IconButton
                            aria-label="Kurangi target mingguan"
                            variant="secondary"
                            onClick={() => updateTarget(data.weekly_target - 1)}
                            disabled={data.weekly_target <= 0}
                        >
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </IconButton>
                        <input
                            id="account-weekly-target"
                            type="number"
                            min={0}
                            max={30}
                            value={data.weekly_target}
                            onChange={(e) =>
                                updateTarget(Number.parseInt(e.target.value || '0', 10))
                            }
                            className="tabular-nums h-8 w-16 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 text-center text-[13px] text-[var(--text)]"
                        />
                        <IconButton
                            aria-label="Tambah target mingguan"
                            variant="secondary"
                            onClick={() => updateTarget(data.weekly_target + 1)}
                            disabled={data.weekly_target >= 30}
                        >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </IconButton>
                        <span className="text-[12px] text-[var(--text-muted)]">
                            konten / minggu (0 = tanpa target)
                        </span>
                    </div>
                    {errors.weekly_target && (
                        <p className="mt-1.5 text-[12px] leading-4 text-[var(--danger)]" role="alert">
                            {errors.weekly_target}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="account-monthly-target"
                        className="mb-1.5 block text-[13px] leading-5 font-medium text-[var(--text)]"
                    >
                        Target bulanan
                    </label>
                    <div className="flex items-center gap-2">
                        <IconButton
                            aria-label="Kurangi target bulanan"
                            variant="secondary"
                            onClick={() => updateMonthlyTarget(data.monthly_target - 1)}
                            disabled={data.monthly_target <= 0}
                        >
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </IconButton>
                        <input
                            id="account-monthly-target"
                            type="number"
                            min={0}
                            max={200}
                            value={data.monthly_target}
                            onChange={(e) =>
                                updateMonthlyTarget(Number.parseInt(e.target.value || '0', 10))
                            }
                            className="tabular-nums h-8 w-16 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 text-center text-[13px] text-[var(--text)]"
                        />
                        <IconButton
                            aria-label="Tambah target bulanan"
                            variant="secondary"
                            onClick={() => updateMonthlyTarget(data.monthly_target + 1)}
                            disabled={data.monthly_target >= 200}
                        >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </IconButton>
                        <span className="text-[12px] text-[var(--text-muted)]">
                            konten / bulan (0 = tanpa target)
                        </span>
                    </div>
                    {errors.monthly_target && (
                        <p className="mt-1.5 text-[12px] leading-4 text-[var(--danger)]" role="alert">
                            {errors.monthly_target}
                        </p>
                    )}
                </div>
            </form>
        </Modal>
    );
}
