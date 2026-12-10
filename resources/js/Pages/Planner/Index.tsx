import { Head, router, usePage } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AccountModal } from '@/Components/domain/AccountModal';
import { BoardView } from '@/Components/domain/BoardView';
import { CalendarView } from '@/Components/domain/CalendarView';
import { ContentSlideOver } from '@/Components/domain/ContentSlideOver';
import { PillarChip } from '@/Components/domain/PillarChip';
import { StatusChip } from '@/Components/domain/StatusChip';
import { TableView } from '@/Components/domain/TableView';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Toast } from '@/Components/ui/Toast';
import type { ToastVariant } from '@/Components/ui/Toast';
import { AppLayout } from '@/Layouts/AppLayout';
import { usePlannerQuery } from '@/hooks/usePlannerQuery';
import type { PlannerFilters } from '@/hooks/usePlannerQuery';
import type { PageProps } from '@/types';
import type {
    ContentItem,
    ContentStatusValue,
    PillarItem,
    SidebarAccount,
    StatusSummary,
} from '@/types/domain';

interface ActivePillarFilter {
    id: number | 'none';
    name: string;
    color: string;
}

interface PlannerIndexProps {
    activeAccountId: number | null;
    activeStatus: ContentStatusValue | null;
    activePillar: ActivePillarFilter | null;
    activeMonth: string;
    activeMonthFilter: string | null;
    contents: ContentItem[];
    unscheduledContents: ContentItem[];
    statusSummaries: StatusSummary[];
    pillars: PillarItem[];
    filters: PlannerFilters;
}

