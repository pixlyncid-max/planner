import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';

export default function ForcePasswordChange() {
    const form = useForm({
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/ganti-sandi');
    };

    return (
        <>
            <Head title="Ganti kata sandi" />
            <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
                <div className="w-full max-w-[380px] rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-6">
                    <h1 className="text-[20px] leading-7 font-semibold text-[var(--text)]">
                        Buat sandi baru
                    </h1>
                    <p className="mt-1.5 text-[13px] leading-5 text-[var(--text-muted)]">
                        Untuk keamanan akun, silakan ganti kata sandi sebelum melanjutkan ke aplikasi.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        <Input
                            type="password"
                            label="Sandi baru"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            error={form.errors.password}
                            autoFocus
                        />

                        <Input
                            type="password"
                            label="Konfirmasi sandi baru"
                            value={form.data.password_confirmation}
                            onChange={(e) => form.setData('password_confirmation', e.target.value)}
                            error={form.errors.password_confirmation}
                        />

                        <Button
                            type="submit"
                            variant="primary"
                            loading={form.processing}
                            className="w-full"
                        >
                            Simpan sandi baru
                        </Button>
                    </form>
                </div>
            </main>
        </>
    );
}
