import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { Input } from '@/Components/ui/Input';
import { Textarea } from '@/Components/ui/Textarea';
import type { AdminPlanItem } from '@/features/admin/types/admin';
import { AdminLayout } from '@/Layouts/AdminLayout';

interface PlanCardFormProps {
    plan: AdminPlanItem;
}

function PlanCardForm({ plan }: PlanCardFormProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: plan.name,
        description: plan.description ?? '',
        max_accounts: plan.maxAccounts,
        max_contents: plan.maxContents,
        included_members: plan.includedMembers,
        can_add_members: plan.canAddMembers,
        member_pack_size: plan.memberPackSize,
        is_active: plan.isActive,
        prices: plan.prices.map((p) => ({
            billing_cycle: p.billingCycle,
            billing_cycle_label: p.billingCycleLabel,
            price: p.price,
            member_pack_price: p.memberPackPrice,
            is_active: p.isActive,
        })),
    });

    const updatePriceField = (
        index: number,
        field: 'price' | 'member_pack_price' | 'is_active',
        value: number | boolean,
    ) => {
        setData(
            'prices',
            data.prices.map((row, idx) =>
                idx === index ? { ...row, [field]: value } : row,
            ),
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(`/admin/plans/${plan.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-5"
            noValidate
        >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <h2 className="text-[18px] font-semibold">{plan.name}</h2>
                    <Chip
                        color={
                            data.is_active
                                ? 'var(--status-published)'
                                : 'var(--status-idea)'
                        }
                        fgColor={
                            data.is_active
                                ? 'var(--status-published-fg)'
                                : 'var(--status-idea-fg)'
                        }
                        dot
                    >
                        {data.is_active ? 'Aktif' : 'Nonaktif'}
                    </Chip>
                </div>
                <span className="tabular-nums text-[12px] text-[var(--text-muted)]">
                    {plan.workspacesCount} pelanggan memakai paket ini
                </span>
            </div>

            <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                        id={`plan-name-${plan.id}`}
                        label="Nama paket"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        error={errors.name}
                    />
                    <div className="flex items-end pb-2">
                        <label className="flex items-center gap-2 text-[13px] text-[var(--text)]">
                            <input
                                type="checkbox"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                            />
                            <span>Paket aktif (bisa dipilih pelanggan baru)</span>
                        </label>
                    </div>
                </div>

                <Textarea
                    id={`plan-desc-${plan.id}`}
                    label="Deskripsi singkat"
                    rows={2}
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    error={errors.description}
                />

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Input
                        id={`plan-max-accounts-${plan.id}`}
                        type="number"
                        min={1}
                        label="Maks. akun"
                        value={String(data.max_accounts)}
                        onChange={(e) =>
                            setData('max_accounts', Math.max(1, Number(e.target.value) || 1))
                        }
                        error={errors.max_accounts}
                    />
                    <Input
                        id={`plan-max-contents-${plan.id}`}
                        type="number"
                        min={1}
                        label="Maks. konten"
                        value={String(data.max_contents)}
                        onChange={(e) =>
                            setData('max_contents', Math.max(1, Number(e.target.value) || 1))
                        }
                        error={errors.max_contents}
                    />
                    <Input
                        id={`plan-included-members-${plan.id}`}
                        type="number"
                        min={1}
                        label="Anggota bawaan"
                        value={String(data.included_members)}
                        onChange={(e) =>
                            setData(
                                'included_members',
                                Math.max(1, Number(e.target.value) || 1),
                            )
                        }
                        error={errors.included_members}
                    />
                    <Input
                        id={`plan-pack-size-${plan.id}`}
                        type="number"
                        min={1}
                        label="Ukuran paket anggota"
                        value={String(data.member_pack_size)}
                        onChange={(e) =>
                            setData(
                                'member_pack_size',
                                Math.max(1, Number(e.target.value) || 1),
                            )
                        }
                        error={errors.member_pack_size}
                    />
                </div>

                <label className="flex items-center gap-2 text-[13px] text-[var(--text)]">
                    <input
                        type="checkbox"
                        checked={data.can_add_members}
                        onChange={(e) => setData('can_add_members', e.target.checked)}
                    />
                    <span>Izinkan tambah anggota tim</span>
                </label>

                <div className="overflow-x-auto rounded-[var(--r-md)] border border-[var(--border)]">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-[var(--border)] bg-[var(--surface-2)] text-[12px] text-[var(--text-muted)]">
                                <th className="px-3 py-2 font-normal">Siklus</th>
                                <th className="px-3 py-2 font-normal">Harga paket (Rp)</th>
                                <th className="px-3 py-2 font-normal">
                                    Harga paket anggota (Rp)
                                </th>
                                <th className="px-3 py-2 font-normal">Aktif</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.prices.map((priceRow, idx) => (
                                <tr
                                    key={priceRow.billing_cycle}
                                    className="border-b border-[var(--border)] text-[13px] last:border-b-0"
                                >
                                    <td className="px-3 py-2.5 font-medium">
                                        {priceRow.billing_cycle_label}
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <Input
                                            id={`price-${plan.id}-${priceRow.billing_cycle}`}
                                            type="number"
                                            min={0}
                                            value={String(priceRow.price)}
                                            onChange={(e) =>
                                                updatePriceField(
                                                    idx,
                                                    'price',
                                                    Math.max(0, Number(e.target.value) || 0),
                                                )
                                            }
                                        />
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <Input
                                            id={`pack-price-${plan.id}-${priceRow.billing_cycle}`}
                                            type="number"
                                            min={0}
                                            value={String(priceRow.member_pack_price)}
                                            onChange={(e) =>
                                                updatePriceField(
                                                    idx,
                                                    'member_pack_price',
                                                    Math.max(0, Number(e.target.value) || 0),
                                                )
                                            }
                                        />
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <input
                                            type="checkbox"
                                            aria-label={`Aktifkan harga ${priceRow.billing_cycle_label}`}
                                            checked={priceRow.is_active}
                                            onChange={(e) =>
                                                updatePriceField(
                                                    idx,
                                                    'is_active',
                                                    e.target.checked,
                                                )
                                            }
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <p className="text-[12px] text-[var(--text-muted)]">
                        Perubahan harga tidak memengaruhi pembayaran lama.
                    </p>
                    <Button type="submit" variant="primary" loading={processing}>
                        Simpan paket {plan.name}
                    </Button>
                </div>
            </div>
        </form>
    );
}

interface PlansIndexProps {
    plans: AdminPlanItem[];
}

export default function Index({ plans }: PlansIndexProps) {
    return (
        <AdminLayout title="Paket dan harga" activeTab="plans">
            <div className="mb-6">
                <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                    Paket dan harga
                </h1>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Atur batas pemakaian dan harga per siklus. Perubahan tidak memengaruhi
                    pembayaran yang sudah tercatat.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {plans.map((plan) => (
                    <PlanCardForm key={plan.id} plan={plan} />
                ))}
            </div>
        </AdminLayout>
    );
}
