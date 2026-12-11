import { Head, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CalendarView } from '@/Components/domain/CalendarView';
import { Button } from '@/Components/ui/Button';
import { Dropdown } from '@/Components/ui/Dropdown';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Input } from '@/Components/ui/Input';
import { Tabs } from '@/Components/ui/Tabs';
import type { TabItem } from '@/Components/ui/Tabs';
import { Toast } from '@/Components/ui/Toast';
import type { ToastAction, ToastVariant } from '@/Components/ui/Toast';
import { ContentFormSlideOver } from '@/features/contents/components/ContentFormSlideOver';
import { ContentsBoard } from '@/features/contents/components/ContentsBoard';
import { ContentsTable } from '@/features/contents/components/ContentsTable';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import type { PageProps } from '@/types';
import type {
    ContentItem,
    ContentSortField,
    ContentStatusValue,
    PillarItem,
    PlannerView,
    SortDirection,
    StatusSummary,
} from '@/types/domain';

interface PlannerIndexProps {
    activeAccountId: number | null;
    activeStatus: ContentStatusValue | null;
    activeType?: string | null;
    activePillar?: PillarItem | { id: 'none'; name: string; color: string } | null;
    activeMonth: string;
    activeMonthFilter?: string | null;
    contents: ContentItem[];
    unscheduledContents?: ContentItem[];
    statusSummaries: StatusSummary[];
    pillars: PillarItem[];
    canAddContent?: boolean;
    contentLimitMessage?: string;
    filters: {
        view: PlannerView;
        q: string;
        sort: ContentSortField;
        dir: SortDirection;
    };
}

const VIEW_TABS: TabItem<PlannerView>[] = [
    { id: 'table', label: 'Tabel' },
    { id: 'board', label: 'Papan' },
];

const STATUS_OPTIONS = [
    { value: '', label: 'Semua status' },
    { value: 'idea', label: 'Ide' },
    { value: 'production', label: 'Produksi' },
    { value: 'review', label: 'Review' },
    { value: 'scheduled', label: 'Terjadwal' },
    { value: 'published', label: 'Terbit' },
];

const TYPE_OPTIONS = [
    { value: '', label: 'Semua tipe' },
    { value: 'reels', label: 'Reels' },
    { value: 'carousel', label: 'Carousel' },
    { value: 'feed', label: 'Feed' },
    { value: 'story', label: 'Story' },
    { value: 'video', label: 'Video' },
    { value: 'thread', label: 'Thread' },
];

function viewToQueryParam(view: PlannerView): string | null {
    if (view === 'board') {
        return 'papan';
    }
    if (view === 'calendar') {
        return 'kalender';
    }
    return 'tabel';
}

