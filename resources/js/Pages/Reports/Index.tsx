import { Head, router } from '@inertiajs/react';
import { EmptyState } from '@/Components/ui/EmptyState';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';

interface ReportsPlaceholderProps {
    activeAccountId?: number | null;
}

export default function Index({ activeAccountId = null }: ReportsPlaceholderProps) {
    return (
        <>
            <Head title="Report" />
            <CustomerAppLayout title="Report" activeAccountId={activeAccountId}>
                <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    <EmptyState
                        message="Belum ada data performa. Isi report pertama setelah konten terbit untuk memantau jangkauan dan engagement."
                        actionLabel="Kembali ke Dashboard"
                        onAction={() => router.get('/dashboard')}
                    />
                </div>
            </CustomerAppLayout>
        </>
    );
}
