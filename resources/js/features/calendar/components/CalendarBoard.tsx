import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    PointerSensor,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type { Announcements, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { router } from '@inertiajs/react';
import {
    addMonths,
    eachDayOfInterval,
    endOfMonth,
    endOfWeek,
    format,
    isSameMonth,
    isToday,
    parse,
    startOfMonth,
    startOfWeek,
    subMonths,
} from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { StatusChip } from '@/Components/domain/StatusChip';
import { Button } from '@/Components/ui/Button';
import { Modal } from '@/Components/ui/Modal';
import type { ContentItem, ContentStatusValue } from '@/types/domain';
import { UnscheduledPanel } from './UnscheduledPanel';

const WEEKDAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const STATUS_FILTER_OPTIONS: Array<{ value: ContentStatusValue; label: string }> = [
    { value: 'idea', label: 'Ide' },
    { value: 'production', label: 'Produksi' },
    { value: 'review', label: 'Review' },
    { value: 'scheduled', label: 'Terjadwal' },
    { value: 'published', label: 'Terbit' },
];

interface DraggableChipProps {
    content: ContentItem;
    isReadOnly: boolean;
    onSelect: (content: ContentItem) => void;
}

function CalendarContentChip({ content, isReadOnly, onSelect }: DraggableChipProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: `calendar-${content.id}`,
        disabled: isReadOnly,
        data: { content },
    });

    const isIdea = content.status === 'idea';
    const isPublished = content.status === 'published';

    const style: CSSProperties = {
        transform: CSS.Translate.toString(transform),
        '--c': content.account.color,
    } as CSSProperties;

    return (
        <button
            ref={setNodeRef}
            type="button"
            style={style}
            {...attributes}
            {...listeners}
            onClick={(e) => {
                e.stopPropagation();
                onSelect(content);
            }}
            className={`chip flex h-[22px] w-full items-center gap-1 rounded-[var(--r-xs)] px-1.5 text-left text-[11px] leading-4 font-medium transition-opacity duration-[var(--dur-fast)] ${
                isIdea ? 'border border-dashed border-[var(--border-strong)]' : ''
            } ${isPublished ? 'opacity-70' : ''} ${isDragging ? 'opacity-40' : ''}`}
            title={`${content.title} (${content.account.name} · ${content.statusLabel})`}
        >
            {isPublished && (
                <Check className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
            )}
            <span className="truncate">{content.title}</span>
        </button>
    );
}

interface DayCellProps {
    day: Date;
    isoDate: string;
    inCurrentMonth: boolean;
    dayContents: ContentItem[];
    isReadOnly: boolean;
    onAddAtDate: (isoDate: string) => void;
    onSelectContent: (content: ContentItem) => void;
    onShowAllDay: (isoDate: string) => void;
}

