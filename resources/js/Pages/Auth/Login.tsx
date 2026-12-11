import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { PixelIcon } from '@/Components/pixel/PixelIcon';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { AuthLayout } from '@/Layouts/AuthLayout';
import type { PageProps } from '@/types';

interface LoginFormData {
    email: string;
    password: string;
    remember: boolean;
}

export default function Login() {
    const { flash } = usePage<PageProps>().props;
    const { data, setData, post, processing, errors } = useForm<LoginFormData>({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/login', {
            onFinish: () => setData('password', ''),
        });
    };

    const formError = errors.email;

    return (
        <AuthLayout
            title="Masuk"
            footer={
                <p className="text-[13px] text-[var(--text-muted)]">
                    Belum punya akun?{' '}
                    <Link
                        href="/daftar"
                        className="font-medium text-[var(--accent)] hover:underline"
                    >
                        Buat akun
                    </Link>
                </p>
            }
        >
            <div className="mb-6 text-center">
                <h1 className="hidden text-[20px] leading-7 font-semibold text-[var(--text)] md:block">
                    Masuk ke Akun Anda
                </h1>
                <h1 className="text-[20px] leading-7 font-semibold text-[var(--text)] md:hidden">
                    Selamat Datang Kembali!
                </h1>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Kelola konten media sosial Anda dalam satu tempat
                </p>
            </div>

            {flash?.status && (
                <div className="mb-4 rounded-[var(--r-md)] border border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-3 py-2 text-[13px] text-[var(--text)]">
                    {flash.status}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                    <Input
                        id="email"
                        type="text"
                        name="email"
                        label="Email atau username"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        autoComplete="username"
                        autoFocus
                        placeholder="nama@domain.com atau username"
                    />
                </div>

                <div>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        label="Kata sandi"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="current-password"
                        error={errors.password}
                    />
                </div>

                <div className="flex items-center justify-between gap-2 text-[13px]">
                    <label className="inline-flex items-center gap-2 text-[var(--text-muted)]">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="h-4 w-4 rounded border-[var(--border)] accent-[var(--accent)]"
                        />
                        <span>Ingat saya</span>
                    </label>
                    <Link
                        href="/lupa-sandi"
                        className="font-medium text-[var(--accent)] hover:underline"
                    >
                        Lupa kata sandi?
                    </Link>
                </div>

                {formError && (
                    <p
                        role="alert"
                        className="rounded-[var(--r-md)] border border-[var(--danger)] bg-[color-mix(in_srgb,var(--danger)_12%,transparent)] px-3 py-2 text-[13px] text-[var(--danger)]"
                    >
                        {formError}
                    </p>
                )}

                <Button
                    type="submit"
                    variant="primary"
                    loading={processing}
                    className="h-10 w-full md:h-9"
                >
                    <PixelIcon name="status-published" size={16} />
                    <span className="hidden md:inline">Masuk Sekarang</span>
                    <span className="md:hidden">Masuk</span>
                </Button>
            </form>
        </AuthLayout>
    );
}
