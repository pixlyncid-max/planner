import { useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import type { PageProps } from '@/types';

interface ProfileTabProps {
    isReadOnly: boolean;
}

export function ProfileTab({ isReadOnly }: ProfileTabProps) {
    const { auth } = usePage<PageProps>().props;

    const profileForm = useForm({
        name: auth.user?.name ?? '',
        username: (auth.user as { username?: string } | null)?.username ?? '',
        email: auth.user?.email ?? '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        profileForm.put('/pengaturan/profil', {
            preserveScroll: true,
        });
    };

    const submitPassword = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        passwordForm.put('/pengaturan/sandi', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <div className="space-y-6">
            <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-5">
                <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                    Informasi profil
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Kelola nama, username, dan alamat email akun Anda.
                </p>

                <form onSubmit={submitProfile} className="mt-4 max-w-md space-y-4">
                    <Input
                        label="Nama lengkap"
                        value={profileForm.data.name}
                        onChange={(e) => profileForm.setData('name', e.target.value)}
                        error={profileForm.errors.name}
                        disabled={isReadOnly}
                    />
                    <Input
                        label="Username"
                        value={profileForm.data.username}
                        onChange={(e) =>
                            profileForm.setData(
                                'username',
                                e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''),
                            )
                        }
                        error={profileForm.errors.username}
                        disabled={isReadOnly}
                    />
                    <Input
                        type="email"
                        label="Email"
                        value={profileForm.data.email}
                        onChange={(e) => profileForm.setData('email', e.target.value)}
                        error={profileForm.errors.email}
                        disabled={isReadOnly}
                    />

                    <Button
                        type="submit"
                        variant="primary"
                        loading={profileForm.processing}
                        disabled={isReadOnly}
                    >
                        Simpan profil
                    </Button>
                </form>
            </section>

            <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-5">
                <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                    Ganti kata sandi
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Masukkan sandi lama untuk mengonfirmasi perubahan.
                </p>

                <form onSubmit={submitPassword} className="mt-4 max-w-md space-y-4">
                    <Input
                        type="password"
                        label="Sandi lama"
                        value={passwordForm.data.current_password}
                        onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                        error={passwordForm.errors.current_password}
                        disabled={isReadOnly}
                    />

                    <Input
                        type="password"
                        label="Sandi baru"
                        value={passwordForm.data.password}
                        onChange={(e) => passwordForm.setData('password', e.target.value)}
                        error={passwordForm.errors.password}
                        disabled={isReadOnly}
                    />

                    <Input
                        type="password"
                        label="Konfirmasi sandi baru"
                        value={passwordForm.data.password_confirmation}
                        onChange={(e) =>
                            passwordForm.setData('password_confirmation', e.target.value)
                        }
                        error={passwordForm.errors.password_confirmation}
                        disabled={isReadOnly}
                    />

                    <Button
                        type="submit"
                        variant="primary"
                        loading={passwordForm.processing}
                        disabled={isReadOnly}
                    >
                        Simpan sandi baru
                    </Button>
                </form>
            </section>
        </div>
    );
}
