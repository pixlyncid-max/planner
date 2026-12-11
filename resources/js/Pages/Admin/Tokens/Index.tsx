import { router, useForm } from '@inertiajs/react';
import { Copy, Download, MessageSquare, Plus, ShieldOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';
import type { AdminTokenItem, EffectiveTokenStatus, TokenStats } from '@/features/admin/tokens/types';
import type { AdminPlanItem, PaymentMethodOption } from '@/features/admin/types/admin';
import { AdminLayout } from '@/Layouts/AdminLayout';

interface TokensIndexProps {
    tokens: AdminTokenItem[];
    filters: { status: string; q: string };
    stats: TokenStats;
    plans: AdminPlanItem[];
    methods: PaymentMethodOption[];
    createdBatch: {
        batchRef: string;
        tokens: AdminTokenItem[];
    } | null;
}

const STATUS_CHIP_COLORS: Record<EffectiveTokenStatus, string> = {
    available: 'var(--accent)',
    redeemed: 'var(--text-muted)',
    expired: 'var(--warning)',
    revoked: 'var(--danger)',
};

export default function Index({
    tokens,
    filters,
    stats,
    plans,
    methods,
    createdBatch,
}: TokensIndexProps) {
    const [search, setSearch] = useState(filters.q);
    const [statusFilter, setStatusFilter] = useState(filters.status);
    const [createOpen, setCreateOpen] = useState(false);
    const [revokeTarget, setRevokeTarget] = useState<AdminTokenItem | null>(null);
    const [batchModalOpen, setBatchModalOpen] = useState(Boolean(createdBatch));
    const [copiedText, setCopiedText] = useState<string | null>(null);

    const defaultPlan = plans[0];
    const createForm = useForm({
        plan_id: defaultPlan?.id ?? 1,
        billing_cycle: 'monthly' as 'monthly' | 'yearly',
        quantity: 1,
        extra_member_packs: 0,
        token_count: 1,
        label: '',
        valid_until: '',
        record_payment: false,
        payment_method: methods[0]?.value ?? 'transfer',
        paid_at: new Date().toISOString().slice(0, 10),
        coupon_code: '',
    });

    const revokeForm = useForm({
        reason: '',
        void_payment: true,
    });

    useEffect(() => {
        if (createdBatch) {
            setBatchModalOpen(true);
        }
    }, [createdBatch]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            if (search.trim() !== filters.q.trim() || statusFilter !== filters.status) {
                const params: Record<string, string> = {};
                if (search.trim() !== '') params.q = search.trim();
                if (statusFilter !== '') params.status = statusFilter;
                router.get('/admin/tokens', params, {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                });
            }
        }, 250);
        return () => window.clearTimeout(timer);
    }, [search, statusFilter, filters.q, filters.status]);

    const selectedPlan = plans.find((p) => p.id === Number(createForm.data.plan_id));
    const selectedPrice = selectedPlan?.prices.find(
        (pr) => pr.billingCycle === createForm.data.billing_cycle,
    );
    const perTokenTotal =
        (selectedPrice?.price ?? 0) * createForm.data.quantity +
        (selectedPrice?.memberPackPrice ?? 0) *
            createForm.data.quantity *
            createForm.data.extra_member_packs;

    const handleCopy = async (text: string, tag: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedText(tag);
            window.setTimeout(() => setCopiedText(null), 2000);
        } catch {
            // Clipboard fallback ignored
        }
    };

    const handleCreate = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        createForm.post('/admin/tokens', {
            preserveScroll: true,
            onSuccess: () => {
                setCreateOpen(false);
                createForm.reset('label', 'valid_until', 'token_count');
            },
        });
    };

    const handleRevoke = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!revokeTarget) return;
        revokeForm.post(`/admin/tokens/${revokeTarget.id}/revoke`, {
            preserveScroll: true,
            onSuccess: () => {
                setRevokeTarget(null);
                revokeForm.reset();
            },
        });
    };

    return (
        <AdminLayout title="Token Pendaftaran" activeTab="tokens">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-[20px] font-semibold text-[var(--text)]">
                            Token pendaftaran
                        </h1>
                        <p className="text-[13px] text-[var(--text-muted)]">
                            Kode redeem sekali pakai untuk pendaftaran pelanggan baru.
                        </p>
                    </div>
                    <Button variant="primary" onClick={() => setCreateOpen(true)}>
                        <Plus className="h-4 w-4" strokeWidth={1.75} />
                        <span>Buat token</span>
                    </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
                        <p className="text-[12px] text-[var(--text-muted)]">Tersedia</p>
                        <p className="mt-1 tabular-nums text-[24px] font-semibold text-[var(--accent)]">
                            {stats.available}
                        </p>
                    </div>
                    <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
                        <p className="text-[12px] text-[var(--text-muted)]">Terpakai</p>
                        <p className="mt-1 tabular-nums text-[24px] font-semibold text-[var(--text)]">
                            {stats.redeemed}
                        </p>
                    </div>
                    <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
                        <p className="text-[12px] text-[var(--text-muted)]">Kedaluwarsa</p>
                        <p className="mt-1 tabular-nums text-[24px] font-semibold text-[var(--warning)]">
                            {stats.expired}
                        </p>
                    </div>
                    <div className="rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
                        <p className="text-[12px] text-[var(--text-muted)]">Dicabut</p>
                        <p className="mt-1 tabular-nums text-[24px] font-semibold text-[var(--danger)]">
                            {stats.revoked}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="w-full sm:w-72">
                        <Input
                            id="token-search"
                            isSearch
                            placeholder="Cari kode atau label..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onClear={() => setSearch('')}
                        />
                    </div>
                    <div className="w-48">
                        <Select
                            id="token-status"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            options={[
                                { value: '', label: 'Semua status' },
                                { value: 'available', label: 'Tersedia' },
                                { value: 'redeemed', label: 'Terpakai' },
                                { value: 'expired', label: 'Kedaluwarsa' },
                                { value: 'revoked', label: 'Dicabut' },
                            ]}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)]">
                    <table className="w-full text-left text-[13px]">
                        <thead className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                            <tr>
                                <th className="px-4 py-3 font-medium">Kode</th>
                                <th className="px-4 py-3 font-medium">Paket</th>
                                <th className="px-4 py-3 font-medium">Label</th>
                                <th className="px-4 py-3 font-medium">Berlaku s.d.</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium">Dipakai oleh</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border)]">
                            {tokens.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-10 text-center text-[var(--text-muted)]">
                                        Belum ada token yang sesuai filter.
                                    </td>
                                </tr>
                            ) : (
                                tokens.map((token) => (
                                    <tr key={token.id} className="hover:bg-[var(--surface-hover)]">
                                        <td className="px-4 py-3 font-mono text-[13px]">
                                            <span
                                                className={
                                                    token.effectiveStatus === 'redeemed'
                                                        ? 'line-through opacity-60'
                                                        : 'text-[var(--text)]'
                                                }
                                            >
                                                {token.code}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text)]">
                                            {token.planName} {token.billingCycleLabel} ({token.months} bln)
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-muted)]">
                                            {token.label ?? '-'}
                                        </td>
                                        <td className="px-4 py-3 tabular-nums text-[var(--text-muted)]">
                                            {token.validUntilLabel ?? '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Chip color={STATUS_CHIP_COLORS[token.effectiveStatus]}>
                                                {token.effectiveStatusLabel}
                                            </Chip>
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-muted)]">
                                            {token.redeemedBy ? (
                                                <div>
                                                    <p className="text-[var(--text)]">{token.redeemedBy.name}</p>
                                                    <p className="text-[11px]">{token.redeemedBy.email}</p>
                                                </div>
                                            ) : (
                                                '-'
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => handleCopy(token.code, `code-${token.id}`)}
                                                >
                                                    <Copy className="h-3.5 w-3.5" />
                                                    <span>{copiedText === `code-${token.id}` ? 'Tersalin' : 'Salin'}</span>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => handleCopy(token.shareMessage, `msg-${token.id}`)}
                                                >
                                                    <MessageSquare className="h-3.5 w-3.5" />
                                                    <span>{copiedText === `msg-${token.id}` ? 'Tersalin' : 'Pesan'}</span>
                                                </Button>
                                                {token.canRevoke && (
                                                    <Button
                                                        variant="danger"
                                                        onClick={() => setRevokeTarget(token)}
                                                    >
                                                        <ShieldOff className="h-3.5 w-3.5" />
                                                        <span>Cabut</span>
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={createOpen}
                onClose={() => setCreateOpen(false)}
                title="Buat token pendaftaran"
            >
                <form onSubmit={handleCreate} className="space-y-3.5">
                    <Select
                        id="tok-plan"
                        label="Paket"
                        value={String(createForm.data.plan_id)}
                        onChange={(e) => createForm.setData('plan_id', Number(e.target.value))}
                        options={plans.map((p) => ({ value: String(p.id), label: p.name }))}
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <Select
                            id="tok-cycle"
                            label="Siklus"
                            value={createForm.data.billing_cycle}
                            onChange={(e) =>
                                createForm.setData('billing_cycle', e.target.value as 'monthly' | 'yearly')
                            }
                            options={[
                                { value: 'monthly', label: 'Bulanan' },
                                { value: 'yearly', label: 'Tahunan' },
                            ]}
                        />
                        <Input
                            id="tok-qty"
                            type="number"
                            min={1}
                            max={24}
                            label="Jumlah periode"
                            value={String(createForm.data.quantity)}
                            onChange={(e) => createForm.setData('quantity', Number(e.target.value))}
                            error={createForm.errors.quantity}
                        />
                    </div>
                    {selectedPlan?.canAddMembers && (
                        <Input
                            id="tok-packs"
                            type="number"
                            min={0}
                            max={20}
                            label="Paket anggota tambahan (×5)"
                            value={String(createForm.data.extra_member_packs)}
                            onChange={(e) =>
                                createForm.setData('extra_member_packs', Number(e.target.value))
                            }
                        />
                    )}
                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            id="tok-count"
                            type="number"
                            min={1}
                            max={100}
                            label="Jumlah token (1–100)"
                            value={String(createForm.data.token_count)}
                            onChange={(e) => createForm.setData('token_count', Number(e.target.value))}
                            error={createForm.errors.token_count}
                        />
                        <Input
                            id="tok-valid"
                            type="date"
                            label="Berlaku sampai (opsional)"
                            value={createForm.data.valid_until}
                            onChange={(e) => createForm.setData('valid_until', e.target.value)}
                            error={createForm.errors.valid_until}
                        />
                    </div>
                    <Input
                        id="tok-label"
                        label="Label / catatan (opsional)"
                        placeholder="Misal: Budi (WA)"
                        value={createForm.data.label}
                        onChange={(e) => createForm.setData('label', e.target.value)}
                        error={createForm.errors.label}
                    />
                    <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3 space-y-3">
                        <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--text)]">
                            <input
                                type="checkbox"
                                checked={createForm.data.record_payment}
                                onChange={(e) => createForm.setData('record_payment', e.target.checked)}
                                className="h-4 w-4 rounded border-[var(--border)] accent-[var(--accent)]"
                            />
                            <span>Catat pembayaran sekaligus</span>
                        </label>
                        {createForm.data.record_payment && (
                            <div className="space-y-3 border-t border-[var(--border)] pt-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <Select
                                        id="tok-method"
                                        label="Metode pembayaran"
                                        value={createForm.data.payment_method}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'payment_method',
                                                e.target.value as PaymentMethodOption['value'],
                                            )
                                        }
                                        options={methods.map((m) => ({
                                            value: m.value,
                                            label: m.label,
                                        }))}
                                    />
                                    <Input
                                        id="tok-paid-at"
                                        type="date"
                                        label="Tanggal bayar"
                                        value={createForm.data.paid_at}
                                        onChange={(e) => createForm.setData('paid_at', e.target.value)}
                                    />
                                </div>
                                <Input
                                    id="tok-coupon"
                                    label="Kode kupon (opsional)"
                                    placeholder="Misal: DISKON20"
                                    value={createForm.data.coupon_code}
                                    onChange={(e) =>
                                        createForm.setData('coupon_code', e.target.value.toUpperCase())
                                    }
                                    error={createForm.errors.coupon_code}
                                />
                                <p className="text-[12px] text-[var(--text-muted)] tabular-nums">
                                    Nominal per token: <strong className="text-[var(--text)]">Rp {perTokenTotal.toLocaleString('id-ID')}</strong>
                                    {createForm.data.token_count > 1 && (
                                        <> · Total {createForm.data.token_count} token: <strong className="text-[var(--text)]">Rp {(perTokenTotal * createForm.data.token_count).toLocaleString('id-ID')}</strong></>
                                    )}
                                </p>
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="ghost" onClick={() => setCreateOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="primary" loading={createForm.processing}>
                            Buat token
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={Boolean(revokeTarget)}
                onClose={() => setRevokeTarget(null)}
                title={`Cabut token ${revokeTarget?.code ?? ''}`}
            >
                <form onSubmit={handleRevoke} className="space-y-4">
                    <Input
                        id="revoke-reason"
                        label="Alasan pencabutan"
                        placeholder="Misal: Pembeli batal"
                        value={revokeForm.data.reason}
                        onChange={(e) => revokeForm.setData('reason', e.target.value)}
                        error={revokeForm.errors.reason}
                    />
                    {revokeTarget?.hasPaidPayment && (
                        <label className="flex items-start gap-2 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3 text-[13px] text-[var(--text)]">
                            <input
                                type="checkbox"
                                checked={revokeForm.data.void_payment}
                                onChange={(e) => revokeForm.setData('void_payment', e.target.checked)}
                                className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-[var(--accent)]"
                            />
                            <span>
                                Batalkan pembayaran terkait juga (Rp{' '}
                                {(revokeTarget.paymentTotal ?? 0).toLocaleString('id-ID')})
                            </span>
                        </label>
                    )}
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => setRevokeTarget(null)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="danger" loading={revokeForm.processing}>
                            Cabut token
                        </Button>
                    </div>
                </form>
            </Modal>

            {createdBatch && (
                <Modal
                    isOpen={batchModalOpen}
                    onClose={() => setBatchModalOpen(false)}
                    title={`${createdBatch.tokens.length} token berhasil dibuat`}
                >
                    <div className="space-y-3">
                        <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-[13px]">
                            {createdBatch.tokens.map((t) => (
                                <div key={t.id} className="flex items-center justify-between gap-2">
                                    <span>{t.code}</span>
                                    <button
                                        type="button"
                                        onClick={() => handleCopy(t.shareMessage, `batch-${t.id}`)}
                                        className="font-sans text-[12px] text-[var(--accent)] hover:underline"
                                    >
                                        {copiedText === `batch-${t.id}` ? 'Tersalin' : 'Salin pesan'}
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-2">
                            <Button
                                variant="secondary"
                                onClick={() =>
                                    handleCopy(
                                        createdBatch.tokens.map((t) => t.code).join('\n'),
                                        'all-codes',
                                    )
                                }
                            >
                                <Copy className="h-3.5 w-3.5" />
                                <span>{copiedText === 'all-codes' ? 'Tersalin' : 'Salin semua'}</span>
                            </Button>
                            <a
                                href={`/admin/tokens/batch/${createdBatch.batchRef}/csv`}
                                className="inline-flex h-8 items-center gap-1.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--text)] hover:border-[var(--border-strong)]"
                            >
                                <Download className="h-3.5 w-3.5" />
                                <span>Unduh CSV</span>
                            </a>
                        </div>
                    </div>
                </Modal>
            )}
        </AdminLayout>
    );
}
