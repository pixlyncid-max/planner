import { Head, router } from '@inertiajs/react';
import { EmptyState } from '@/Components/ui/EmptyState';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';

interface DashboardPlaceholderProps {
    activeAccountId?: number | null;
}

export default function Index({ activeAccountId = null }: DashboardPlaceholderProps) {
    return (
        <>
            <Head title="Dashboard" />
            <CustomerAppLayout title="Dashboard" activeAccountId={activeAccountId}>
                <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    <EmptyState
                        message="Belum ada data performa. Mulai rencanakan konten atau isi report pertama untuk melihat ringkasan."
                        actionLabel="Buka Content Planner"
                        onAction={() => router.get('/konten')}
                    />
                </div>
            </CustomerAppLayout>
        </>
    );
}
