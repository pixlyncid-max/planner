import { Head, router, usePage } from '@inertiajs/react';
import { KeyRound, Pencil, Plus, Trash2, UserCheck, UserX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/EmptyState';
import { ProgressBar } from '@/Components/ui/ProgressBar';
import { Toast } from '@/Components/ui/Toast';
import type { ToastVariant } from '@/Components/ui/Toast';
import { buildAdminContactHref } from '@/features/accounts/components/AccountsTab';
import type { AdminContact } from '@/features/accounts/components/AccountsTab';
import { AddMemberModal } from '@/features/team/components/AddMemberModal';
import { MemberActionModals } from '@/features/team/components/MemberActionModals';
import type { TeamMemberItem, TeamQuotaInfo } from '@/features/team/types/team';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import type { PageProps } from '@/types';

interface TeamIndexProps {
    members: TeamMemberItem[];
    quota: TeamQuotaInfo;
    adminContact: AdminContact;
}

export default function Index({ members, quota, adminContact }: TeamIndexProps) {
    const { flash, subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);

    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editingMember, setEditingMember] = useState<TeamMemberItem | null>(null);
    const [resettingMember, setResettingMember] = useState<TeamMemberItem | null>(null);
    const [removingMember, setRemovingMember] = useState<TeamMemberItem | null>(null);
    const [toast, setToast] = useState<{ message: string; variant: ToastVariant } | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ message: flash.success, variant: 'default' });
        } else if (flash?.error) {
            setToast({ message: flash.error, variant: 'error' });
        }
    }, [flash?.success, flash?.error]);

    const contactHref = buildAdminContactHref(adminContact);

    return (
        <>
            <Head title="Tim Anda" />
            <CustomerAppLayout
                title="Tim Anda"
                showAccountFilter={false}
                headerActions={
                    !isReadOnly ? (
                        <Button
                            variant="primary"
                            disabled={!quota.canAdd}
                            onClick={() => setAddModalOpen(true)}
                        >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Tambah anggota</span>
                        </Button>
                    ) : undefined
                }
            >
                <div className="max-w-4xl space-y-5">
                    <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[13px] text-[var(--text)] tabular-nums">
                                <span className="font-semibold">
                                    {quota.used} dari {quota.limit}
                                </span>{' '}
                                <span className="text-[var(--text-muted)]">anggota terpakai</span>
                            </p>
                        </div>
                        <div className="mt-2">
                            <ProgressBar value={quota.used} max={quota.limit} />
                        </div>

                        {!quota.canAdd && (
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-[13px] text-[var(--text-muted)]">
                                <span>{quota.limitMessage}</span>
                                {contactHref && (
                                    <a
                                        href={contactHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex h-8 items-center rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface-hover)] px-3 text-[13px] font-medium text-[var(--text)] hover:border-[var(--border-strong)]"
                                    >
                                        Hubungi admin
                                    </a>
                                )}
                            </div>
                        )}
                    </div>

                    {members.length === 0 ? (
                        <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                            <EmptyState
                                message="Belum ada anggota tim. Tambahkan anggota untuk berkolaborasi dalam workspace ini."
                                actionLabel={!isReadOnly && quota.canAdd ? 'Tambah anggota' : undefined}
                                onAction={
                                    !isReadOnly && quota.canAdd
                                        ? () => setAddModalOpen(true)
                                        : undefined
                                }
                            />
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                            <table className="w-full min-w-[640px] border-collapse text-left text-[13px] leading-5">
                                <thead>
                                    <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                        <th className="px-3.5 py-2.5 font-medium">Nama</th>
                                        <th className="px-3.5 py-2.5 font-medium">Email</th>
                                        <th className="px-3.5 py-2.5 font-medium">Status</th>
                                        <th className="px-3.5 py-2.5 font-medium">Login terakhir</th>
                                        {!isReadOnly && (
                                            <th className="px-3.5 py-2.5 text-right font-medium">
                                                Aksi
                                            </th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {members.map((member) => (
                                        <tr
                                            key={member.id}
                                            className="border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--surface-hover)]"
                                        >
                                            <td className="px-3.5 py-2.5 font-medium text-[var(--text)]">
                                                {member.name}
                                            </td>
                                            <td className="px-3.5 py-2.5 text-[var(--text-muted)]">
                                                {member.email}
                                            </td>
                                            <td className="px-3.5 py-2.5">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 text-[12px] font-medium ${
                                                        member.isActive
                                                            ? 'text-[var(--success)]'
                                                            : 'text-[var(--text-muted)]'
                                                    }`}
                                                >
                                                    <span
                                                        className="h-1.5 w-1.5 rounded-full"
                                                        style={{
                                                            backgroundColor: member.isActive
                                                                ? 'var(--success)'
                                                                : 'var(--text-faint)',
                                                        }}
                                                        aria-hidden="true"
                                                    />
                                                    <span>{member.isActive ? 'Aktif' : 'Nonaktif'}</span>
                                                </span>
                                            </td>
                                            <td className="px-3.5 py-2.5 text-[var(--text-muted)]">
                                                {member.lastLoginLabel}
                                            </td>
                                            {!isReadOnly && (
                                                <td className="px-3.5 py-2.5 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            onClick={() => setEditingMember(member)}
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                                            <span>Ubah</span>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            onClick={() => setResettingMember(member)}
                                                        >
                                                            <KeyRound className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                                            <span>Reset sandi</span>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            onClick={() =>
                                                                router.post(
                                                                    `/team/${member.id}/toggle-active`,
                                                                    {},
                                                                    { preserveScroll: true },
                                                                )
                                                            }
                                                        >
                                                            {member.isActive ? (
                                                                <>
                                                                    <UserX className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                                                    <span>Nonaktifkan</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <UserCheck className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                                                    <span>Aktifkan</span>
                                                                </>
                                                            )}
                                                        </Button>
                                                        <Button
                                                            variant="danger"
                                                            onClick={() => setRemovingMember(member)}
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                                            <span>Hapus</span>
                                                        </Button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <AddMemberModal
                    isOpen={addModalOpen}
                    onClose={() => setAddModalOpen(false)}
                />

                <MemberActionModals
                    editingMember={editingMember}
                    resettingMember={resettingMember}
                    removingMember={removingMember}
                    onCloseEdit={() => setEditingMember(null)}
                    onCloseReset={() => setResettingMember(null)}
                    onCloseRemove={() => setRemovingMember(null)}
                />

                {toast && (
                    <Toast
                        message={toast.message}
                        variant={toast.variant}
                        onDismiss={() => setToast(null)}
                    />
                )}
            </CustomerAppLayout>
        </>
    );
}
