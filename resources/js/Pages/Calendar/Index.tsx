import { Head, router } from '@inertiajs/react';
import { EmptyState } from '@/Components/ui/EmptyState';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';

interface CalendarPlaceholderProps {
    activeAccountId?: number | null;
}

export default function Index({ activeAccountId = null }: CalendarPlaceholderProps) {
    return (
        <>
            <Head title="Calendar" />
            <CustomerAppLayout title="Calendar" activeAccountId={activeAccountId}>
                <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    <EmptyState
                        message="Belum ada konten bulan ini. Gunakan Content Planner untuk menjadwalkan konten."
                        actionLabel="Buka Content Planner"
                        onAction={() => router.get('/konten?tampilan=kalender')}
                    />
                </div>
            </CustomerAppLayout>
        </>
    );
}
