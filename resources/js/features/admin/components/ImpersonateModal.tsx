import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Modal } from '@/Components/ui/Modal';
import { Textarea } from '@/Components/ui/Textarea';
import type { AdminCustomerItem } from '@/features/admin/types/admin';

export interface ImpersonateModalProps {
    isOpen: boolean;
    customer: AdminCustomerItem | null;
    onClose: () => void;
}

export function ImpersonateModal({
    isOpen,
    customer,
    onClose,
}: ImpersonateModalProps) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        reason: '',
        mode: 'read_only' as 'read_only' | 'can_edit',
    });

    useEffect(() => {
        if (!isOpen) {
            return;
        }
        clearErrors();
        setData({
            reason: '',
            mode: 'read_only',
        });
    }, [isOpen, customer]);

    const handleClose = () => {
        reset();
        clearErrors();
        onClose();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!customer) {
            return;
        }

        post(`/admin/users/${customer.id}/impersonate`, {
            onSuccess: () => handleClose(),
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={`Masuk sebagai: ${customer?.name ?? ''}`}
            footer={
                <>
                    <Button variant="ghost" onClick={handleClose}>
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="impersonate-form"
                        variant="danger"
                        loading={processing}
                    >
                        Masuk sekarang
                    </Button>
                </>
            }
        >
            <form id="impersonate-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
                <p className="text-[13px] text-[var(--text-muted)]">
                    Sesi ini tercatat di jejak audit dan otomatis berakhir setelah 30 menit tidak
                    aktif. Aksi sensitif (ganti email/sandi, kelola tim, ekspor data) diblokir.
                </p>

                <div className="space-y-2">
                    <span className="block text-[12px] font-medium text-[var(--text-muted)]">
                        Mode akses
                    </span>
                    <label className="flex items-start gap-2.5 rounded-[var(--r-md)] border border-[var(--border)] p-3 text-[13px]">
                        <input
                            type="radio"
                            name="impersonate_mode"
                            checked={data.mode === 'read_only'}
                            onChange={() => setData('mode', 'read_only')}
                            className="mt-0.5"
                        />
                        <div>
                            <div className="font-medium text-[var(--text)]">
                                Hanya lihat (disarankan)
                            </div>
                            <div className="text-[12px] text-[var(--text-muted)]">
                                Semua perubahan data ditolak oleh server.
                            </div>
                        </div>
                    </label>
                    <label className="flex items-start gap-2.5 rounded-[var(--r-md)] border border-[var(--border)] p-3 text-[13px]">
                        <input
                            type="radio"
                            name="impersonate_mode"
                            checked={data.mode === 'can_edit'}
                            onChange={() => setData('mode', 'can_edit')}
                            className="mt-0.5"
                        />
                        <div>
                            <div className="font-medium text-[var(--text)]">Bisa ubah</div>
                            <div className="text-[12px] text-[var(--text-muted)]">
                                Dapat membantu isi konten/report, kecuali aksi sensitif.
                            </div>
                        </div>
                    </label>
                </div>

                <Textarea
                    id="impersonate-reason"
                    label="Alasan masuk (wajib, minimal 10 karakter)"
                    rows={3}
                    value={data.reason}
                    onChange={(e) => setData('reason', e.target.value)}
                    placeholder="Contoh: Membantu pelanggan memeriksa laporan konten yang tidak tampil"
                    error={errors.reason}
                />
            </form>
        </Modal>
    );
}
