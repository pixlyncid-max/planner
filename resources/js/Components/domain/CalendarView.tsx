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
import { Button } from '@/Components/ui/Button';
import { IconButton } from '@/Components/ui/IconButton';
import { Modal } from '@/Components/ui/Modal';
import type { ContentItem } from '@/types/domain';
import { formatIndonesianDate } from '@/utils/date';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function CalendarChipContent({
    content,
    isDragging = false,
}: {
    content: ContentItem;
    isDragging?: boolean;
}) {
    const style: CSSProperties & Record<string, string> = {
        '--chip-color': content.account.color,
    };

    const isIdea = content.status === 'idea';
    const isPublished = content.status === 'published';

    return (
        <div
            style={style}
            className={`chip flex h-[22px] w-full items-center gap-1 rounded-[var(--r-xs)] px-1.5 text-[12px] leading-4 font-medium ${
                isIdea ? 'border border-dashed border-[var(--chip-color)]' : ''
            } ${isPublished ? 'opacity-80' : ''} ${
                isDragging ? 'shadow-[var(--shadow-floating)]' : ''
            }`}
        >
            {isPublished && (
                <Check className="h-[11px] w-[11px] shrink-0" strokeWidth={2} aria-hidden="true" />
            )}
            <span className="truncate">{content.title}</span>
        </div>
    );
}

function DraggableChip({
    content,
    onSelect,
}: {
    content: ContentItem;
    onSelect: (content: ContentItem) => void;
}) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: content.id,
    });

    return (
        <button
            ref={setNodeRef}
            type="button"
            {...attributes}
            {...listeners}
            onClick={(e) => {
                e.stopPropagation();
                onSelect(content);
            }}
            className={`block w-full cursor-pointer text-left focus-visible:rounded-[var(--r-xs)] ${
                isDragging ? 'opacity-35' : ''
            }`}
        >
            <CalendarChipContent content={content} />
        </button>
    );
}

interface DayCellProps {
    day: Date;
    isoDate: string;
    inCurrentMonth: boolean;
    dayContents: ContentItem[];
    onAddAtDate: (isoDate: string) => void;
    onSelectContent: (content: ContentItem) => void;
    onShowAllDay: (isoDate: string) => void;
}

function DayCell({
    day,
    isoDate,
    inCurrentMonth,
    dayContents,
    onAddAtDate,
    onSelectContent,
    onShowAllDay,
}: DayCellProps) {
    const { setNodeRef, isOver } = useDroppable({ id: isoDate });
    const today = isToday(day);
    const visibleItems = dayContents.slice(0, 3);
    const extraCount = dayContents.length - visibleItems.length;

    return (
                <div
                    role="button"
                    tabIndex={0}
                    aria-label={`Tanggal ${formatIndonesianDate(isoDate)}`}
                    onClick={() => onAddAtDate(isoDate)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onAddAtDate(isoDate);
                        }
                    }}
                    ref={setNodeRef}
                    className={`group relative flex min-h-[76px] cursor-pointer flex-col border-r border-b border-[var(--border)] p-1.5 transition-colors duration-[var(--dur-fast)] md:min-h-[112px] ${
                isOver
                    ? 'bg-[var(--surface-hover)] ring-1 ring-inset ring-[var(--border-strong)]'
                    : 'hover:bg-[var(--surface-hover)]'
            }`}
        >
            <div className="mb-1 flex items-center justify-between">
                <span
                    className={`tabular-nums inline-flex h-[22px] w-[22px] items-center justify-center rounded-full text-[12px] leading-4 ${
                        today
                            ? 'border border-[var(--accent)] font-medium text-[var(--text)]'
                            : inCurrentMonth
                              ? 'text-[var(--text-muted)]'
                              : 'text-[var(--text-faint)]'
                    }`}
                >
                    {format(day, 'd')}
                </span>
                <button
                    type="button"
                    aria-label={`Tambah konten pada ${formatIndonesianDate(isoDate)}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        onAddAtDate(isoDate);
                    }}
                    className="hidden h-5 w-5 items-center justify-center rounded-[var(--r-xs)] text-[var(--text-faint)] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[var(--surface-active)] hover:text-[var(--text)] md:inline-flex"
                >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                </button>
            </div>

            <div className="hidden flex-col gap-1 md:flex">
                {visibleItems.map((item) => (
                    <DraggableChip
                        key={item.id}
                        content={item}
                        onSelect={onSelectContent}
                    />
                ))}
                {extraCount > 0 && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onShowAllDay(isoDate);
                        }}
                        className="px-1 text-left text-[12px] leading-4 text-[var(--text-muted)] hover:text-[var(--text)]"
                    >
                        +{extraCount} lagi
                    </button>
                )}
            </div>

            {dayContents.length > 0 && (
                <button
                    type="button"
                    aria-label={`${dayContents.length} konten pada ${formatIndonesianDate(isoDate)}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        onShowAllDay(isoDate);
                    }}
                    className="mt-auto flex flex-wrap gap-1 pt-1 md:hidden"
                >
                    {dayContents.slice(0, 4).map((item) => (
                        <span
                            key={item.id}
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: item.account.color }}
                        />
                    ))}
                </button>
            )}
        </div>
    );
}

