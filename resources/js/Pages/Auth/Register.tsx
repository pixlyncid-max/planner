import { Link, useForm } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { PixelIcon } from '@/Components/pixel/PixelIcon';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { buildAdminContactHref } from '@/features/accounts/components/AccountsTab';
import {
    clearVerifiedRedeemCode,
    evaluatePasswordStrength,
    formatRedeemCodeInput,
    useUsernameAvailability,
} from '@/features/auth/hooks/useRegisterForm';
import { AuthLayout } from '@/Layouts/AuthLayout';

interface VerifiedTokenSummary {
    code: string;
    summary: string;
    planName: string;
    billingCycleLabel: string;
    months: number;
}

interface RegisterProps {
    registrationEnabled: boolean;
    verifiedToken: VerifiedTokenSummary | null;
    adminContact: {
        whatsapp: string;
        email: string;
    };
}

export default function Register({
    registrationEnabled,
    verifiedToken,
    adminContact,
}: RegisterProps) {
    const isStepTwo = verifiedToken !== null;
    const contactHref = buildAdminContactHref(adminContact);

    const codeForm = useForm<{ code: string }>({
        code: '',
    });

    const accountForm = useForm({
        name: '',
        brand_name: '',
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        terms_accepted: false,
    });

    const [retrySeconds, setRetrySeconds] = useState<number>(0);

    const retryAfterError = (codeForm.errors as Record<string, string | undefined>).retry_after;
    useEffect(() => {
        if (retryAfterError) {
            const parsed = Number(retryAfterError);
            if (!Number.isNaN(parsed) && parsed > 0) {
                setRetrySeconds(parsed);
            }
        }
    }, [retryAfterError]);

    useEffect(() => {
        if (retrySeconds <= 0) {
            return;
        }
        const timer = window.setInterval(() => {
            setRetrySeconds((prev) => (prev > 1 ? prev - 1 : 0));
        }, 1000);
        return () => window.clearInterval(timer);
    }, [retrySeconds]);

    const usernameStatus = useUsernameAvailability(accountForm.data.username, isStepTwo);
    const passwordStrength = evaluatePasswordStrength(accountForm.data.password);

    const handleCheckCode = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (retrySeconds > 0) {
            return;
        }
        codeForm.post('/daftar/cek-kode', { preserveScroll: true });
    };

    const handleRegister = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        accountForm.post('/daftar', {
            onFinish: () => {
                accountForm.setData({
                    ...accountForm.data,
                    password: '',
                    password_confirmation: '',
                });
            },
        });
    };

    return (
        <AuthLayout
            title="Buat Akun Baru"
            footer={
                <p className="text-[13px] text-[var(--text-muted)]">
                    Sudah punya akun?{' '}
                    <Link href="/login" className="font-medium text-[var(--accent)] hover:underline">
                        Masuk
                    </Link>
                </p>
            }
        >
            {!registrationEnabled ? (
                <div className="space-y-4 py-4 text-center">
                    <h1 className="text-[20px] leading-7 font-semibold text-[var(--text)]">
                        Pendaftaran Ditutup
                    </h1>
                    <p className="text-[14px] text-[var(--text-muted)]">
                        Pendaftaran sedang ditutup. Hubungi admin.
                    </p>
                    {contactHref && (
                        <a
                            href={contactHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center justify-center rounded-[var(--r-md)] bg-[var(--accent)] px-4 text-[13px] font-medium text-[var(--accent-text)]"
                        >
                            Hubungi admin
                        </a>
                    )}
                </div>
            ) : (
                <>
                    <div className="mb-5 text-center">
                        <p className="mb-1 text-[12px] font-medium text-[var(--accent)]">
                            Langkah {isStepTwo ? '2' : '1'} dari 2
                        </p>
                        <h1 className="text-[20px] leading-7 font-semibold text-[var(--text)]">
                            Buat Akun Baru
                        </h1>
                        <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                            {isStepTwo
                                ? 'Lengkapi data akun pemilik workspace Anda'
                                : 'Masukkan kode redeem dari admin'}
                        </p>
                    </div>

                    {!isStepTwo ? (
                        <form onSubmit={handleCheckCode} className="space-y-4" noValidate>
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="redeem-code"
                                    className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--text)]"
                                >
                                    <PixelIcon name="icon-ticket" size={16} />
                                    <span>Kode redeem</span>
                                </label>
                                <input
                                    id="redeem-code"
                                    type="text"
                                    value={codeForm.data.code}
                                    onChange={(e) =>
                                        codeForm.setData('code', formatRedeemCodeInput(e.target.value))
                                    }
                                    disabled={retrySeconds > 0}
                                    placeholder="CP-XXXX-XXXX-XXXX"
                                    autoFocus
                                    className="h-10 w-full rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-[15px] tracking-[0.12em] text-[var(--text)] uppercase placeholder:text-[var(--text-faint)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-50"
                                />
                            </div>

                            {retrySeconds > 0 ? (
                                <p role="alert" className="text-[13px] text-[var(--danger)]">
                                    Terlalu banyak percobaan. Coba lagi dalam{' '}
                                    <span className="tabular-nums font-medium">
                                        {Math.ceil(retrySeconds / 60)} menit ({retrySeconds} dtk)
                                    </span>
                                    .
                                </p>
                            ) : (
                                codeForm.errors.code && (
                                    <p role="alert" className="text-[13px] text-[var(--danger)]">
                                        {codeForm.errors.code}
                                    </p>
                                )
                            )}

                            <Button
                                type="submit"
                                variant="primary"
                                loading={codeForm.processing}
                                disabled={retrySeconds > 0}
                                className="h-10 w-full md:h-9"
                            >
                                Cek kode
                            </Button>

                            {contactHref && (
                                <p className="text-center text-[12px] text-[var(--text-muted)]">
                                    Belum punya kode?{' '}
                                    <a
                                        href={contactHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-medium text-[var(--accent)] hover:underline"
                                    >
                                        Hubungi admin
                                    </a>
                                </p>
                            )}
                        </form>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-2 rounded-[var(--r-md)] border border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] px-3 py-2 text-[12px]">
                                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                                    <span>{verifiedToken.summary}</span>
                                </span>
                                <button
                                    type="button"
                                    onClick={clearVerifiedRedeemCode}
                                    className="shrink-0 font-medium text-[var(--accent)] hover:underline"
                                >
                                    Ganti kode
                                </button>
                            </div>

                            {(accountForm.errors as Record<string, string | undefined>).code && (
                                <p role="alert" className="text-[13px] text-[var(--danger)]">
                                    {(accountForm.errors as Record<string, string | undefined>).code}
                                </p>
                            )}

                            <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
                                <Input
                                    id="name"
                                    label="Nama lengkap"
                                    value={accountForm.data.name}
                                    onChange={(e) => accountForm.setData('name', e.target.value)}
                                    error={accountForm.errors.name}
                                />

                                <Input
                                    id="brand_name"
                                    label="Nama usaha atau brand (opsional)"
                                    value={accountForm.data.brand_name}
                                    onChange={(e) => accountForm.setData('brand_name', e.target.value)}
                                    placeholder="Default: nama lengkap Anda"
                                    error={accountForm.errors.brand_name}
                                />

                                <div>
                                    <Input
                                        id="username"
                                        label="Username"
                                        value={accountForm.data.username}
                                        onChange={(e) =>
                                            accountForm.setData(
                                                'username',
                                                e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''),
                                            )
                                        }
                                        placeholder="misal: budi.santoso"
                                        error={accountForm.errors.username}
                                    />
                                    {!accountForm.errors.username && usernameStatus.message && (
                                        <p
                                            className={`mt-1 text-[12px] ${
                                                usernameStatus.available
                                                    ? 'text-[var(--accent)]'
                                                    : 'text-[var(--danger)]'
                                            }`}
                                        >
                                            {usernameStatus.checking ? 'Memeriksa...' : usernameStatus.message}
                                        </p>
                                    )}
                                </div>

                                <Input
                                    id="email"
                                    type="email"
                                    label="Email"
                                    value={accountForm.data.email}
                                    onChange={(e) => accountForm.setData('email', e.target.value)}
                                    placeholder="nama@domain.com"
                                    error={accountForm.errors.email}
                                />

                                <div>
                                    <Input
                                        id="password"
                                        type="password"
                                        label="Kata sandi"
                                        value={accountForm.data.password}
                                        onChange={(e) => accountForm.setData('password', e.target.value)}
                                        error={accountForm.errors.password}
                                    />
                                    {passwordStrength.label && (
                                        <div className="mt-1.5 flex items-center gap-2">
                                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
                                                <div
                                                    className="h-full transition-all duration-150"
                                                    style={{
                                                        width: `${passwordStrength.score}%`,
                                                        backgroundColor: passwordStrength.color,
                                                    }}
                                                />
                                            </div>
                                            <span className="text-[11px] text-[var(--text-muted)]">
                                                {passwordStrength.label}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    label="Konfirmasi kata sandi"
                                    value={accountForm.data.password_confirmation}
                                    onChange={(e) =>
                                        accountForm.setData('password_confirmation', e.target.value)
                                    }
                                    error={accountForm.errors.password_confirmation}
                                />

                                <div>
                                    <label className="inline-flex items-start gap-2 text-[12px] text-[var(--text-muted)]">
                                        <input
                                            type="checkbox"
                                            checked={accountForm.data.terms_accepted}
                                            onChange={(e) =>
                                                accountForm.setData('terms_accepted', e.target.checked)
                                            }
                                            className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-[var(--accent)]"
                                        />
                                        <span>
                                            Saya setuju dengan Syarat Layanan dan Kebijakan Privasi.
                                        </span>
                                    </label>
                                    {accountForm.errors.terms_accepted && (
                                        <p className="mt-1 text-[12px] text-[var(--danger)]">
                                            {accountForm.errors.terms_accepted}
                                        </p>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={accountForm.processing}
                                    className="h-10 w-full md:h-9"
                                >
                                    Buat Akun
                                </Button>
                            </form>
                        </div>
                    )}
                </>
            )}
        </AuthLayout>
    );
}
