import { useForm } from '@inertiajs/react';
import { Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { IconButton } from '@/Components/ui/IconButton';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { generateRandomPassword } from '@/features/team/types/team';

interface AddMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AddMemberModal({ isOpen, onClose }: AddMemberModalProps) {
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
    });

    useEffect(() => {
        if (isOpen) {
            form.reset();
            form.clearErrors();
            setShowPassword(false);
        }
    }, [isOpen]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/team', {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Tambah anggota"
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="add-team-member-form"
                        variant="primary"
                        loading={form.processing}
                    >
                        Tambah anggota
                    </Button>
                </>
            }
        >
            <form id="add-team-member-form" onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Nama"
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    error={form.errors.name}
                    placeholder="Contoh: Rina Sari"
                />

                <Input
                    label="Username (opsional)"
                    value={form.data.username}
                    onChange={(e) =>
                        form.setData(
                            'username',
                            e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''),
                        )
                    }
                    error={form.errors.username}
                    placeholder="Otomatis dari email jika kosong"
                />

                <Input
                    type="email"
                    label="Email"
                    value={form.data.email}
                    onChange={(e) => form.setData('email', e.target.value)}
                    error={form.errors.email}
                    placeholder="rina@domain.com"
                />

                <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label
                            htmlFor="team-member-password"
                            className="text-[13px] leading-5 font-medium text-[var(--text)]"
                        >
                            Kata sandi awal
                        </label>
                        <Button
                            variant="ghost"
                            onClick={() => {
                                form.setData('password', generateRandomPassword());
                                setShowPassword(true);
                            }}
                        >
                            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Buat acak</span>
                        </Button>
                    </div>

                    <div className="relative">
                        <Input
                            id="team-member-password"
                            type={showPassword ? 'text' : 'password'}
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            error={form.errors.password}
                            className="pr-9"
                        />
                        <IconButton
                            aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute top-0.5 right-0.5 h-7 w-7"
                        >
                            {showPassword ? (
                                <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                            ) : (
                                <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                            )}
                        </IconButton>
                    </div>

                    <p className="mt-1.5 text-[12px] leading-4 text-[var(--text-muted)]">
                        Anggota akan diminta mengganti sandi saat masuk pertama kali. Catat sandi ini untuk diberikan kepadanya.
                    </p>
                </div>
            </form>
        </Modal>
    );
}
