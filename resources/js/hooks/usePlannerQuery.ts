import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type {
    ContentSortField,
    ContentStatusValue,
    PlannerView,
    SortDirection,
} from '@/types/domain';

const VIEW_TO_QUERY: Record<PlannerView, string> = {
    table: 'tabel',
    board: 'papan',
    calendar: 'kalender',
};

export interface PlannerFilters {
    view: PlannerView;
    q: string;
    sort: ContentSortField;
    dir: SortDirection;
}

export function usePlannerQuery(
    activeAccountId: number | null,
    activeStatus: ContentStatusValue | null,
    activePillarId: number | 'none' | null,
    activeMonth: string,
    activeMonthFilter: string | null,
    initialFilters: PlannerFilters,
) {
    const [searchQuery, setSearchQuery] = useState(initialFilters.q);
    const isFirstRender = useRef(true);

    const navigate = useCallback(
        (next: {
            accountId?: number | null;
            status?: ContentStatusValue | null;
            pillarId?: number | 'none' | null;
            monthFilter?: string | null;
            month?: string;
            view?: PlannerView;
            q?: string;
            sort?: ContentSortField;
            dir?: SortDirection;
        }) => {
            const resolvedAccountId =
                next.accountId !== undefined ? next.accountId : activeAccountId;
            const resolvedStatus =
                next.status !== undefined ? next.status : activeStatus;
            const resolvedPillarId =
                next.pillarId !== undefined ? next.pillarId : activePillarId;
            const resolvedView = next.view ?? initialFilters.view;
            const resolvedMonth = next.month ?? activeMonth;
            const resolvedMonthFilter =
                next.monthFilter !== undefined ? next.monthFilter : activeMonthFilter;
            const resolvedQuery = next.q !== undefined ? next.q : searchQuery;
            const resolvedSort = next.sort ?? initialFilters.sort;
            const resolvedDir = next.dir ?? initialFilters.dir;

            const params: Record<string, string | number> = {};
            if (resolvedAccountId !== null) {
                params.akun = resolvedAccountId;
            }
            if (resolvedStatus !== null) {
                params.status = resolvedStatus;
            }
            if (resolvedPillarId !== null) {
                params.pilar = resolvedPillarId;
            }
            if (resolvedView !== 'table') {
                params.tampilan = VIEW_TO_QUERY[resolvedView];
            }
            if (resolvedView === 'calendar' && resolvedMonth) {
                params.bulan = resolvedMonth;
            } else if (resolvedMonthFilter !== null) {
                params.bulan = resolvedMonthFilter;
            }
            if (resolvedQuery.trim() !== '') {
                params.q = resolvedQuery.trim();
            }
            if (resolvedSort !== 'publish_at' || resolvedDir !== 'asc') {
                params.sort = resolvedSort;
                params.dir = resolvedDir;
            }

            router.get('/konten', params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [
            activeAccountId,
            activeStatus,
            activePillarId,
            activeMonth,
            activeMonthFilter,
            initialFilters.view,
            initialFilters.sort,
            initialFilters.dir,
            searchQuery,
        ],
    );

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = window.setTimeout(() => {
            if (searchQuery.trim() !== initialFilters.q.trim()) {
                navigate({ q: searchQuery });
            }
        }, 250);

        return () => window.clearTimeout(timer);
    }, [searchQuery, initialFilters.q, navigate]);

    const selectAccount = useCallback(
        (accountId: number | null) => {
            navigate({ accountId });
        },
        [navigate],
    );

    const selectStatus = useCallback(
        (status: ContentStatusValue | null) => {
            navigate({ status });
        },
        [navigate],
    );

    const clearPillar = useCallback(() => {
        navigate({ pillarId: null });
    }, [navigate]);

    const clearMonthFilter = useCallback(() => {
        navigate({ monthFilter: null });
    }, [navigate]);

    const changeView = useCallback(
        (view: PlannerView) => {
            navigate({ view });
        },
        [navigate],
    );

    const changeMonth = useCallback(
        (month: string) => {
            navigate({ month });
        },
        [navigate],
    );

    const toggleSort = useCallback(
        (field: ContentSortField) => {
            const nextDir: SortDirection =
                initialFilters.sort === field && initialFilters.dir === 'asc'
                    ? 'desc'
                    : 'asc';
            navigate({ sort: field, dir: nextDir });
        },
        [initialFilters.sort, initialFilters.dir, navigate],
    );

    return {
        searchQuery,
        setSearchQuery,
        selectAccount,
        selectStatus,
        clearPillar,
        clearMonthFilter,
        changeView,
        changeMonth,
        toggleSort,
    };
}
