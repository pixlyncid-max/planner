import { Head, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/Components/ui/Button';
import { Toast } from '@/Components/ui/Toast';
import type { ToastAction, ToastVariant } from '@/Components/ui/Toast';
import { CalendarBoard } from '@/features/calendar/components/CalendarBoard';
import { CalendarSummary } from '@/features/calendar/components/CalendarSummary';
import type { CalendarMonthSummary } from '@/features/calendar/components/CalendarSummary';
import { ContentFormSlideOver } from '@/features/contents/components/ContentFormSlideOver';
import type { TaskItem } from '@/features/tasks/types/task';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import type { PageProps } from '@/types';
import type {
    ContentItem,
    ContentStatusValue,
    PillarItem,
} from '@/types/domain';

interface CalendarIndexProps {
    activeMonth: string;
    activeAccountId: number | null;
    activeStatuses: ContentStatusValue[];
    contents: ContentItem[];
    unscheduledContents: ContentItem[];
    tasks?: TaskItem[];
    monthSummary: CalendarMonthSummary;
    pillars: PillarItem[];
    canAddContent: boolean;
    contentLimitMessage: string;
}

export default function Index({
    activeMonth,
    activeAccountId,
    activeStatuses,
    contents,
    unscheduledContents,
    tasks = [],
    monthSummary,
    pillars,
    canAddContent,
    contentLimitMessage,
}: CalendarIndexProps) {
    const { accounts, flash, subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);

    const [slideOpen, setSlideOpen] = useState(false);
    const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);
    const [defaultDate, setDefaultDate] = useState('');
    const [toast, setToast] = useState<{
        message: string;
        variant: ToastVariant;
        action?: ToastAction;
    } | null>(null);

    useEffect(() => {
        if (flash?.success) {
            const deletedId = flash.deletedContentId;
            setToast({
                message: flash.success,
                variant: 'default',
                action: deletedId
                    ? {
                          label: 'Urungkan',
                          onClick: () =>
                              router.post(
                                  `/contents/${deletedId}/restore`,
                                  {},
                                  { preserveScroll: true },
                              ),
                      }
                    : undefined,
            });
        } else if (flash?.error) {
            setToast({ message: flash.error, variant: 'error' });
        }
    }, [flash?.success, flash?.error, flash?.deletedContentId]);

    const navigateWithQuery = (updates: Record<string, string | null>) => {
        const url = new URL(window.location.href);
        Object.entries(updates).forEach(([key, val]) => {
            if (val === null || val === '') {
                url.searchParams.delete(key);
            } else {
                url.searchParams.set(key, val);
            }
        });

        router.get(
            `${url.pathname}${url.search}`,
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleToggleStatus = (status: ContentStatusValue) => {
        const next = activeStatuses.includes(status)
            ? activeStatuses.filter((s) => s !== status)
            : [...activeStatuses, status];
        navigateWithQuery({ status: next.length > 0 ? next.join(',') : null });
    };

    const openCreateAtDate = (isoDate = '') => {
        if (!canAddContent) {
            setToast({
                message: contentLimitMessage || 'Batas konten paket tercapai.',
                variant: 'error',
            });
            return;
        }
        setSelectedContent(null);
        setDefaultDate(isoDate);
        setSlideOpen(true);
    };

    const openEdit = (content: ContentItem) => {
        setSelectedContent(content);
        setDefaultDate('');
        setSlideOpen(true);
    };

    return (
        <>
            <Head title="Calendar" />
            <CustomerAppLayout
                title="Calendar"
                activeAccountId={activeAccountId}
                headerActions={
                    !isReadOnly ? (
                        <Button variant="primary" onClick={() => openCreateAtDate('')}>
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Konten baru</span>
                        </Button>
                    ) : undefined
                }
            >
                <div className="space-y-4">
                    <CalendarSummary summary={monthSummary} />

                    <CalendarBoard
                        activeMonth={activeMonth}
                        activeStatuses={activeStatuses}
                        contents={contents}
                        unscheduledContents={unscheduledContents}
                        tasks={tasks}
                        isReadOnly={isReadOnly}
                        onChangeMonth={(month) => navigateWithQuery({ bulan: month })}
                        onToggleStatus={handleToggleStatus}
                        onAddAtDate={(isoDate) => openCreateAtDate(isoDate)}
                        onSelectContent={openEdit}
                        onRescheduleError={(message) =>
                            setToast({ message, variant: 'error' })
                        }
                    />
                </div>

                <ContentFormSlideOver
                    isOpen={slideOpen}
                    content={selectedContent}
                    defaultAccountId={activeAccountId}
                    defaultPublishDate={defaultDate}
                    accounts={accounts}
                    pillars={pillars}
                    isReadOnly={isReadOnly}
                    onClose={() => setSlideOpen(false)}
                    onToast={(message, variant = 'default') =>
                        setToast({ message, variant })
                    }
                />

                {toast && (
                    <Toast
                        message={toast.message}
                        variant={toast.variant}
                        action={toast.action}
                        onDismiss={() => setToast(null)}
                    />
                )}
            </CustomerAppLayout>
        </>
    );
}
