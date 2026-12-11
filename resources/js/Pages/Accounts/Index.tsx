import { Head, router, usePage } from '@inertiajs/react';
import { Archive, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { AccountModal } from '@/Components/domain/AccountModal';
import { Button } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/EmptyState';
import { GlassCard } from '@/Components/ui/GlassCard';
import { Modal } from '@/Components/ui/Modal';
import { ProgressBar } from '@/Components/ui/ProgressBar';
import { buildAdminContactHref } from '@/features/accounts/components/AccountsTab';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import type { PageProps } from '@/types';
import type { PlatformValue } from '@/types/domain';

interface AccountCardItem {
    id: number;
    name: string;
    platform: PlatformValue;
    platformLabel: string;
    color: string;
    weeklyTarget: number;
    monthlyTarget: number;
    weeklyCount: number;
    monthlyCount: number;
    contentCount: number;
}

interface AccountsPageProps {
    accounts: AccountCardItem[];
    platforms: { id: PlatformValue; label: string }[];
    palette: string[];
    accountUsage: { used: number; limit: number | null; canAdd: boolean };
    accountLimitMessage: string;
    adminContact: { whatsapp: string; email: string };
}

export default function Index({
    accounts,
    platforms,
    palette,
    accountUsage,
    accountLimitMessage,
    adminContact,
}: AccountsPageProps) {
    const { subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<AccountCardItem | null>(null);
    const [archiving, setArchiving] = useState<AccountCardItem | null>(null);
    const [processingArchive, setProcessingArchive] = useState(false);

    const contactHref = buildAdminContactHref(adminContact);

    const canAddAccount =
        accountUsage.canAdd ??
        (accountUsage.limit === null || accountUsage.used < accountUsage.limit);

    const confirmArchive = () => {
        if (!archiving) return;
        setProcessingArchive(true);
        router.post(
            `/accounts/${archiving.id}/archive`,
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessingArchive(false);
                    setArchiving(null);
                },
            },
        );
    };

    return (
        <CustomerAppLayout
            title="Akun media sosial"
            showAccountFilter={false}
            headerActions={
                <Button
                    variant="primary"
                    disabled={isReadOnly || !canAddAccount}
                    onClick={() => {
                        setEditing(null);
                        setModalOpen(true);
                    }}
                >
                    <Plus className="h-4 w-4" strokeWidth={1.75} />
                    <span>Tambah akun</span>
                </Button>
            }
        >
            <Head title="Akun media sosial" />

            <div className="space-y-5">
                {!canAddAccount && (
                    <GlassCard className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-[13px] text-[var(--text)]">{accountLimitMessage}</p>
                        {contactHref && (
                            <a
                                href={contactHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-8 items-center rounded-[var(--r-md)] bg-[var(--accent)] px-3 text-[13px] font-medium text-[var(--accent-text)]"
                            >
                                Hubungi admin
                            </a>
                        )}
                    </GlassCard>
                )}

                {accounts.length === 0 ? (
                    <GlassCard>
                        <EmptyState
                            pose="mascot-sleepy"
                            message="Belum ada akun media sosial. Tambahkan akun pertama Anda."
                            actionLabel={isReadOnly ? undefined : 'Tambah akun'}
                            onAction={() => {
                                setEditing(null);
                                setModalOpen(true);
                            }}
                        />
                    </GlassCard>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {accounts.map((account) => {
                            const weeklyPct =
                                account.weeklyTarget > 0
                                    ? Math.min(100, Math.round((account.weeklyCount / account.weeklyTarget) * 100))
                                    : 0;
                            const monthlyPct =
                                account.monthlyTarget > 0
                                    ? Math.min(100, Math.round((account.monthlyCount / account.monthlyTarget) * 100))
                                    : 0;

                            return (
                                <GlassCard key={account.id} className="flex flex-col justify-between gap-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <span
                                                className="h-3 w-3 shrink-0 rounded-full"
                                                style={{ backgroundColor: account.color }}
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <h2 className="text-[15px] font-semibold text-[var(--text)]">
                                                    {account.name}
                                                </h2>
                                                <p className="text-[12px] text-[var(--text-muted)]">
                                                    {account.platformLabel} ·{' '}
                                                    <span className="tabular-nums">{account.contentCount}</span> konten
                                                </p>
                                            </div>
                                        </div>

                                        {!isReadOnly && (
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => {
                                                        setEditing(account);
                                                        setModalOpen(true);
                                                    }}
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </Button>
                                                <Button variant="danger" onClick={() => setArchiving(account)}>
                                                    <Archive className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2.5">
                                        <div>
                                            <div className="mb-1 flex justify-between text-[12px]">
                                                <span className="text-[var(--text-muted)]">Target mingguan</span>
                                                <span className="tabular-nums text-[var(--text)]">
                                                    {account.weeklyCount}/{account.weeklyTarget}
                                                </span>
                                            </div>
                                            <ProgressBar value={weeklyPct} color={account.color} />
                                        </div>
                                        <div>
                                            <div className="mb-1 flex justify-between text-[12px]">
                                                <span className="text-[var(--text-muted)]">Target bulanan</span>
                                                <span className="tabular-nums text-[var(--text)]">
                                                    {account.monthlyCount}/{account.monthlyTarget}
                                                </span>
                                            </div>
                                            <ProgressBar value={monthlyPct} color={account.color} />
                                        </div>
                                    </div>
                                </GlassCard>
                            );
                        })}
                    </div>
                )}
            </div>

            <AccountModal
                isOpen={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setEditing(null);
                }}
                account={editing}
            />

            <Modal
                isOpen={Boolean(archiving)}
                onClose={() => setArchiving(null)}
                title="Arsipkan akun media sosial?"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setArchiving(null)}>
                            Batal
                        </Button>
                        <Button variant="danger" loading={processingArchive} onClick={confirmArchive}>
                            Arsipkan
                        </Button>
                    </>
                }
            >
                <p className="text-[14px] text-[var(--text-muted)]">
                    Akun <strong className="text-[var(--text)]">{archiving?.name}</strong> akan disembunyikan,
                    sedangkan konten yang sudah ada tetap aman.
                </p>
            </Modal>
        </CustomerAppLayout>
    );
}
