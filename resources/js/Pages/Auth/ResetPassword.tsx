import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { AuthLayout } from '@/Layouts/AuthLayout';

interface ResetPasswordProps {
    token: string;
    email: string;
}

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const { data, setData, post, processing, errors } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/reset-sandi', {
            onFinish: () => setData({ ...data, password: '', password_confirmation: '' }),
        });
    };

    return (
        <AuthLayout title="Reset kata sandi" showMascot={false}>
            <div className="mb-5 text-center">
                <h1 className="text-[20px] leading-7 font-semibold text-[var(--text)]">
                    Buat Kata Sandi Baru
                </h1>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Gunakan minimal 8 karakter untuk keamanan akun Anda.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <Input
                    id="email"
                    type="email"
                    label="Email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
                />
                <Input
                    id="password"
                    type="password"
                    label="Kata sandi baru"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                />
                <Input
                    id="password_confirmation"
                    type="password"
                    label="Konfirmasi kata sandi"
                    value={data.password_confirmation}
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                    error={errors.password_confirmation}
                />
                <Button type="submit" variant="primary" loading={processing} className="h-10 w-full md:h-9">
                    Simpan kata sandi baru
                </Button>
            </form>
        </AuthLayout>
    );
}
