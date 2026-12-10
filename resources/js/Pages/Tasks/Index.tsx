import { Head, router } from '@inertiajs/react';
import { EmptyState } from '@/Components/ui/EmptyState';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';

interface TasksPlaceholderProps {
    activeAccountId?: number | null;
}

export default function Index({ activeAccountId = null }: TasksPlaceholderProps) {
    return (
        <>
            <Head title="Checklist To Do" />
            <CustomerAppLayout title="Checklist To Do" activeAccountId={activeAccountId}>
                <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    <EmptyState
                        message="Belum ada tugas. Daftar pekerjaan project akan muncul di sini."
                        actionLabel="Kembali ke Dashboard"
                        onAction={() => router.get('/dashboard')}
                    />
                </div>
            </CustomerAppLayout>
        </>
    );
}
