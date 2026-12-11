import { router, useForm } from '@inertiajs/react';
import { Smartphone, Trash2, Upload } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { AdminLayout } from '@/Layouts/AdminLayout';

interface SystemSettingsProps {
    settings: {
        expiry_notice_days: string;
        grace_days: number;
        expiring_soon_days: number;
        contact_whatsapp: string;
        contact_email: string;
        deletion_purge_days: number;
        registration_enabled: boolean;
        token_max_attempts: number;
        token_attempt_window_minutes: number;
    };
    androidApk: {
        available: boolean;
        filename: string | null;
    };
}

export default function Index({ settings, androidApk }: SystemSettingsProps) {
    const { data, setData, put, processing, errors } = useForm(settings);
    const apkForm = useForm<{ apk: File | null }>({
        apk: null,
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put('/admin/settings', { preserveScroll: true });
    };

    const handleApkUpload = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!apkForm.data.apk) {
            return;
        }
        apkForm.post('/admin/settings/android-apk', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => apkForm.reset('apk'),
        });
    };

    const handleApkDelete = () => {
        router.delete('/admin/settings/android-apk', {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Pengaturan sistem" activeTab="settings">
            <div className="mb-6">
                <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                    Pengaturan sistem
                </h1>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Konfigurasi pengingat masa aktif, masa tenggang, kontak admin, dan retensi data.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="max-w-2xl space-y-5 rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-6"
                noValidate
            >
                <div>
                    <Input
                        id="setting-expiry-notice-days"
                        label="Hari pemberitahuan sebelum habis"
                        value={data.expiry_notice_days}
                        onChange={(e) => setData('expiry_notice_days', e.target.value)}
                        placeholder="7,3,1,0"
                        error={errors.expiry_notice_days}
                    />
                    <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                        Dipisahkan koma. Menentukan kapan Owner menerima pemberitahuan &ldquo;paket
                        akan habis&rdquo; serta kapan banner pengingat mulai tampil.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <Input
                            id="setting-grace-days"
                            type="number"
                            min={0}
                            max={30}
                            label="Lama masa tenggang (hari)"
                            value={String(data.grace_days)}
                            onChange={(e) =>
                                setData('grace_days', Math.max(0, Number(e.target.value) || 0))
                            }
                            error={errors.grace_days}
                        />
                        <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                            Pelanggan masih bisa mengedit data selama masa tenggang sebelum masuk
                            mode baca saja.
                        </p>
                    </div>

                    <div>
                        <Input
                            id="setting-expiring-soon-days"
                            type="number"
                            min={1}
                            max={90}
                            label="Ambang akan habis di Ringkasan (hari)"
                            value={String(data.expiring_soon_days)}
                            onChange={(e) =>
                                setData(
                                    'expiring_soon_days',
                                    Math.max(1, Number(e.target.value) || 1),
                                )
                            }
                            error={errors.expiring_soon_days}
                        />
                        <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                            Rentang hari ke depan untuk daftar &ldquo;Akan habis&rdquo; di Ringkasan
                            bisnis admin.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <Input
                            id="setting-contact-whatsapp"
                            label="Nomor WhatsApp admin"
                            value={data.contact_whatsapp}
                            onChange={(e) => setData('contact_whatsapp', e.target.value)}
                            placeholder="6281234567890"
                            error={errors.contact_whatsapp}
                        />
                        <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                            Dipakai untuk tombol &ldquo;Hubungi admin&rdquo; saat upgrade paket atau
                            perpanjangan.
                        </p>
                    </div>

                    <div>
                        <Input
                            id="setting-contact-email"
                            type="email"
                            label="Email kontak admin"
                            value={data.contact_email}
                            onChange={(e) => setData('contact_email', e.target.value)}
                            placeholder="admin@domain.com"
                            error={errors.contact_email}
                        />
                        <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                            Ditampilkan sebagai alternatif kontak bila WhatsApp tidak diisi.
                        </p>
                    </div>
                </div>

                <div>
                    <Input
                        id="setting-deletion-purge-days"
                        type="number"
                        min={1}
                        max={365}
                        label="Masa simpan sebelum hapus permanen (hari)"
                        value={String(data.deletion_purge_days)}
                        onChange={(e) =>
                            setData(
                                'deletion_purge_days',
                                Math.max(1, Number(e.target.value) || 1),
                            )
                        }
                        error={errors.deletion_purge_days}
                    />
                    <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                        Pelanggan yang dihapus lunak akan dibersihkan permanen oleh perintah
                        terjadwal setelah melewati jumlah hari ini.
                    </p>
                </div>

                <div className="border-t border-[var(--border)] pt-5 space-y-4">
                    <label className="flex items-start gap-3">
                        <input
                            type="checkbox"
                            checked={data.registration_enabled}
                            onChange={(e) => setData('registration_enabled', e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-[var(--accent)]"
                        />
                        <span>
                            <span className="block text-[14px] font-medium text-[var(--text)]">
                                Buka pendaftaran token pelanggan baru
                            </span>
                            <span className="block text-[12px] text-[var(--text-muted)]">
                                Jika dimatikan, halaman daftar menampilkan pesan tutup dan penebusan
                                token ditolak oleh server.
                            </span>
                        </span>
                    </label>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <Input
                                id="setting-token-max-attempts"
                                type="number"
                                min={1}
                                max={50}
                                label="Batas percobaan kode redeem"
                                value={String(data.token_max_attempts)}
                                onChange={(e) =>
                                    setData(
                                        'token_max_attempts',
                                        Math.max(1, Number(e.target.value) || 1),
                                    )
                                }
                                error={errors.token_max_attempts}
                            />
                            <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                                Jumlah percobaan salah maksimal per IP sebelum dibatasi sementara.
                            </p>
                        </div>

                        <div>
                            <Input
                                id="setting-token-window-minutes"
                                type="number"
                                min={1}
                                max={120}
                                label="Jendela batas percobaan (menit)"
                                value={String(data.token_attempt_window_minutes)}
                                onChange={(e) =>
                                    setData(
                                        'token_attempt_window_minutes',
                                        Math.max(1, Number(e.target.value) || 1),
                                    )
                                }
                                error={errors.token_attempt_window_minutes}
                            />
                            <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                                Durasi hitung mundur sebelum IP dapat mencoba kode redeem kembali.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="pt-2">
                    <Button type="submit" variant="primary" loading={processing}>
                        Simpan pengaturan
                    </Button>
                </div>
            </form>

            <section className="mt-6 max-w-2xl rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-6">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[var(--text)]">
                            <Smartphone className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.6} />
                            <span>Aplikasi Android (.apk)</span>
                        </h2>
                        <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                            Unggah file installer Android (.apk) agar pelanggan dapat langsung
                            mengunduh dan memasangnya dari menu profil.
                        </p>
                    </div>
                </div>

                <div className="mt-4 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[13px]">
                    {androidApk.available ? (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-medium text-[var(--text)]">
                                File aktif: {androidApk.filename}
                            </span>
                            <Button
                                type="button"
                                variant="danger"
                                onClick={handleApkDelete}
                            >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                                <span>Hapus file</span>
                            </Button>
                        </div>
                    ) : (
                        <span className="text-[var(--text-muted)]">
                            Belum ada file APK yang diunggah.
                        </span>
                    )}
                </div>

                <form onSubmit={handleApkUpload} className="mt-4 space-y-3">
                    <div>
                        <input
                            id="android-apk-input"
                            type="file"
                            accept=".apk,application/vnd.android.package-archive"
                            onChange={(e) =>
                                apkForm.setData('apk', e.target.files?.[0] ?? null)
                            }
                            className="block w-full text-[13px] text-[var(--text-muted)] file:mr-3 file:rounded-[var(--r-sm)] file:border file:border-[var(--border)] file:bg-[var(--surface-hover)] file:px-3 file:py-1.5 file:text-[13px] file:font-medium file:text-[var(--text)]"
                        />
                        {apkForm.errors.apk && (
                            <p className="mt-1 text-[12px] text-[var(--danger)]" role="alert">
                                {apkForm.errors.apk}
                            </p>
                        )}
                    </div>
                    <Button
                        type="submit"
                        variant="primary"
                        loading={apkForm.processing}
                        disabled={!apkForm.data.apk}
                    >
                        <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>{androidApk.available ? 'Ganti file APK' : 'Unggah file APK'}</span>
                    </Button>
                </form>
            </section>
        </AdminLayout>
    );
}