export interface CalendarViewProps {
    activeMonth: string;
    contents: ContentItem[];
    unscheduledContents: ContentItem[];
    onChangeMonth: (month: string) => void;
    onAddAtDate: (isoDate: string) => void;
    onSelectContent: (content: ContentItem) => void;
    onRescheduleError: (message: string) => void;
}

export function CalendarView({
    activeMonth,
    contents,
    unscheduledContents,
    onChangeMonth,
    onAddAtDate,
    onSelectContent,
    onRescheduleError,
}: CalendarViewProps) {
    const [scheduledItems, setScheduledItems] = useState<ContentItem[]>(contents);
    const [unscheduledItems, setUnscheduledItems] =
        useState<ContentItem[]>(unscheduledContents);
    const [activeDragId, setActiveDragId] = useState<number | null>(null);
    const [dayModalDate, setDayModalDate] = useState<string | null>(null);

    const snapshotRef = useRef<{
        scheduled: ContentItem[];
        unscheduled: ContentItem[];
    }>({ scheduled: contents, unscheduled: unscheduledContents });

    useEffect(() => {
        setScheduledItems(contents);
    }, [contents]);

    useEffect(() => {
        setUnscheduledItems(unscheduledContents);
    }, [unscheduledContents]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 6 },
        }),
        useSensor(KeyboardSensor),
    );

    const monthDate = useMemo(
        () => parse(activeMonth, 'yyyy-MM', new Date()),
        [activeMonth],
    );

    const calendarDays = useMemo(() => {
        const start = startOfWeek(startOfMonth(monthDate), { weekStartsOn: 1 });
        const end = endOfWeek(endOfMonth(monthDate), { weekStartsOn: 1 });
        return eachDayOfInterval({ start, end });
    }, [monthDate]);

    const itemsByDate = useMemo(() => {
        const map: Record<string, ContentItem[]> = {};
        for (const item of scheduledItems) {
            if (!item.publishAt) {
                continue;
            }
            if (!map[item.publishAt]) {
                map[item.publishAt] = [];
            }
            map[item.publishAt].push(item);
        }
        return map;
    }, [scheduledItems]);

    const allItems = useMemo(
        () => [...scheduledItems, ...unscheduledItems],
        [scheduledItems, unscheduledItems],
    );

    const activeDragItem = useMemo(
        () => allItems.find((item) => item.id === activeDragId) ?? null,
        [allItems, activeDragId],
    );

    const monthHeading = useMemo(() => {
        const raw = format(monthDate, 'MMMM yyyy', { locale: idLocale });
        return raw.charAt(0).toUpperCase() + raw.slice(1);
    }, [monthDate]);

    const announcements: Announcements = {
        onDragStart({ active }) {
            const card = allItems.find((i) => i.id === Number(active.id));
            return card ? `Mengangkat konten ${card.title}.` : undefined;
        },
        onDragOver({ active, over }) {
            if (!over) {
                return undefined;
            }
            const card = allItems.find((i) => i.id === Number(active.id));
            return card
                ? `Konten ${card.title} berada di tanggal ${formatIndonesianDate(String(over.id))}.`
                : undefined;
        },
        onDragEnd({ active, over }) {
            if (!over) {
                return undefined;
            }
            const card = allItems.find((i) => i.id === Number(active.id));
            return card
                ? `Konten ${card.title} dijadwalkan pada ${formatIndonesianDate(String(over.id))}.`
                : undefined;
        },
        onDragCancel({ active }) {
            const card = allItems.find((i) => i.id === Number(active.id));
            return card ? `Penjadwalan ${card.title} dibatalkan.` : undefined;
        },
    };

    const handleDragStart = (event: DragStartEvent) => {
        snapshotRef.current = {
            scheduled: scheduledItems,
            unscheduled: unscheduledItems,
        };
        setActiveDragId(Number(event.active.id));
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveDragId(null);

        if (!over) {
            return;
        }

        const draggedId = Number(active.id);
        const targetDate = String(over.id);

        const fromScheduled = scheduledItems.find((i) => i.id === draggedId);
        const fromUnscheduled = unscheduledItems.find((i) => i.id === draggedId);
        const targetItem = fromScheduled ?? fromUnscheduled;

        if (!targetItem || targetItem.publishAt === targetDate) {
            return;
        }

        const previous = snapshotRef.current;
        const updatedItem: ContentItem = {
            ...targetItem,
            publishAt: targetDate,
        };

        if (fromUnscheduled) {
            setUnscheduledItems((prev) => prev.filter((i) => i.id !== draggedId));
            setScheduledItems((prev) => [...prev, updatedItem]);
        } else {
            setScheduledItems((prev) =>
                prev.map((i) => (i.id === draggedId ? updatedItem : i)),
            );
        }

        router.patch(
            `/contents/${draggedId}/reschedule`,
            { publish_at: targetDate },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => {
                    setScheduledItems(previous.scheduled);
                    setUnscheduledItems(previous.unscheduled);
                    onRescheduleError('Perubahan tanggal belum tersimpan.');
                },
            },
        );
    };

    const dayModalContents = dayModalDate ? (itemsByDate[dayModalDate] ?? []) : [];

    return (
        <DndContext
            sensors={sensors}
            accessibility={{ announcements }}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveDragId(null)}
        >
            <div className="flex flex-col gap-6 lg:flex-row">
                <div className="min-w-0 flex-1">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                            {monthHeading}
                        </h2>
                        <div className="flex items-center gap-1.5">
                            <IconButton
                                aria-label="Bulan sebelumnya"
                                variant="secondary"
                                onClick={() =>
                                    onChangeMonth(format(subMonths(monthDate, 1), 'yyyy-MM'))
                                }
                            >
                                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                            </IconButton>
                            <Button
                                variant="secondary"
                                onClick={() => onChangeMonth(format(new Date(), 'yyyy-MM'))}
                            >
                                Hari ini
                            </Button>
                            <IconButton
                                aria-label="Bulan berikutnya"
                                variant="secondary"
                                onClick={() =>
                                    onChangeMonth(format(addMonths(monthDate, 1), 'yyyy-MM'))
                                }
                            >
                                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                            </IconButton>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-[var(--r-md)] border-t border-l border-[var(--border)]">
                        <div className="grid grid-cols-7">
                            {WEEKDAYS.map((dayName) => (
                                <div
                                    key={dayName}
                                    className="border-r border-b border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-[12px] leading-4 font-normal text-[var(--text-muted)]"
                                >
                                    {dayName}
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
                                        dayContents={itemsByDate[isoDate] ?? []}
                                        onAddAtDate={onAddAtDate}
                                        onSelectContent={onSelectContent}
                                        onShowAllDay={setDayModalDate}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </div>

                <aside
                    aria-label="Belum dijadwalkan"
                    className="w-full shrink-0 lg:w-[240px]"
                >
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-[13px] leading-5 font-medium text-[var(--text)]">
                            Belum dijadwalkan
                        </h2>
                        <span className="tabular-nums text-[12px] text-[var(--text-muted)]">
                            {unscheduledItems.length}
                        </span>
                    </div>

                    <div className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3">
                        {unscheduledItems.length === 0 ? (
                            <p className="text-[12px] leading-4 text-[var(--text-muted)]">
                                Semua konten sudah punya tanggal.
                            </p>
                        ) : (
                            <div className="space-y-1.5">
                                {unscheduledItems.map((item) => (
                                    <DraggableChip
                                        key={item.id}
                                        content={item}
                                        onSelect={onSelectContent}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </aside>
            </div>

            <DragOverlay>
                {activeDragItem ? (
                    <div className="w-[180px]">
                        <CalendarChipContent content={activeDragItem} isDragging />
                    </div>
                ) : null}
            </DragOverlay>

            <Modal
                isOpen={dayModalDate !== null}
                onClose={() => setDayModalDate(null)}
                title={dayModalDate ? formatIndonesianDate(dayModalDate) : ''}
                footer={
                    dayModalDate ? (
                        <Button
                            variant="secondary"
                            onClick={() => {
                                const target = dayModalDate;
                                setDayModalDate(null);
                                onAddAtDate(target);
                            }}
                        >
                            Tambah konten
                        </Button>
                    ) : null
                }
            >
                <div className="space-y-1.5">
                    {dayModalContents.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                                setDayModalDate(null);
                                onSelectContent(item);
                            }}
                            className="block w-full text-left"
                        >
                            <CalendarChipContent content={item} />
                        </button>
                    ))}
                </div>
            </Modal>
        </DndContext>
    );
}
