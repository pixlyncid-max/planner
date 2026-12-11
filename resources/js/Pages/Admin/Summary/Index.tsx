import { Info } from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { Tooltip } from '@/Components/ui/Tooltip';
import { RecordPaymentModal } from '@/features/admin/components/RecordPaymentModal';
import { formatRupiah } from '@/features/admin/types/admin';
import type {
    AdminCustomerItem,
    AdminPlanItem,
    PaymentMethodOption,
} from '@/features/admin/types/admin';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatIndonesianDate } from '@/utils/date';

interface BusinessMetrics {
    paidActive: number;
    expiringSoon: number;
    expiringSoonDays: number;
    expired: number;
    revenueThisMonth: number;
    revenueLastMonth: number;
    mrr: number;
    churnRate: number;
    churnDueCount: number;
    churnedCount: number;
}

interface SeriesPoint {
    month: string;
    label: string;
    revenue: number;
    activeCustomers: number;
}

interface ExpiringWorkspaceItem {
    workspaceId: number;
    userId: number | null;
    name: string;
    email: string;
    planId: number;
    planCode: 'starter' | 'pro';
    planName: string;
    billingCycle: 'monthly' | 'yearly';
    billingCycleLabel: string;
    extraMemberPacks: number;
    expiresOn: string;
    daysRemaining: number;
}

interface BreakdownItem {
    planName: string;
    billingCycle: string;
    billingCycleLabel: string;
    count: number;
}

interface TokenStats {
    available: number;
    redeemed: number;
    expired: number;
    revoked: number;
}

interface SummaryIndexProps {
    metrics: BusinessMetrics;
    series: SeriesPoint[];
    expiringWorkspaces: ExpiringWorkspaceItem[];
    breakdown: BreakdownItem[];
    tokenStats: TokenStats;
    plans: AdminPlanItem[];
    methods: PaymentMethodOption[];
}