function DayCell({
    day,
    isoDate,
    inCurrentMonth,
    dayContents,
    isReadOnly,
    onAddAtDate,
    onSelectContent,
    onShowAllDay,
}: DayCellProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: `day-${isoDate}`,
        data: { isoDate },
    });

    const today = isToday(day);
    const visible = dayContents.slice(0, 3);
    const remaining = dayContents.length - visible.length;

    return (
        <div
            ref={setNodeRef}
            onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 768) {
                    if (dayContents.length > 0) {
                        onShowAllDay(isoDate);
                    } else if (!isReadOnly) {
                        onAddAtDate(isoDate);
                    }
                    return;
                }

                if (!isReadOnly) {
                    onAddAtDate(isoDate);
                }
            }}
            className={`group relative flex min-h-[68px] flex-col border-r border-b border-[var(--border)] p-1.5 transition-colors duration-[var(--dur-fast)] md:min-h-[112px] ${
                isOver ? 'bg-[var(--surface-hover)]' : 'bg-[var(--surface)]'
            } ${!isReadOnly ? 'cursor-pointer hover:bg-[var(--surface-hover)]' : ''}`}
        >
            <div className="mb-1 flex items-center justify-between">
                <span
                    className={`inline-flex h-[22px] w-[22px] items-center justify-center rounded-full text-[12px] font-medium tabular-nums ${
                        today
                            ? 'border border-[var(--accent)] text-[var(--accent)]'
                            : inCurrentMonth
                              ? 'text-[var(--text)]'
                              : 'text-[var(--text-faint)]'
                    }`}
                >
                    {format(day, 'd')}
                </span>

                {!isReadOnly && dayContents.length === 0 && (
                    <span
                        className="hidden h-5 w-5 items-center justify-center rounded-[var(--r-xs)] text-[var(--text-faint)] opacity-0 group-hover:opacity-100 md:inline-flex"
                        aria-hidden="true"
                    >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </span>
                )}
            </div>

            {/* Desktop chips */}
            <div className="hidden space-y-1 md:block">
                {visible.map((item) => (
                    <CalendarContentChip
                        key={item.id}
                        content={item}
                        isReadOnly={isReadOnly}
                        onSelect={onSelectContent}
                    />
                ))}

                {remaining > 0 && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onShowAllDay(isoDate);
                        }}
                        className="w-full rounded-[var(--r-xs)] px-1.5 py-0.5 text-left text-[11px] font-medium text-[var(--text-muted)] hover:bg-[var(--surface-active)] hover:text-[var(--text)] tabular-nums"
                    >
                        +{remaining} lagi
                    </button>
                )}
            </div>

            {/* Mobile dots (< 768px) */}
            {dayContents.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1 md:hidden">
                    {dayContents.slice(0, 6).map((item) => (
                        <span
                            key={item.id}
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: item.account.color }}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

interface CalendarBoardProps {
    activeMonth: string;
    activeStatuses: ContentStatusValue[];
    contents: ContentItem[];
    unscheduledContents: ContentItem[];
    isReadOnly: boolean;
    onChangeMonth: (month: string) => void;
    onToggleStatus: (status: ContentStatusValue) => void;
    onAddAtDate: (isoDate: string) => void;
    onSelectContent: (content: ContentItem) => void;
    onRescheduleError: (message: string) => void;
}

export function CalendarBoard({
    activeMonth,
    activeStatuses,
    contents,
    unscheduledContents,
    isReadOnly,
    onChangeMonth,
    onToggleStatus,
    onAddAtDate,
    onSelectContent,
    onRescheduleError,
}: CalendarBoardProps) {
    const [localGrid, setLocalGrid] = useState<ContentItem[]>(contents);
    const [localUnscheduled, setLocalUnscheduled] = useState<ContentItem[]>(unscheduledContents);
    const [activeDrag, setActiveDrag] = useState<ContentItem | null>(null);
    const [dayModalDate, setDayModalDate] = useState<string | null>(null);
    const snapshotRef = useRef<{
        grid: ContentItem[];
        unscheduled: ContentItem[];
    } | null>(null);

    useEffect(() => {
        setLocalGrid(contents);
    }, [contents]);

    useEffect(() => {
        setLocalUnscheduled(unscheduledContents);
    }, [unscheduledContents]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor),
    );

    const monthDate = useMemo(
        () => parse(activeMonth, 'yyyy-MM', new Date()),
        [activeMonth],
    );

    const calendarDays = useMemo(() => {
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);
        const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
        const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

        return eachDayOfInterval({ start: gridStart, end: gridEnd });
    }, [monthDate]);

    const groupedByDate = useMemo(() => {
        const map = new Map<string, ContentItem[]>();
        for (const item of localGrid) {
            if (!item.publishAt) {
                continue;
            }
            const list = map.get(item.publishAt) ?? [];
            list.push(item);
            map.set(item.publishAt, list);
        }
        return map;
    }, [localGrid]);

    const handleDragStart = (event: DragStartEvent) => {
        const item = event.active.data.current?.content as ContentItem | undefined;
        if (!item) {
            return;
        }
        snapshotRef.current = {
            grid: localGrid,
            unscheduled: localUnscheduled,
        };
        setActiveDrag(item);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        const item = active.data.current?.content as ContentItem | undefined;
        setActiveDrag(null);

        if (!over || !item) {
            return;
        }

        const overId = String(over.id);
        if (!overId.startsWith('day-')) {
            return;
        }

        const nextDate = overId.replace('day-', '');
        if (item.publishAt === nextDate) {
            return;
        }

        const updated: ContentItem = {
            ...item,
            publishAt: nextDate,
            publishDate: nextDate,
        };

        setLocalUnscheduled((prev) => prev.filter((c) => c.id !== item.id));
        setLocalGrid((prev) => {
            const exists = prev.some((c) => c.id === item.id);
            if (exists) {
                return prev.map((c) => (c.id === item.id ? updated : c));
            }
            return [...prev, updated];
        });

        router.patch(
            `/contents/${item.id}/reschedule`,
            { publish_at: nextDate },
            {
                preserveScroll: true,
                preserveState: true,
                onError: (errors) => {
                    if (snapshotRef.current) {
                        setLocalGrid(snapshotRef.current.grid);
                        setLocalUnscheduled(snapshotRef.current.unscheduled);
                    }
                    const msg =
                        errors.publish_at ??
                        'Perubahan belum tersimpan. Periksa koneksi lalu coba lagi.';
                    onRescheduleError(msg);
                },
            },
        );
    };

    const announcements: Announcements = {
        onDragStart({ active }) {
            const item = active.data.current?.content as ContentItem | undefined;
            return item ? `Mengangkat konten ${item.title}.` : undefined;
        },
        onDragOver({ over }) {
            if (!over) {
                return undefined;
            }
            const iso = String(over.id).replace('day-', '');
            return `Di atas tanggal ${iso}.`;
        },
        onDragEnd({ active, over }) {
            const item = active.data.current?.content as ContentItem | undefined;
            if (!item || !over) {
                return 'Pemindahan dibatalkan.';
            }
            const iso = String(over.id).replace('day-', '');
            return `Konten ${item.title} dijadwalkan ke ${iso}.`;
        },
        onDragCancel() {
            return 'Pemindahan dibatalkan.';
        },
    };

    const dayModalItems = dayModalDate ? (groupedByDate.get(dayModalDate) ?? []) : [];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <h2 className="text-[16px] leading-6 font-semibold text-[var(--text)] capitalize">
                        {format(monthDate, 'MMMM yyyy', { locale: idLocale })}
                    </h2>

                    <div className="flex items-center gap-1">
                        <Button
                            variant="secondary"
                            aria-label="Bulan sebelumnya"
                            onClick={() => onChangeMonth(format(subMonths(monthDate, 1), 'yyyy-MM'))}
                        >
                            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => onChangeMonth(format(new Date(), 'yyyy-MM'))}
                        >
                            Hari ini
                        </Button>
                        <Button
                            variant="secondary"
                            aria-label="Bulan berikutnya"
                            onClick={() => onChangeMonth(format(addMonths(monthDate, 1), 'yyyy-MM'))}
                        >
                            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </Button>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter status">
                    {STATUS_FILTER_OPTIONS.map((option) => {
                        const selected = activeStatuses.includes(option.value);
                        return (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => onToggleStatus(option.value)}
                                className={`h-7 rounded-[var(--r-xs)] border px-2.5 text-[12px] font-medium transition-colors duration-[var(--dur-fast)] ${
                                    selected
                                        ? 'border-[var(--accent)] bg-[var(--surface-active)] text-[var(--text)]'
                                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                                }`}
                            >
                                {option.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <DndContext
                sensors={sensors}
                accessibility={{ announcements }}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1 overflow-hidden rounded-[var(--r-md)] border-t border-l border-[var(--border)]">
                        <div className="grid grid-cols-7 border-b border-[var(--border)] bg-[var(--sidebar)]">
                            {WEEKDAY_LABELS.map((label) => (
                                <div
                                    key={label}
                                    className="border-r border-[var(--border)] px-2 py-2 text-center text-[12px] font-medium text-[var(--text-muted)]"
                                >
                                    {label}
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7">
                            {calendarDays.map((day) => {
                                const isoDate = format(day, 'yyyy-MM-dd');
                                return (
                                    <DayCell
                                        key={isoDate}
                                        day={day}
                                        isoDate={isoDate}
                                        inCurrentMonth={isSameMonth(day, monthDate)}
                                        dayContents={groupedByDate.get(isoDate) ?? []}
                                        isReadOnly={isReadOnly}
                                        onAddAtDate={onAddAtDate}
                                        onSelectContent={onSelectContent}
                                        onShowAllDay={setDayModalDate}
                                    />
                                );
                            })}
                        </div>
                    </div>

                    <UnscheduledPanel
                        contents={localUnscheduled}
                        isReadOnly={isReadOnly}
                        onSelect={onSelectContent}
                    />
                </div>

                <DragOverlay>
                    {activeDrag && (
                        <div
                            className="chip flex h-[22px] max-w-[180px] items-center rounded-[var(--r-xs)] px-2 text-[11px] font-medium shadow-[var(--shadow-float)]"
                            style={{ '--c': activeDrag.account.color } as CSSProperties}
                        >
                            <span className="truncate">{activeDrag.title}</span>
                        </div>
                    )}
                </DragOverlay>
            </DndContext>

            <Modal
                isOpen={dayModalDate !== null}
                onClose={() => setDayModalDate(null)}
                title={
                    dayModalDate
                        ? format(parse(dayModalDate, 'yyyy-MM-dd', new Date()), 'dd MMMM yyyy', {
                              locale: idLocale,
                          })
                        : ''
                }
                footer={
                    !isReadOnly && dayModalDate ? (
                        <Button
                            variant="primary"
                            onClick={() => {
                                const target = dayModalDate;
                                setDayModalDate(null);
                                onAddAtDate(target);
                            }}
                        >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Konten baru</span>
                        </Button>
                    ) : undefined
                }
            >
                <div className="space-y-2">
                    {dayModalItems.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                                setDayModalDate(null);
                                onSelectContent(item);
                            }}
                            className="flex w-full items-center justify-between gap-2 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-left hover:bg-[var(--surface-hover)]"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-[13px] font-medium text-[var(--text)]">
                                    {item.title}
                                </p>
                                <div className="mt-1 flex items-center gap-1.5">
                                    <AccountChip
                                        name={item.account.name}
                                        platformLabel={item.account.platformLabel}
                                        color={item.account.color}
                                    />
                                    <StatusChip status={item.status} />
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </Modal>
        </div>
    );
}
