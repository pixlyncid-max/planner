import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import type { AdminCustomerItem } from '@/features/admin/types/admin';

export interface ResetPasswordModalProps {
    isOpen: boolean;
    customer: AdminCustomerItem | null;
    onClose: () => void;
}

export function ResetPasswordModal({
    isOpen,
    customer,
    onClose,
}: ResetPasswordModalProps) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        password: '',
    });

    useEffect(() => {
        if (!isOpen) {
            return;
        }
        clearErrors();
        setData('password', '');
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

        post(`/admin/users/${customer.id}/reset-password`, {
            preserveScroll: true,
            onSuccess: () => handleClose(),
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={`Reset kata sandi: ${customer?.name ?? ''}`}
            footer={
                <>
                    <Button variant="ghost" onClick={handleClose}>
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="reset-customer-password-form"
                        variant="primary"
                        loading={processing}
                    >
                        Simpan kata sandi
                    </Button>
                </>
            }
        >
            <form
                id="reset-customer-password-form"
                onSubmit={handleSubmit}
                className="space-y-4"
                noValidate
            >
                <p className="text-[13px] text-[var(--text-muted)]">
                    Pelanggan akan diminta mengganti kata sandi ini saat masuk berikutnya.
                </p>
                <Input
                    id="reset-customer-password"
                    type="password"
                    label="Kata sandi baru"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    placeholder="Minimal 8 karakter"
                    error={errors.password}
                />
            </form>
        </Modal>
    );
}