export default function Index({
    activeAccountId,
    activeStatus,
    activeType = null,
    activePillar = null,
    activeMonth,
    contents,
    unscheduledContents = [],
    pillars,
    canAddContent = true,
    contentLimitMessage = '',
    filters,
}: PlannerIndexProps) {
    const { accounts, flash, subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);

    const [search, setSearch] = useState(filters.q);
    const [slideOpen, setSlideOpen] = useState(false);
    const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);
    const [defaultStatus, setDefaultStatus] = useState<ContentStatusValue>('idea');
    const [toast, setToast] = useState<{
        message: string;
        variant: ToastVariant;
        action?: ToastAction;
    } | null>(null);

    useEffect(() => {
        setSearch(filters.q);
    }, [filters.q]);

    useEffect(() => {
        if (typeof window === 'undefined' || isReadOnly || !canAddContent) {
            return;
        }
        if (new URLSearchParams(window.location.search).get('aksi') === 'baru') {
            setSelectedContent(null);
            setDefaultStatus('idea');
            setSlideOpen(true);
        }
    }, [isReadOnly, canAddContent]);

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

    useEffect(() => {
        const timer = window.setTimeout(() => {
            if (search.trim() !== filters.q.trim()) {
                navigateWithQuery({ q: search.trim() || null });
            }
        }, 250);

        return () => window.clearTimeout(timer);
    }, [search, filters.q]);

    const handleSortChange = (field: ContentSortField) => {
        const nextDir: SortDirection =
            filters.sort === field && filters.dir === 'asc' ? 'desc' : 'asc';
        navigateWithQuery({ sort: field, dir: nextDir });
    };

    const openCreate = (status: ContentStatusValue = 'idea') => {
        if (!canAddContent) {
            setToast({
                message: contentLimitMessage || 'Batas konten paket tercapai.',
                variant: 'error',
            });
            return;
        }

        setSelectedContent(null);
        setDefaultStatus(status);
        setSlideOpen(true);
    };

    const openEdit = (content: ContentItem) => {
        setSelectedContent(content);
        setSlideOpen(true);
    };

    const pillarOptions = [
        { value: '', label: 'Semua pilar' },
        ...pillars.map((pillar) => ({
            value: String(pillar.id),
            label: pillar.name,
            leading: (
                <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: pillar.color }}
                    aria-hidden="true"
                />
            ),
        })),
        { value: 'none', label: 'Tanpa pilar' },
    ];

    const hasActiveFilter = Boolean(
        activeAccountId || activeStatus || activeType || activePillar || filters.q,
    );

    return (
        <>
            <Head title="Content Planner" />
            <CustomerAppLayout
                title="Content Planner"
                activeAccountId={activeAccountId}
                headerActions={
                    !isReadOnly ? (
                        <Button variant="primary" onClick={() => openCreate('idea')}>
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Konten baru</span>
                        </Button>
                    ) : undefined
                }
            >
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
                        <Tabs
                            items={VIEW_TABS}
                            value={filters.view === 'calendar' ? 'table' : filters.view}
                            onChange={(nextView) =>
                                navigateWithQuery({ tampilan: viewToQueryParam(nextView) })
                            }
                            ariaLabel="Tampilan Content Planner"
                        />

                        <div className="flex flex-wrap items-center gap-2">
                            <Dropdown
                                ariaLabel="Filter status"
                                options={STATUS_OPTIONS}
                                value={activeStatus ?? ''}
                                onChange={(val) => navigateWithQuery({ status: val || null })}
                            />
                            <Dropdown
                                ariaLabel="Filter pilar"
                                options={pillarOptions}
                                value={activePillar ? String(activePillar.id) : ''}
                                onChange={(val) => navigateWithQuery({ pilar: val || null })}
                            />
                            <Dropdown
                                ariaLabel="Filter tipe konten"
                                options={TYPE_OPTIONS}
                                value={activeType ?? ''}
                                onChange={(val) => navigateWithQuery({ tipe: val || null })}
                            />
                            <div className="w-full sm:w-[220px]">
                                <Input
                                    type="search"
                                    isSearch
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onClear={() => setSearch('')}
                                    placeholder="Cari judul atau copywriting"
                                    aria-label="Cari konten"
                                />
                            </div>
                        </div>
                    </div>

                    {filters.view === 'calendar' ? (
                        <CalendarView
                            activeMonth={activeMonth}
                            contents={contents}
                            unscheduledContents={unscheduledContents}
                            onChangeMonth={(month: string) => navigateWithQuery({ bulan: month })}
                            onSelectContent={openEdit}
                            onAddAtDate={() => {
                                if (!isReadOnly) {
                                    openCreate('idea');
                                }
                            }}
                            onRescheduleError={(message: string) =>
                                setToast({ message, variant: 'error' })
                            }
                        />
                    ) : filters.view === 'board' ? (
                        <ContentsBoard
                            contents={contents}
                            isReadOnly={isReadOnly}
                            onSelect={openEdit}
                            onQuickAdd={(status) => openCreate(status)}
                            onMoveError={(message) => setToast({ message, variant: 'error' })}
                        />
                    ) : contents.length === 0 ? (
                        <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                            <EmptyState
                                message={
                                    hasActiveFilter
                                        ? `Tidak ada hasil${filters.q ? ` untuk '${filters.q}'` : ''}. Coba kata lain atau hapus filter.`
                                        : 'Belum ada konten. Klik Konten baru untuk mulai.'
                                }
                                actionLabel={
                                    hasActiveFilter
                                        ? 'Hapus filter'
                                        : isReadOnly
                                          ? undefined
                                          : 'Konten baru'
                                }
                                onAction={
                                    hasActiveFilter
                                        ? () =>
                                              navigateWithQuery({
                                                  akun: null,
                                                  status: null,
                                                  pilar: null,
                                                  tipe: null,
                                                  q: null,
                                              })
                                        : isReadOnly
                                          ? undefined
                                          : () => openCreate('idea')
                                }
                            />
                        </div>
                    ) : (
                        <ContentsTable
                            contents={contents}
                            selectedContentId={selectedContent?.id ?? null}
                            sort={filters.sort}
                            direction={filters.dir}
                            onSortChange={handleSortChange}
                            onSelect={openEdit}
                        />
                    )}
                </div>

                <ContentFormSlideOver
                    isOpen={slideOpen}
                    content={selectedContent}
                    defaultAccountId={activeAccountId}
                    defaultStatus={defaultStatus}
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
