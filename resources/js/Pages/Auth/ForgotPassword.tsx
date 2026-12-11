import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { buildAdminContactHref } from '@/features/accounts/components/AccountsTab';
import { AuthLayout } from '@/Layouts/AuthLayout';
import type { PageProps } from '@/types';

interface ForgotPasswordProps {
    smtpConfigured: boolean;
    adminContact: {
        whatsapp: string;
        email: string;
    };
}

export default function ForgotPassword({
    smtpConfigured,
    adminContact,
}: ForgotPasswordProps) {
    const { flash } = usePage<PageProps>().props;
    const { data, setData, post, processing, errors } = useForm({
        identifier: '',
    });

    const contactHref = buildAdminContactHref(adminContact);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/lupa-sandi');
    };

    return (
        <AuthLayout
            title="Lupa kata sandi"
            showMascot={false}
            footer={
                <Link
                    href="/login"
                    className="text-[13px] font-medium text-[var(--accent)] hover:underline"
                >
                    Kembali ke halaman Masuk
                </Link>
            }
        >
            <div className="mb-5 text-center">
                <h1 className="text-[20px] leading-7 font-semibold text-[var(--text)]">
                    Lupa Kata Sandi
                </h1>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Masukkan email atau username untuk menerima tautan reset.
                </p>
            </div>

            {!smtpConfigured ? (
                <div className="space-y-4 text-center">
                    <p className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4 text-[13px] text-[var(--text-muted)]">
                        Pengiriman email otomatis belum aktif di server ini. Hubungi admin untuk mereset kata sandi Anda.
                    </p>
                    {contactHref && (
                        <a
                            href={contactHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 w-full items-center justify-center rounded-[var(--r-md)] bg-[var(--accent)] px-4 text-[13px] font-medium text-[var(--accent-text)]"
                        >
                            Hubungi admin
                        </a>
                    )}
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    {flash?.status && (
                        <p
                            role="status"
                            className="rounded-[var(--r-md)] border border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-3 py-2 text-[13px] text-[var(--text)]"
                        >
                            {flash.status}
                        </p>
                    )}

                    <Input
                        id="identifier"
                        type="text"
                        label="Email atau username"
                        value={data.identifier}
                        onChange={(e) => setData('identifier', e.target.value)}
                        placeholder="nama@domain.com atau username"
                        autoFocus
                        error={errors.identifier}
                    />

                    <Button type="submit" variant="primary" loading={processing} className="h-10 w-full md:h-9">
                        Kirim tautan reset
                    </Button>
                </form>
            )}
        </AuthLayout>
    );
}
