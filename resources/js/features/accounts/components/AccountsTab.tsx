import { router, useForm } from '@inertiajs/react';
import { Archive, Check, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';
import type { PlatformValue } from '@/types/domain';

export interface SettingsAccountItem {
    id: number;
    name: string;
    platform: PlatformValue;
    platformLabel: string;
    color: string;
    weeklyTarget: number;
    monthlyTarget: number;
    contentCount: number;
}

export interface PlanInfo {
    name: string;
    cycleLabel: string;
    expiresOn: string | null;
    accountsUsed: number;
    accountsLimit: number | null;
    contentsUsed?: number;
    contentsLimit?: number | null;
    canAddAccount: boolean;
    limitMessage: string;
}

export interface AdminContact {
    whatsapp: string;
    email: string;
}

interface AccountsTabProps {
    accounts: SettingsAccountItem[];
    platforms: Array<{ id: PlatformValue; label: string }>;
    palette: string[];
    planInfo: PlanInfo;
    adminContact: AdminContact;
    isReadOnly: boolean;
}

export function buildAdminContactHref(contact: AdminContact): string | null {
    if (contact.whatsapp.trim() !== '') {
        const digits = contact.whatsapp.replace(/[^0-9]/g, '');
        if (digits !== '') {
            return `https://wa.me/${digits}`;
        }
    }

    if (contact.email.trim() !== '') {
        return `mailto:${contact.email.trim()}`;
    }

    return null;
}

export function AccountsTab({
    accounts,
    platforms,
    palette,
    planInfo,
    adminContact,
    isReadOnly,
}: AccountsTabProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<SettingsAccountItem | null>(null);
    const [archiving, setArchiving] = useState<SettingsAccountItem | null>(null);

    const form = useForm({
        name: '',
        platform: (platforms[0]?.id ?? 'instagram') as PlatformValue,
        color: palette[0] ?? '#e8883a',
        weekly_target: 3,
        monthly_target: 12,
    });

    const openCreate = () => {
        setEditing(null);
        form.setData({
            name: '',
            platform: (platforms[0]?.id ?? 'instagram') as PlatformValue,
            color: palette[0] ?? '#e8883a',
            weekly_target: 3,
            monthly_target: 12,
        });
        form.clearErrors();
        setModalOpen(true);
    };

    const openEdit = (account: SettingsAccountItem) => {
        setEditing(account);
        form.setData({
            name: account.name,
            platform: account.platform,
            color: account.color,
            weekly_target: account.weeklyTarget,
            monthly_target: account.monthlyTarget,
        });
        form.clearErrors();
        setModalOpen(true);
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (editing) {
            form.put(`/accounts/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
            return;
        }

        form.post('/accounts', {
            preserveScroll: true,
            onSuccess: () => setModalOpen(false),
        });
    };

    const confirmArchive = () => {
        if (!archiving) {
            return;
        }
        router.post(
            `/accounts/${archiving.id}/archive`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setArchiving(null),
            },
        );
    };

    const contactHref = buildAdminContactHref(adminContact);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                        Akun media sosial
                    </h2>
                    <p className="text-[13px] text-[var(--text-muted)]">
                        Warna akun mengikuti seluruh konten dan target di aplikasi.
                    </p>
                </div>

                <Button
                    variant="primary"
                    disabled={isReadOnly || !planInfo.canAddAccount}
                    onClick={openCreate}
                >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Tambah akun</span>
                </Button>
            </div>

            {!planInfo.canAddAccount && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[13px] text-[var(--text)]">
                    <span>{planInfo.limitMessage}</span>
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

            {accounts.length === 0 ? (
                <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    <EmptyState
                        message="Belum ada akun media sosial. Tambahkan akun pertama untuk mulai merencanakan konten."
                        actionLabel={isReadOnly ? undefined : 'Tambah akun'}
                        onAction={isReadOnly ? undefined : openCreate}
                    />
                </div>
            ) : (
                <div className="divide-y divide-[var(--border)] rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    {accounts.map((account) => (
                        <div
                            key={account.id}
                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <span
                                    className="h-3 w-3 shrink-0 rounded-full"
                                    style={{ backgroundColor: account.color }}
                                    aria-hidden="true"
                                />
                                <div className="min-w-0">
                                    <p className="truncate text-[14px] font-medium text-[var(--text)]">
                                        {account.name}{' '}
                                        <span className="text-[12px] font-normal text-[var(--text-muted)]">
                                            {account.platformLabel}
                                        </span>
                                    </p>
                                    <p className="text-[12px] text-[var(--text-muted)] tabular-nums">
                                        Target {account.weeklyTarget}/minggu · {account.monthlyTarget}/bulan · {account.contentCount} konten
                                    </p>
                                </div>
                            </div>

                            {!isReadOnly && (
                                <div className="flex items-center gap-1.5">
                                    <Button variant="ghost" onClick={() => openEdit(account)}>
                                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                        <span>Ubah</span>
                                    </Button>
                                    <Button variant="danger" onClick={() => setArchiving(account)}>
                                        <Archive className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                        <span>Arsipkan</span>
                                    </Button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Ubah akun' : 'Tambah akun'}
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="settings-account-form"
                            variant="primary"
                            loading={form.processing}
                        >
                            Simpan akun
                        </Button>
                    </>
                }
            >
                <form id="settings-account-form" onSubmit={submit} className="space-y-4">
                    <Input
                        label="Nama akun"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        error={form.errors.name}
                        placeholder="Contoh: Kopi Senja"
                    />

                    <Select
                        label="Platform"
                        value={form.data.platform}
                        onChange={(e) => form.setData('platform', e.target.value as PlatformValue)}
                        error={form.errors.platform}
                    >
                        {platforms.map((platform) => (
                            <option key={platform.id} value={platform.id}>
                                {platform.label}
                            </option>
                        ))}
                    </Select>

                    <div>
                        <span className="mb-1.5 block text-[13px] leading-5 font-medium text-[var(--text)]">
                            Warna
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {palette.map((color) => {
                                const selected = form.data.color === color;
                                return (
                                    <button
                                        key={color}
                                        type="button"
                                        aria-label={`Pilih warna ${color}`}
                                        aria-pressed={selected}
                                        onClick={() => form.setData('color', color)}
                                        className={`flex h-7 w-7 items-center justify-center rounded-full border-2 ${
                                            selected ? 'border-[var(--text)]' : 'border-transparent'
                                        }`}
                                        style={{ backgroundColor: color }}
                                    >
                                        {selected && (
                                            <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" strokeWidth={2.5} />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        {form.errors.color && (
                            <p className="mt-1 text-[12px] text-[var(--danger)]">{form.errors.color}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            type="number"
                            min={0}
                            max={30}
                            label="Target mingguan"
                            value={String(form.data.weekly_target)}
                            onChange={(e) => form.setData('weekly_target', Number(e.target.value || 0))}
                            error={form.errors.weekly_target}
                        />
                        <Input
                            type="number"
                            min={0}
                            max={200}
                            label="Target bulanan"
                            value={String(form.data.monthly_target)}
                            onChange={(e) => form.setData('monthly_target', Number(e.target.value || 0))}
                            error={form.errors.monthly_target}
                        />
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={archiving !== null}
                onClose={() => setArchiving(null)}
                title="Arsipkan akun?"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setArchiving(null)}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={confirmArchive}>
                            Arsipkan akun
                        </Button>
                    </>
                }
            >
                <p className="text-[13px] text-[var(--text-muted)]">
                    Akun "{archiving?.name}" akan disembunyikan dari pilihan baru, tetapi seluruh konten yang sudah ada tetap aman tersimpan.
                </p>
            </Modal>
        </div>
    );
}
