import { Head, router, usePage } from '@inertiajs/react';
import { Check, ChevronDown, ChevronRight, ListChecks, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { Button } from '@/Components/ui/Button';
import { Dropdown } from '@/Components/ui/Dropdown';
import { EmptyState } from '@/Components/ui/EmptyState';
import { GlassCard } from '@/Components/ui/GlassCard';
import { Input } from '@/Components/ui/Input';
import { Toast } from '@/Components/ui/Toast';
import type { ToastAction, ToastVariant } from '@/Components/ui/Toast';
import { ApplyTemplateModal } from '@/features/tasks/components/ApplyTemplateModal';
import type { ContentOptionWithDate, TemplateOptionItem } from '@/features/tasks/components/ApplyTemplateModal';
import { TaskFormSlideOver } from '@/features/tasks/components/TaskFormSlideOver';
import type {
    TaskContentOption,
    TaskItem,
    TaskStatusValue,
    TeamMemberOption,
} from '@/features/tasks/types/task';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import type { PageProps } from '@/types';
import { formatIndonesianDate } from '@/utils/date';

interface TasksIndexProps {
    activeAccountId: number | null;
    activeStatus: TaskStatusValue | null;
    activeAssigneeId: number | null;
    search: string;
    hasTeam: boolean;
    teamMembers: TeamMemberOption[];
    contentsOptions: (TaskContentOption & ContentOptionWithDate)[];
    templatesOptions: TemplateOptionItem[];
    preselectContentId: number | null;
    tasks: TaskItem[];
}

const STATUS_GROUPS: Array<{
    status: TaskStatusValue;
    label: string;
    dotVar: string;
}> = [
    { status: 'in_progress', label: 'Berjalan', dotVar: 'var(--status-scheduled)' },
    { status: 'not_started', label: 'Belum mulai', dotVar: 'var(--status-idea)' },
    { status: 'pending', label: 'Tertunda', dotVar: 'var(--status-production)' },
    { status: 'done', label: 'Selesai', dotVar: 'var(--status-published)' },
];

const STATUS_FILTER_OPTIONS = [
    { value: '', label: 'Semua status' },
    { value: 'in_progress', label: 'Berjalan' },
    { value: 'not_started', label: 'Belum mulai' },
    { value: 'pending', label: 'Tertunda' },
    { value: 'done', label: 'Selesai' },
];

function nextCycleStatus(current: TaskStatusValue): TaskStatusValue {
    const order: TaskStatusValue[] = ['not_started', 'in_progress', 'pending', 'done'];
    const idx = order.indexOf(current);
    return order[(idx + 1) % order.length];
}

export default function Index({
    activeAccountId,
    activeStatus,
    activeAssigneeId,
    search: initialSearch,
    hasTeam,
    teamMembers,
    contentsOptions,
    templatesOptions,
    preselectContentId,
    tasks,
}: TasksIndexProps) {
    const { accounts, flash, subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);

    const [search, setSearch] = useState(initialSearch);
    const [showDone, setShowDone] = useState(activeStatus === 'done');
    const [slideOpen, setSlideOpen] = useState(false);
    const [templateModalOpen, setTemplateModalOpen] = useState(Boolean(preselectContentId));
    const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
    const [toast, setToast] = useState<{
        message: string;
        variant: ToastVariant;
        action?: ToastAction;
    } | null>(null);

    useEffect(() => {
        setSearch(initialSearch);
    }, [initialSearch]);

    useEffect(() => {
        if (activeStatus === 'done') {
            setShowDone(true);
        }
    }, [activeStatus]);

    useEffect(() => {
        if (typeof window === 'undefined' || isReadOnly) {
            return;
        }
        if (new URLSearchParams(window.location.search).get('aksi') === 'baru') {
            setSelectedTask(null);
            setSlideOpen(true);
        }
    }, [isReadOnly]);

    useEffect(() => {
        if (flash?.success) {
            const toggled = flash.toggledTask;
            setToast({
                message: flash.success,
                variant: 'default',
                action: toggled
                    ? {
                          label: 'Urungkan',
                          onClick: () =>
                              router.patch(
                                  `/tasks/${toggled.id}/toggle-done`,
                                  { status: toggled.previousStatus },
                                  { preserveScroll: true },
                              ),
                      }
                    : undefined,
            });
        } else if (flash?.error) {
            setToast({ message: flash.error, variant: 'error' });
        }
    }, [flash?.success, flash?.error, flash?.toggledTask]);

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
            if (search.trim() !== initialSearch.trim()) {
                navigateWithQuery({ q: search.trim() || null });
            }
        }, 250);

        return () => window.clearTimeout(timer);
    }, [search, initialSearch]);

    const groupedTasks = useMemo(() => {
        const map = new Map<TaskStatusValue, TaskItem[]>();
        for (const group of STATUS_GROUPS) {
            map.set(group.status, []);
        }
        for (const task of tasks) {
            map.get(task.status)?.push(task);
        }
        return map;
    }, [tasks]);

    const assigneeOptions = [
        { value: '', label: 'Semua penanggung jawab' },
        ...teamMembers.map((member) => ({
            value: String(member.id),
            label: member.name,
        })),
    ];

    const hasActiveFilter = Boolean(
        activeAccountId || activeStatus || activeAssigneeId || initialSearch,
    );

    const openCreate = () => {
        setSelectedTask(null);
        setSlideOpen(true);
    };

    const toggleDone = (task: TaskItem) => {
        if (isReadOnly) {
            return;
        }
        router.patch(
            `/tasks/${task.id}/toggle-done`,
            {},
            { preserveScroll: true },
        );
    };

    const cycleStatus = (task: TaskItem) => {
        if (isReadOnly) {
            return;
        }
        router.patch(
            `/tasks/${task.id}/toggle-done`,
            { status: nextCycleStatus(task.status) },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Checklist To Do" />
            <CustomerAppLayout
                title="Checklist To Do"
                activeAccountId={activeAccountId}
                headerActions={
                    !isReadOnly ? (
                        <div className="flex items-center gap-2">
                            {templatesOptions.length > 0 && (
                                <Button
                                    variant="secondary"
                                    onClick={() => setTemplateModalOpen(true)}
                                >
                                    <ListChecks className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                    <span>Dari template</span>
                                </Button>
                            )}
                            <Button variant="primary" onClick={openCreate}>
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                <span>Tugas baru</span>
                            </Button>
                        </div>
                    ) : undefined
                }
            >
                <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <Dropdown
                                ariaLabel="Filter status tugas"
                                options={STATUS_FILTER_OPTIONS}
                                value={activeStatus ?? ''}
                                onChange={(val) => navigateWithQuery({ status: val || null })}
                            />
                            {hasTeam && (
                                <Dropdown
                                    ariaLabel="Filter penanggung jawab"
                                    options={assigneeOptions}
                                    value={activeAssigneeId ? String(activeAssigneeId) : ''}
                                    onChange={(val) => navigateWithQuery({ pj: val || null })}
                                />
                            )}
                        </div>

                        <div className="w-full sm:w-[220px]">
                            <Input
                                type="search"
                                isSearch
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onClear={() => setSearch('')}
                                placeholder="Cari judul tugas"
                                aria-label="Cari tugas"
                            />
                        </div>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                            <EmptyState
                                message={
                                    hasActiveFilter
                                        ? `Tidak ada tugas${initialSearch ? ` untuk '${initialSearch}'` : ''}. Coba kata lain atau hapus filter.`
                                        : 'Belum ada tugas. Klik Tugas baru untuk mulai.'
                                }
                                actionLabel={
                                    hasActiveFilter
                                        ? 'Hapus filter'
                                        : isReadOnly
                                          ? undefined
                                          : 'Tugas baru'
                                }
                                onAction={
                                    hasActiveFilter
                                        ? () =>
                                              navigateWithQuery({
                                                  akun: null,
                                                  status: null,
                                                  pj: null,
                                                  q: null,
                                              })
                                        : isReadOnly
                                          ? undefined
                                          : openCreate
                                }
                            />
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {STATUS_GROUPS.map((group) => {
                                const groupItems = groupedTasks.get(group.status) ?? [];
                                if (groupItems.length === 0) {
                                    return null;
                                }

                                const isDoneGroup = group.status === 'done';
                                const expanded = !isDoneGroup || showDone;

                                return (
                                    <section key={group.status} className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="h-2 w-2 rounded-full"
                                                    style={{ backgroundColor: group.dotVar }}
                                                    aria-hidden="true"
                                                />
                                                <h2 className="text-[14px] font-semibold text-[var(--text)]">
                                                    {group.label}
                                                </h2>
                                                <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                                                    ({groupItems.length})
                                                </span>
                                            </div>

                                            {isDoneGroup && (
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => setShowDone((prev) => !prev)}
                                                >
                                                    {showDone ? (
                                                        <>
                                                            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                                                            <span>Sembunyikan</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                                                            <span>Tampilkan</span>
                                                        </>
                                                    )}
                                                </Button>
                                            )}
                                        </div>

                                        {expanded && (
                                            <GlassCard className="divide-y divide-[var(--border)] p-0 overflow-hidden">
                                                {groupItems.map((task) => {
                                                    const done = task.status === 'done';

                                                    return (
                                                        <div
                                                            key={task.id}
                                                            className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[var(--surface-hover)]"
                                                        >
                                                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                                                <button
                                                                    type="button"
                                                                    disabled={isReadOnly}
                                                                    aria-label={`Tandai ${task.title} ${done ? 'belum selesai' : 'selesai'}`}
                                                                    aria-pressed={done}
                                                                    onClick={() => toggleDone(task)}
                                                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                                                                        done
                                                                            ? 'border-[var(--success)] bg-[var(--success)] text-[var(--accent-text)]'
                                                                            : 'border-[var(--border-strong)] bg-[var(--bg)]'
                                                                    }`}
                                                                >
                                                                    {done && (
                                                                        <Check className="h-3 w-3" strokeWidth={2.5} />
                                                                    )}
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSelectedTask(task);
                                                                        setSlideOpen(true);
                                                                    }}
                                                                    className={`truncate text-left text-[13px] font-medium ${
                                                                        done
                                                                            ? 'text-[var(--text-muted)] line-through'
                                                                            : 'text-[var(--text)]'
                                                                    }`}
                                                                >
                                                                    {task.title}
                                                                </button>

                                                                {task.account && (
                                                                    <AccountChip
                                                                        name={task.account.name}
                                                                        platformLabel={task.account.platformLabel}
                                                                        color={task.account.color}
                                                                        className="hidden sm:inline-flex"
                                                                    />
                                                                )}
                                                            </div>

                                                            <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
                                                                <span
                                                                    className={`tabular-nums ${
                                                                        task.isOverdue
                                                                            ? 'font-medium text-[var(--danger)]'
                                                                            : 'text-[var(--text-muted)]'
                                                                    }`}
                                                                >
                                                                    {formatIndonesianDate(task.startDate)} –{' '}
                                                                    {formatIndonesianDate(task.endDate)}
                                                                    {task.isOverdue &&
                                                                        ` · Terlambat ${task.overdueDays} hari`}
                                                                </span>

                                                                <button
                                                                    type="button"
                                                                    disabled={isReadOnly}
                                                                    onClick={() => cycleStatus(task)}
                                                                    title="Klik untuk ubah status"
                                                                    className="inline-flex h-6 items-center gap-1.5 rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--bg)] px-2 text-[12px] font-medium text-[var(--text)] hover:border-[var(--border-strong)]"
                                                                >
                                                                    <span
                                                                        className="h-1.5 w-1.5 rounded-full"
                                                                        style={{ backgroundColor: group.dotVar }}
                                                                        aria-hidden="true"
                                                                    />
                                                                    <span>{task.statusLabel}</span>
                                                                </button>

                                                                {hasTeam && task.assignee && (
                                                                    <span
                                                                        title={task.assignee.name}
                                                                        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface-active)] text-[11px] font-semibold text-[var(--text)]"
                                                                    >
                                                                        {task.assignee.name.charAt(0).toUpperCase()}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </GlassCard>
                                        )}
                                    </section>
                                );
                            })}
                        </div>
                    )}
                </div>

                <TaskFormSlideOver
                    isOpen={slideOpen}
                    task={selectedTask}
                    defaultAccountId={activeAccountId}
                    accounts={accounts}
                    contentsOptions={contentsOptions}
                    teamMembers={teamMembers}
                    hasTeam={hasTeam}
                    isReadOnly={isReadOnly}
                    onClose={() => setSlideOpen(false)}
                />

                <ApplyTemplateModal
                    isOpen={templateModalOpen}
                    onClose={() => setTemplateModalOpen(false)}
                    templates={templatesOptions}
                    contents={contentsOptions}
                    initialContentId={preselectContentId}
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
