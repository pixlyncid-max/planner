import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { Input } from '@/Components/ui/Input';
import { useTheme } from '@/hooks/useTheme';

interface LoginFormData {
    email: string;
    password: string;
    remember: boolean;
}

export default function Login() {
    useTheme();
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

    return (
        <>
            <Head title="Masuk" />
            <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
                <div className="w-full max-w-[360px] rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-6">
                    <h1 className="mb-6 text-[20px] leading-7 font-semibold text-[var(--text)]">
                        Content Planner
                    </h1>

                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            label="Email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            autoComplete="email"
                            autoFocus
                            placeholder="nama@domain.com"
                            error={errors.email}
                        />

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

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-2 flex h-8 w-full items-center justify-center rounded-[var(--r-sm)] bg-[var(--accent)] px-3 text-[13px] font-medium text-[var(--accent-text)] transition-opacity duration-[var(--dur-fast)] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    <p className="mt-4 text-center text-[12px] leading-4 text-[var(--text-muted)]">
                        Belum punya akun? Hubungi admin.
                    </p>
                </div>

                <div className="fixed bottom-4 left-1/2 -translate-x-1/2">
                    <ThemeSwitch />
                </div>
            </main>
        </>
    );
}
