import { useForm } from '@inertiajs/react';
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
    };
}

export default function Index({ settings }: SystemSettingsProps) {
    const { data, setData, put, processing, errors } = useForm(settings);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put('/admin/settings', { preserveScroll: true });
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

                <div className="pt-2">
                    <Button type="submit" variant="primary" loading={processing}>
                        Simpan pengaturan
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