export default function Index({
    metrics,
    series,
    expiringWorkspaces,
    breakdown,
    tokenStats,
    plans,
    methods,
}: SummaryIndexProps) {
    const [renewTarget, setRenewTarget] = useState<AdminCustomerItem | null>(null);

    const openRenew = (item: ExpiringWorkspaceItem) => {
        setRenewTarget({
            id: item.userId ?? 0,
            workspaceId: item.workspaceId,
            name: item.name,
            email: item.email,
            planId: item.planId,
            planCode: item.planCode,
            planName: item.planName,
            canAddMembers: item.planCode === 'pro',
            extraMemberPacks: item.extraMemberPacks,
            subscriptionPlan: item.billingCycle,
            subscriptionPlanLabel: item.billingCycleLabel,
            subscriptionEndsAt: item.expiresOn,
            status: 'expiring_soon',
            statusLabel: 'Akan habis',
            daysRemaining: item.daysRemaining,
            notes: '',
            isActive: true,
            hasActiveSubscription: true,
            accountsCount: 0,
            contentsCount: 0,
            membersCount: 0,
        });
    };

    const cards = [
        {
            label: 'Pelanggan berbayar',
            value: String(metrics.paidActive),
            formula: 'Workspace aktif dengan periode berjalan yang memiliki pembayaran > Rp 0.',
        },
        {
            label: `Akan habis (${metrics.expiringSoonDays} hari)`,
            value: String(metrics.expiringSoon),
            formula: `Workspace aktif yang masa aktifnya berakhir dalam ${metrics.expiringSoonDays} hari ke depan.`,
        },
        {
            label: 'Sudah habis',
            value: String(metrics.expired),
            formula: 'Workspace aktif yang tanggal masa aktifnya sudah lewat atau kosong.',
        },
        {
            label: 'Pendapatan bulan ini',
            value: formatRupiah(metrics.revenueThisMonth),
            formula: 'Total pembayaran berstatus Lunas dengan tanggal bayar di bulan berjalan.',
        },
        {
            label: 'Pendapatan bulan lalu',
            value: formatRupiah(metrics.revenueLastMonth),
            formula: 'Total pembayaran berstatus Lunas dengan tanggal bayar di bulan lalu.',
        },
        {
            label: 'MRR',
            value: formatRupiah(metrics.mrr),
            formula: 'Jumlah (total pembayaran ÷ jumlah bulan) dari periode berbayar yang sedang berjalan.',
        },
        {
            label: 'Churn bulan lalu',
            value: `${metrics.churnRate}%`,
            formula: `Dari ${metrics.churnDueCount} periode yang berakhir bulan lalu, ${metrics.churnedCount} tidak diperpanjang dalam masa tenggang.`,
        },
    ];

    return (
        <AdminLayout title="Ringkasan bisnis" activeTab="summary">
            <div className="mb-6">
                <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                    Ringkasan bisnis
                </h1>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Metrik pelanggan aktif, pendapatan, dan perpanjangan yang akan datang.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3.5"
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span className="text-[12px] text-[var(--text-muted)]">
                                {card.label}
                            </span>
                            <Tooltip content={card.formula}>
                                <button
                                    type="button"
                                    aria-label={`Rumus ${card.label}`}
                                    className="text-[var(--text-faint)] hover:text-[var(--text)]"
                                >
                                    <Info className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                            </Tooltip>
                        </div>
                        <p className="mt-1.5 tabular-nums text-[18px] font-semibold text-[var(--text)]">
                            {card.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                    {
                        label: 'Token tersedia',
                        value: tokenStats.available,
                        formula: 'Token berstatus Tersedia dan belum melewati batas berlaku.',
                    },
                    {
                        label: 'Token terpakai',
                        value: tokenStats.redeemed,
                        formula: 'Token yang sudah ditebus oleh pelanggan.',
                    },
                    {
                        label: 'Token kedaluwarsa',
                        value: tokenStats.expired,
                        formula: 'Token belum terpakai yang sudah melewati batas berlaku.',
                    },
                    {
                        label: 'Token dicabut',
                        value: tokenStats.revoked,
                        formula: 'Token yang dicabut oleh admin sebelum ditebus.',
                    },
                ].map((card) => (
                    <div
                        key={card.label}
                        className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3.5"
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span className="text-[12px] text-[var(--text-muted)]">
                                {card.label}
                            </span>
                            <Tooltip content={card.formula}>
                                <button
                                    type="button"
                                    aria-label={`Rumus ${card.label}`}
                                    className="text-[var(--text-faint)] hover:text-[var(--text)]"
                                >
                                    <Info className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                            </Tooltip>
                        </div>
                        <p className="mt-1.5 tabular-nums text-[18px] font-semibold text-[var(--text)]">
                            {card.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
                    <h2 className="mb-3 text-[14px] font-semibold">
                        Pendapatan 12 bulan terakhir
                    </h2>
                    <div className="h-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={series}>
                                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={70} />
                                <RechartsTooltip
                                    contentStyle={{
                                        backgroundColor: 'var(--surface-2)',
                                        borderColor: 'var(--border)',
                                        color: 'var(--text)',
                                        fontSize: '12px',
                                    }}
                                    formatter={(val) => [
                                        formatRupiah(Number(val ?? 0)),
                                        'Pendapatan',
                                    ]}
                                />
                                <Bar dataKey="revenue" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
                    <h2 className="mb-3 text-[14px] font-semibold">
                        Pelanggan aktif 12 bulan terakhir
                    </h2>
                    <div className="h-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={series}>
                                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                                <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={40} />
                                <RechartsTooltip
                                    contentStyle={{
                                        backgroundColor: 'var(--surface-2)',
                                        borderColor: 'var(--border)',
                                        color: 'var(--text)',
                                        fontSize: '12px',
                                    }}
                                    formatter={(val) => [
                                        String(val ?? 0),
                                        'Pelanggan aktif',
                                    ]}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="activeCustomers"
                                    stroke="var(--chart-2)"
                                    strokeWidth={2}
                                    dot={{ r: 3 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 lg:col-span-2">
                    <h2 className="mb-3 text-[14px] font-semibold">
                        Akan habis dalam {metrics.expiringSoonDays} hari
                    </h2>
                    {expiringWorkspaces.length === 0 ? (
                        <p className="text-[13px] text-[var(--text-muted)]">
                            Tidak ada pelanggan yang akan habis dalam waktu dekat.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                        <th className="py-2 pr-3 font-normal">Pelanggan</th>
                                        <th className="py-2 pr-3 font-normal">Paket</th>
                                        <th className="py-2 pr-3 font-normal">Berakhir</th>
                                        <th className="py-2 pr-3 font-normal">Sisa</th>
                                        <th className="py-2 text-right font-normal">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {expiringWorkspaces.map((item) => (
                                        <tr
                                            key={item.workspaceId}
                                            className="border-b border-[var(--border)] text-[13px] last:border-b-0"
                                        >
                                            <td className="py-2.5 pr-3">
                                                <div className="font-medium">{item.name}</div>
                                                <div className="text-[12px] text-[var(--text-muted)]">
                                                    {item.email}
                                                </div>
                                            </td>
                                            <td className="py-2.5 pr-3">
                                                <Chip
                                                    color={
                                                        item.planCode === 'pro'
                                                            ? 'var(--palette-purple)'
                                                            : 'var(--palette-blue)'
                                                    }
                                                >
                                                    {item.planName} · {item.billingCycleLabel}
                                                </Chip>
                                            </td>
                                            <td className="tabular-nums py-2.5 pr-3 text-[var(--text-muted)]">
                                                {formatIndonesianDate(item.expiresOn)}
                                            </td>
                                            <td className="tabular-nums py-2.5 pr-3 text-[var(--palette-orange)]">
                                                {item.daysRemaining === 0
                                                    ? 'Hari ini'
                                                    : `${item.daysRemaining} hari`}
                                            </td>
                                            <td className="py-2.5 text-right">
                                                <Button
                                                    variant="secondary"
                                                    onClick={() => openRenew(item)}
                                                >
                                                    Perpanjang
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
                    <h2 className="mb-3 text-[14px] font-semibold">
                        Rincian per paket & siklus
                    </h2>
                    {breakdown.length === 0 ? (
                        <p className="text-[13px] text-[var(--text-muted)]">
                            Belum ada pelanggan aktif.
                        </p>
                    ) : (
                        <ul className="divide-y divide-[var(--border)]">
                            {breakdown.map((row) => (
                                <li
                                    key={`${row.planName}-${row.billingCycle}`}
                                    className="flex items-center justify-between py-2.5 text-[13px]"
                                >
                                    <span className="text-[var(--text-muted)]">
                                        {row.planName} · {row.billingCycleLabel}
                                    </span>
                                    <span className="tabular-nums font-semibold">
                                        {row.count}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            <RecordPaymentModal
                isOpen={renewTarget !== null}
                customer={renewTarget}
                initialCycle={renewTarget?.subscriptionPlan}
                plans={plans}
                methods={methods}
                onClose={() => setRenewTarget(null)}
            />
        </AdminLayout>
    );
}
