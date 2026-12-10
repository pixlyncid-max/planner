import { router, useForm } from '@inertiajs/react';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { IconButton } from '@/Components/ui/IconButton';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { generateRandomPassword } from '@/features/team/types/team';
import type { TeamMemberItem } from '@/features/team/types/team';

interface MemberActionModalsProps {
    editingMember: TeamMemberItem | null;
    resettingMember: TeamMemberItem | null;
    removingMember: TeamMemberItem | null;
    onCloseEdit: () => void;
    onCloseReset: () => void;
    onCloseRemove: () => void;
}

export function MemberActionModals({
    editingMember,
    resettingMember,
    removingMember,
    onCloseEdit,
    onCloseReset,
    onCloseRemove,
}: MemberActionModalsProps) {
    const [showResetPassword, setShowResetPassword] = useState(false);

    const editForm = useForm({ name: '' });
    const resetForm = useForm({ password: '' });

    useEffect(() => {
        if (editingMember) {
            editForm.setData('name', editingMember.name);
            editForm.clearErrors();
        }
    }, [editingMember]);

    useEffect(() => {
        if (resettingMember) {
            resetForm.setData('password', '');
            resetForm.clearErrors();
            setShowResetPassword(false);
        }
    }, [resettingMember]);

    const submitEdit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!editingMember) {
            return;
        }
        editForm.put(`/team/${editingMember.id}`, {
            preserveScroll: true,
            onSuccess: () => onCloseEdit(),
        });
    };

    const submitReset = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!resettingMember) {
            return;
        }
        resetForm.post(`/team/${resettingMember.id}/reset-password`, {
            preserveScroll: true,
            onSuccess: () => onCloseReset(),
        });
    };

    const confirmRemove = () => {
        if (!removingMember) {
            return;
        }
        router.delete(`/team/${removingMember.id}`, {
            preserveScroll: true,
            onSuccess: () => onCloseRemove(),
        });
    };

    return (
        <>
            <Modal
                isOpen={editingMember !== null}
                onClose={onCloseEdit}
                title="Ubah nama anggota"
                footer={
                    <>
                        <Button variant="ghost" onClick={onCloseEdit}>
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="edit-team-member-form"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Simpan nama
                        </Button>
                    </>
                }
            >
                <form id="edit-team-member-form" onSubmit={submitEdit} className="space-y-4">
                    <Input
                        label="Nama"
                        value={editForm.data.name}
                        onChange={(e) => editForm.setData('name', e.target.value)}
                        error={editForm.errors.name}
                    />
                </form>
            </Modal>

            <Modal
                isOpen={resettingMember !== null}
                onClose={onCloseReset}
                title={`Reset kata sandi: ${resettingMember?.name ?? ''}`}
                footer={
                    <>
                        <Button variant="ghost" onClick={onCloseReset}>
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="reset-member-password-form"
                            variant="primary"
                            loading={resetForm.processing}
                        >
                            Reset sandi
                        </Button>
                    </>
                }
            >
                <form id="reset-member-password-form" onSubmit={submitReset} className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <label
                            htmlFor="reset-member-password-input"
                            className="text-[13px] font-medium text-[var(--text)]"
                        >
                            Kata sandi baru
                        </label>
                        <Button
                            variant="ghost"
                            onClick={() => {
                                resetForm.setData('password', generateRandomPassword());
                                setShowResetPassword(true);
                            }}
                        >
                            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Buat acak</span>
                        </Button>
                    </div>

                    <div className="relative">
                        <Input
                            id="reset-member-password-input"
                            type={showResetPassword ? 'text' : 'password'}
                            value={resetForm.data.password}
                            onChange={(e) => resetForm.setData('password', e.target.value)}
                            error={resetForm.errors.password}
                            className="pr-9"
                        />
                        <IconButton
                            aria-label={showResetPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                            onClick={() => setShowResetPassword((prev) => !prev)}
                            className="absolute top-0.5 right-0.5 h-7 w-7"
                        >
                            {showResetPassword ? (
                                <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                            ) : (
                                <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                            )}
                        </IconButton>
                    </div>

                    <p className="text-[12px] text-[var(--text-muted)]">
                        Anggota wajib mengganti kata sandi ini saat masuk berikutnya.
                    </p>
                </form>
            </Modal>

            <Modal
                isOpen={removingMember !== null}
                onClose={onCloseRemove}
                title="Hapus anggota?"
                footer={
                    <>
                        <Button variant="ghost" onClick={onCloseRemove}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={confirmRemove}>
                            Hapus anggota
                        </Button>
                    </>
                }
            >
                <p className="text-[13px] text-[var(--text-muted)]">
                    Anggota "{removingMember?.name}" tidak lagi dapat masuk ke workspace ini. Seluruh konten, tugas, dan report yang dibuatnya tetap tersimpan.
                </p>
            </Modal>
        </>
    );
}
