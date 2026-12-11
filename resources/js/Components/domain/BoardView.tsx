import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    PointerSensor,
    closestCorners,
    pointerWithin,
    useDroppable,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type {
    Announcements,
    CollisionDetection,
    DragEndEvent,
    DragOverEvent,
    DragStartEvent,
} from '@dnd-kit/core';
import {
    SortableContext,
    arrayMove,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ContentCard } from '@/Components/domain/ContentCard';
import { getStatusColor } from '@/Components/domain/StatusChip';
import { PixelIcon } from '@/Components/pixel/PixelIcon';
import type { PixelIconName } from '@/Components/pixel/PixelIcon';
import { IconButton } from '@/Components/ui/IconButton';
import type { ContentItem, ContentStatusValue } from '@/types/domain';

interface BoardColumnDef {
    status: ContentStatusValue;
    label: string;
}

const BOARD_COLUMNS: BoardColumnDef[] = [
    { status: 'idea', label: 'Ide' },
    { status: 'production', label: 'Produksi' },
    { status: 'review', label: 'Review' },
    { status: 'scheduled', label: 'Terjadwal' },
    { status: 'published', label: 'Terbit' },
];

const STATUS_LABELS: Record<ContentStatusValue, string> = {
    idea: 'Ide',
    production: 'Produksi',
    review: 'Review',
    scheduled: 'Terjadwal',
    published: 'Terbit',
};

const STATUS_PIXEL_ICON: Record<ContentStatusValue, PixelIconName> = {
    idea: 'status-idea',
    production: 'status-production',
    review: 'status-review',
    scheduled: 'status-scheduled',
    published: 'status-published',
};

function isColumnId(id: string | number): id is ContentStatusValue {
    return typeof id === 'string' && id in STATUS_LABELS;
}

interface SortableCardProps {
    content: ContentItem;
    onSelect: (content: ContentItem) => void;
}

function SortableCard({ content, onSelect }: SortableCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: content.id });

    const style: CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none active:cursor-grabbing focus-visible:rounded-[var(--r-md)]"
        >
            <ContentCard
                content={content}
                isGhost={isDragging}
                onClick={() => onSelect(content)}
            />
        </div>
    );
}

interface BoardColumnProps {
    column: BoardColumnDef;
    items: ContentItem[];
    isDropTarget: boolean;
    onAddContent: (status: ContentStatusValue) => void;
    onSelectContent: (content: ContentItem) => void;
}

function BoardColumn({
    column,
    items,
    isDropTarget,
    onAddContent,
    onSelectContent,
}: BoardColumnProps) {
    const { setNodeRef } = useDroppable({ id: column.status });

    return (
        <section
            aria-label={`Kolom ${column.label}`}
            className="flex w-[85vw] shrink-0 snap-start flex-col md:w-[280px] md:snap-align-none"
        >
            <header className="mb-2.5 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                    <PixelIcon name={STATUS_PIXEL_ICON[column.status]} size={24} />
                    <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: getStatusColor(column.status) }}
                        aria-hidden="true"
                    />
                    <h2 className="text-[13px] leading-5 font-medium text-[var(--text)]">
                        {column.label}
                    </h2>
                    <span className="tabular-nums text-[12px] text-[var(--text-muted)]">
                        {items.length}
                    </span>
                </div>
                <IconButton
                    aria-label={`Tambah konten ke ${column.label}`}
                    onClick={() => onAddContent(column.status)}
                    className="h-7 w-7"
                >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                </IconButton>
            </header>

            <SortableContext
                items={items.map((item) => item.id)}
                strategy={verticalListSortingStrategy}
            >
                <div
                    ref={setNodeRef}
                    className={`flex min-h-[420px] flex-1 flex-col gap-2 rounded-[var(--r-md)] p-1.5 transition-colors duration-[var(--dur-fast)] ${
                        isDropTarget
                            ? 'border border-dashed border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--surface)_50%,transparent)]'
                            : 'border border-transparent'
                    }`}
                >
                    {items.map((item) => (
                        <SortableCard
                            key={item.id}
                            content={item}
                            onSelect={onSelectContent}
                        />
                    ))}
                </div>
            </SortableContext>
        </section>
    );
}

export interface BoardViewProps {
    contents: ContentItem[];
    onSelectContent: (content: ContentItem) => void;
    onAddWithStatus: (status: ContentStatusValue) => void;
    onMoveError: (message: string) => void;
}