export default function Index({
    activeAccountId,
    activeStatus,
    activePillar,
    activeMonth,
    activeMonthFilter,
    contents,
    unscheduledContents,
    statusSummaries,
    pillars,
    filters,
}: PlannerIndexProps) {
    const { accounts, totalContentCount, flash } = usePage<PageProps>().props;
    const {
        searchQuery,
        setSearchQuery,
        selectAccount,
        selectStatus,
        clearPillar,
        clearMonthFilter,
        changeView,
        changeMonth,
        toggleSort,
    } = usePlannerQuery(
        activeAccountId,
        activeStatus,
        activePillar?.id ?? null,
        activeMonth,
        activeMonthFilter,
        filters,
    );

    const [accountModalOpen, setAccountModalOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState<SidebarAccount | null>(null);
    const [slideOverOpen, setSlideOverOpen] = useState(false);
    const [editingContentId, setEditingContentId] = useState<number | null>(null);
    const [defaultStatus, setDefaultStatus] = useState<ContentStatusValue>('idea');
    const [defaultPublishAt, setDefaultPublishAt] = useState('');

    const editingContent =
        editingContentId !== null
            ? (contents.find((c) => c.id === editingContentId) ??
                unscheduledContents.find((c) => c.id === editingContentId) ??
                null)
            : null;
    const [toast, setToast] = useState<{
        message: string;
        variant: ToastVariant;
    } | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ message: flash.success, variant: 'default' });
        } else if (flash?.error) {
            setToast({ message: flash.error, variant: 'error' });
        }
    }, [flash?.success, flash?.error]);

    const selectedAccount = accounts.find((a) => a.id === activeAccountId) ?? null;
    const pageTitle = selectedAccount ? selectedAccount.name : 'Semua konten';

    const handleOpenNewAccount = () => {
        setEditingAccount(null);
        setAccountModalOpen(true);
    };

    const handleOpenEditAccount = (account: SidebarAccount) => {
        setEditingAccount(account);
        setAccountModalOpen(true);
    };

    const handleArchiveAccount = (account: SidebarAccount) => {
        router.post(
            `/accounts/${account.id}/archive`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (activeAccountId === account.id) {
                        selectAccount(null);
                    }
                },
            },
        );
    };

    const handleOpenNewContent = (
        status: ContentStatusValue = 'idea',
        publishAt = '',
    ) => {
        setEditingContentId(null);
        setDefaultStatus(status);
        setDefaultPublishAt(publishAt);
        setSlideOverOpen(true);
    };

    const handleSelectContent = (content: ContentItem) => {
        setEditingContentId(content.id);
        setSlideOverOpen(true);
    };

    const emptyMessage =
        filters.q !== ''
            ? `Tidak ada konten yang cocok dengan '${filters.q}'. Coba kata lain atau hapus filter.`
            : 'Belum ada konten di akun ini. Klik Konten baru untuk mulai.';

    return (
        <>
            <Head title={pageTitle} />
            <AppLayout
                title={pageTitle}
                accounts={accounts}
                totalContentCount={totalContentCount}
                statusSummaries={statusSummaries}
                activeAccountId={activeAccountId}
                activeStatus={activeStatus}
                activeView={filters.view}
                searchQuery={searchQuery}
                onSelectAccount={selectAccount}
                onSelectStatus={selectStatus}
                onChangeView={changeView}
                onSearchChange={setSearchQuery}
                onNewContent={() => handleOpenNewContent('idea')}
                onNewAccount={handleOpenNewAccount}
                onEditAccount={handleOpenEditAccount}
                onArchiveAccount={handleArchiveAccount}
            >
                {(activeStatus || activePillar || activeMonthFilter) && (
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                        {activeStatus && (
                            <div className="flex items-center gap-1.5">
                                <span className="text-[12px] text-[var(--text-muted)]">
                                    Status:
                                </span>
                                <StatusChip status={activeStatus} />
                                <button
                                    type="button"
                                    onClick={() => selectStatus(null)}
                                    aria-label="Hapus filter status"
                                    className="inline-flex h-5 w-5 items-center justify-center rounded-[var(--r-xs)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                                >
                                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                            </div>
                        )}
                        {activePillar && (
                            <div className="flex items-center gap-1.5">
                                <span className="text-[12px] text-[var(--text-muted)]">
                                    Pilar:
                                </span>
                                <PillarChip
                                    name={activePillar.name}
                                    color={activePillar.color}
                                />
                                <button
                                    type="button"
                                    onClick={clearPillar}
                                    aria-label="Hapus filter pilar"
                                    className="inline-flex h-5 w-5 items-center justify-center rounded-[var(--r-xs)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                                >
                                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                            </div>
                        )}
                        {activeMonthFilter && (
                            <div className="flex items-center gap-1.5">
                                <span className="text-[12px] text-[var(--text-muted)]">
                                    Bulan:
                                </span>
                                <Chip color="var(--text-muted)">{activeMonthFilter}</Chip>
                                <button
                                    type="button"
                                    onClick={clearMonthFilter}
                                    aria-label="Hapus filter bulan"
                                    className="inline-flex h-5 w-5 items-center justify-center rounded-[var(--r-xs)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                                >
                                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {filters.view === 'board' ? (
                    contents.length === 0 && filters.q !== '' ? (
                        <EmptyState
                            message={emptyMessage}
                            actionLabel="Hapus pencarian"
                            onAction={() => setSearchQuery('')}
                        />
                    ) : (
                        <BoardView
                            contents={contents}
                            onSelectContent={handleSelectContent}
                            onAddWithStatus={(status) => handleOpenNewContent(status)}
                            onMoveError={(message) =>
                                setToast({ message, variant: 'error' })
                            }
                        />
                    )
                ) : filters.view === 'calendar' ? (
                    <CalendarView
                        activeMonth={activeMonth}
                        contents={contents}
                        unscheduledContents={unscheduledContents}
                        onChangeMonth={changeMonth}
                        onAddAtDate={(isoDate) => handleOpenNewContent('idea', isoDate)}
                        onSelectContent={handleSelectContent}
                        onRescheduleError={(message) =>
                            setToast({ message, variant: 'error' })
                        }
                    />
                ) : contents.length === 0 ? (
                    <EmptyState
                        message={emptyMessage}
                        actionLabel={filters.q !== '' ? 'Hapus pencarian' : 'Konten baru'}
                        onAction={() => {
                            if (filters.q !== '') {
                                setSearchQuery('');
                            } else {
                                handleOpenNewContent('idea');
                            }
                        }}
                    />
                ) : (
                    <TableView
                        contents={contents}
                        selectedContentId={slideOverOpen ? (editingContent?.id ?? null) : null}
                        sort={filters.sort}
                        direction={filters.dir}
                        onSortChange={toggleSort}
                        onSelectContent={handleSelectContent}
                    />
                )}
            </AppLayout>

            <AccountModal
                isOpen={accountModalOpen}
                account={editingAccount}
                onClose={() => setAccountModalOpen(false)}
            />

            <ContentSlideOver
                isOpen={slideOverOpen}
                content={editingContent}
                accounts={accounts}
                pillars={pillars}
                defaultAccountId={activeAccountId}
                defaultStatus={defaultStatus}
                defaultPublishAt={defaultPublishAt}
                onClose={() => setSlideOverOpen(false)}
            />

            {toast && (
                <Toast
                    message={toast.message}
                    variant={toast.variant}
                    onDismiss={() => setToast(null)}
                />
            )}
        </>
    );
}
