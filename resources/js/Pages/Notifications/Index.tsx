import { Head, router } from '@inertiajs/react';
import { EmptyState } from '@/Components/ui/EmptyState';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';

export default function Index() {
    return (
        <>
            <Head title="Pemberitahuan" />
            <CustomerAppLayout title="Pemberitahuan" showAccountFilter={false}>
                <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    <EmptyState
                        message="Belum ada pemberitahuan. Pengumuman admin dan pengingat masa aktif akan muncul di sini."
                        actionLabel="Kembali ke Dashboard"
                        onAction={() => router.get('/dashboard')}
                    />
                </div>
            </CustomerAppLayout>
        </>
    );
}