export function BoardView({
    contents,
    onSelectContent,
    onAddWithStatus,
    onMoveError,
}: BoardViewProps) {
    const [items, setItems] = useState<ContentItem[]>(contents);
    const [activeId, setActiveId] = useState<number | null>(null);
    const [overColumn, setOverColumn] = useState<ContentStatusValue | null>(null);
    const snapshotRef = useRef<ContentItem[]>(contents);

    useEffect(() => {
        setItems(contents);
    }, [contents]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 6 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const grouped = useMemo(() => {
        const map: Record<ContentStatusValue, ContentItem[]> = {
            idea: [],
            production: [],
            review: [],
            scheduled: [],
            published: [],
        };

        for (const item of items) {
            map[item.status].push(item);
        }

        for (const key of Object.keys(map) as ContentStatusValue[]) {
            map[key].sort((a, b) => a.boardPosition - b.boardPosition || a.id - b.id);
        }

        return map;
    }, [items]);

    const activeItem = useMemo(
        () => items.find((item) => item.id === activeId) ?? null,
        [items, activeId],
    );

    const findColumnOfItem = (id: string | number): ContentStatusValue | null => {
        if (isColumnId(id)) {
            return id;
        }

        const found = items.find((item) => item.id === Number(id));
        return found ? found.status : null;
    };

    const announcements: Announcements = {
        onDragStart({ active }) {
            const card = items.find((item) => item.id === Number(active.id));
            return card ? `Mengangkat kartu ${card.title}.` : undefined;
        },
        onDragOver({ active, over }) {
            if (!over) {
                return undefined;
            }
            const card = items.find((item) => item.id === Number(active.id));
            const col = findColumnOfItem(over.id);
            if (!card || !col) {
                return undefined;
            }
            return `Kartu ${card.title} berada di kolom ${STATUS_LABELS[col]}.`;
        },
        onDragEnd({ active, over }) {
            const card = items.find((item) => item.id === Number(active.id));
            const col = over ? findColumnOfItem(over.id) : null;
            if (!card || !col) {
                return undefined;
            }
            return `Kartu ${card.title} diletakkan di kolom ${STATUS_LABELS[col]}.`;
        },
        onDragCancel({ active }) {
            const card = items.find((item) => item.id === Number(active.id));
            return card ? `Penggeseran kartu ${card.title} dibatalkan.` : undefined;
        },
    };

    const collisionDetection: CollisionDetection = (args) => {
        const pointerCollisions = pointerWithin(args);
        if (pointerCollisions.length > 0) {
            return pointerCollisions;
        }
        return closestCorners(args);
    };

    const handleDragStart = (event: DragStartEvent) => {
        snapshotRef.current = items;
        setActiveId(Number(event.active.id));
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) {
            setOverColumn(null);
            return;
        }

        const activeCol = findColumnOfItem(active.id);
        const targetCol = findColumnOfItem(over.id);
        setOverColumn(targetCol);

        if (!activeCol || !targetCol || activeCol === targetCol) {
            return;
        }

        setItems((prev) => {
            const targetList = prev
                .filter((i) => i.status === targetCol)
                .sort((a, b) => a.boardPosition - b.boardPosition);

            const overIndex = isColumnId(over.id)
                ? targetList.length
                : targetList.findIndex((i) => i.id === Number(over.id));

            const insertIndex = overIndex >= 0 ? overIndex : targetList.length;

            return prev.map((item) => {
                if (item.id === Number(active.id)) {
                    return {
                        ...item,
                        status: targetCol,
                        boardPosition: insertIndex + 1,
                    };
                }
                return item;
            });
        });
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);
        setOverColumn(null);

        if (!over) {
            setItems(snapshotRef.current);
            return;
        }

        const draggedId = Number(active.id);
        const targetCol = findColumnOfItem(over.id);

        if (!targetCol) {
            setItems(snapshotRef.current);
            return;
        }

        const columnItems = grouped[targetCol];
        const existsInTarget = columnItems.some((item) => item.id === draggedId);
        const draggedItem = items.find((item) => item.id === draggedId);

        if (!draggedItem) {
            setItems(snapshotRef.current);
            return;
        }

        let reordered: ContentItem[];
        if (existsInTarget) {
            const oldIndex = columnItems.findIndex((item) => item.id === draggedId);
            const newIndex = isColumnId(over.id)
                ? columnItems.length - 1
                : columnItems.findIndex((item) => item.id === Number(over.id));

            reordered =
                oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex
                    ? arrayMove(columnItems, oldIndex, newIndex)
                    : columnItems;
        } else {
            const insertIndex = isColumnId(over.id)
                ? columnItems.length
                : columnItems.findIndex((item) => item.id === Number(over.id));
            const safeIndex = insertIndex >= 0 ? insertIndex : columnItems.length;
            reordered = [
                ...columnItems.slice(0, safeIndex),
                { ...draggedItem, status: targetCol },
                ...columnItems.slice(safeIndex),
            ];
        }

        const targetPosition = Math.max(
            1,
            reordered.findIndex((item) => item.id === draggedId) + 1,
        );

        const updatedColumn = reordered.map((item, idx) => ({
            ...item,
            status: targetCol,
            boardPosition: idx + 1,
        }));

        const previous = snapshotRef.current;
        const originalItem = previous.find((item) => item.id === draggedId);

        if (
            originalItem &&
            originalItem.status === targetCol &&
            originalItem.boardPosition === targetPosition
        ) {
            return;
        }

        setItems((prev) =>
            prev.map((item) => {
                const updated = updatedColumn.find((u) => u.id === item.id);
                return updated ?? item;
            }),
        );

        router.patch(
            `/contents/${draggedId}/move`,
            {
                status: targetCol,
                board_position: targetPosition,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onError: (errors) => {
                    setItems(previous);
                    const message =
                        errors.status ??
                        errors.board_position ??
                        'Perpindahan status ditolak.';
                    onMoveError(message);
                },
            },
        );
    };

    const handleDragCancel = () => {
        setActiveId(null);
        setOverColumn(null);
        setItems(snapshotRef.current);
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={collisionDetection}
            accessibility={{ announcements }}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
        >
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 md:snap-none">
                {BOARD_COLUMNS.map((column) => (
                    <BoardColumn
                        key={column.status}
                        column={column}
                        items={grouped[column.status]}
                        isDropTarget={overColumn === column.status && activeItem !== null}
                        onAddContent={onAddWithStatus}
                        onSelectContent={onSelectContent}
                    />
                ))}
            </div>

            <DragOverlay>
                {activeItem ? <ContentCard content={activeItem} isDragging /> : null}
            </DragOverlay>
        </DndContext>
    );
}
