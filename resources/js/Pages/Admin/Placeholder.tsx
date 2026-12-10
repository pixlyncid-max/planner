import { EmptyState } from '@/Components/ui/EmptyState';
import type { AdminTabKey } from '@/features/admin/types/admin';
import { AdminLayout } from '@/Layouts/AdminLayout';

interface PlaceholderProps {
    activeTab: AdminTabKey;
    title: string;
    description: string;
}

export default function Placeholder({
    activeTab,
    title,
    description,
}: PlaceholderProps) {
    return (
        <AdminLayout title={title} activeTab={activeTab}>
            <div className="mb-6">
                <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                    {title}
                </h1>
            </div>
            <EmptyState message={description} />
        </AdminLayout>
    );
}
