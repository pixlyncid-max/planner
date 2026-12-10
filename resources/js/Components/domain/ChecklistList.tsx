import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
    SortableContext,
    arrayMove,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { router } from '@inertiajs/react';
import { Check, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { IconButton } from '@/Components/ui/IconButton';
import type { ChecklistItemData } from '@/types/domain';

interface SortableChecklistRowProps {
    item: ChecklistItemData;
    onToggle: (item: ChecklistItemData) => void;
    onRename: (item: ChecklistItemData, nextLabel: string) => void;
    onDelete: (item: ChecklistItemData) => void;
}

function SortableChecklistRow({
    item,
    onToggle,
    onRename,
    onDelete,
}: SortableChecklistRowProps) {
    const [editing, setEditing] = useState(false);
    const [draftLabel, setDraftLabel] = useState(item.label);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: item.id });

    const style: CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    useEffect(() => {
        setDraftLabel(item.label);
    }, [item.label]);

    const commitRename = () => {
        setEditing(false);
        const trimmed = draftLabel.trim();
        if (trimmed === '' || trimmed === item.label) {
            setDraftLabel(item.label);
            return;
        }
        onRename(item, trimmed);
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`group flex items-center gap-2 rounded-[var(--r-sm)] px-1.5 py-1 transition-colors duration-[var(--dur-fast)] hover:bg-[var(--bg)] ${
                isDragging ? 'bg-[var(--surface-hover)] opacity-80' : ''
            }`}
        >
            <button
                type="button"
                aria-label={`Urutkan ${item.label}`}
                {...attributes}
                {...listeners}
                className="cursor-grab touch-none text-[var(--text-faint)] opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 focus-visible:opacity-100 active:cursor-grabbing"
            >
                <GripVertical className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>

            <button
                type="button"
                role="checkbox"
                aria-checked={item.isDone}
                aria-label={item.label}
                onClick={() => onToggle(item)}
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[var(--r-xs)] border transition-colors duration-[var(--dur-fast)] ${
                    item.isDone
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]'
                        : 'border-[var(--border-strong)] bg-transparent hover:border-[var(--text-muted)]'
                }`}
            >
                {item.isDone && <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />}
            </button>

            {editing ? (
                <input
                    type="text"
                    value={draftLabel}
                    onChange={(e) => setDraftLabel(e.target.value)}
                    onBlur={commitRename}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            commitRename();
                        } else if (e.key === 'Escape') {
                            setDraftLabel(item.label);
                            setEditing(false);
                        }
                    }}
                    autoFocus
                    aria-label="Edit teks checklist"
                    maxLength={160}
                    className="h-6 min-w-0 flex-1 rounded-[var(--r-xs)] border border-[var(--border-strong)] bg-[var(--bg)] px-1.5 text-[13px] text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                />
            ) : (
                <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className={`min-w-0 flex-1 truncate text-left text-[13px] leading-5 ${
                        item.isDone
                            ? 'text-[var(--text-muted)] line-through'
                            : 'text-[var(--text)]'
                    }`}
                >
                    {item.label}
                </button>
            )}

            <IconButton
                aria-label={`Hapus ${item.label}`}
                onClick={() => onDelete(item)}
                className="h-6 w-6 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 focus-visible:opacity-100"
            >
                <Trash2 className="h-3.5 w-3.5 text-[var(--text-muted)] hover:text-[var(--danger)]" strokeWidth={1.5} />
            </IconButton>
        </div>
    );
}

export interface ChecklistListProps {
    contentId: number;
    initialItems: ChecklistItemData[];
}

export function ChecklistList({ contentId, initialItems }: ChecklistListProps) {
    const [items, setItems] = useState<ChecklistItemData[]>(initialItems);
    const [newLabel, setNewLabel] = useState('');
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        setItems(initialItems);
    }, [initialItems]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 4 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const doneCount = items.filter((item) => item.isDone).length;

    const handleToggle = (item: ChecklistItemData) => {
        const previous = items;
        const nextDone = !item.isDone;

        setItems((prev) =>
            prev.map((i) => (i.id === item.id ? { ...i, isDone: nextDone } : i)),
        );

        router.patch(
            `/contents/${contentId}/checklist/${item.id}`,
            { is_done: nextDone },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => setItems(previous),
            },
        );
    };

    const handleRename = (item: ChecklistItemData, nextLabel: string) => {
        const previous = items;

        setItems((prev) =>
            prev.map((i) => (i.id === item.id ? { ...i, label: nextLabel } : i)),
        );

        router.patch(
            `/contents/${contentId}/checklist/${item.id}`,
            { label: nextLabel },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => setItems(previous),
            },
        );
    };

    const handleDelete = (item: ChecklistItemData) => {
        const previous = items;
        setItems((prev) => prev.filter((i) => i.id !== item.id));

        router.delete(`/contents/${contentId}/checklist/${item.id}`, {
            preserveScroll: true,
            preserveState: true,
            onError: () => setItems(previous),
        });
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) {
            return;
        }

        const oldIndex = items.findIndex((i) => i.id === Number(active.id));
        const newIndex = items.findIndex((i) => i.id === Number(over.id));
        if (oldIndex === -1 || newIndex === -1) {
            return;
        }

        const previous = items;
        const reordered = arrayMove(items, oldIndex, newIndex).map((item, idx) => ({
            ...item,
            sortOrder: idx + 1,
        }));
        setItems(reordered);

        router.patch(
            `/contents/${contentId}/checklist/reorder`,
            { ids: reordered.map((i) => i.id) },
            {
                preserveScroll: true,
                preserveState: true,
                onError: () => setItems(previous),
            },
        );
    };

    const handleAdd = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmed = newLabel.trim();
        if (trimmed === '') {
            return;
        }

        setAdding(true);
        router.post(
            `/contents/${contentId}/checklist`,
            { label: trimmed },
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setAdding(false),
                onSuccess: () => setNewLabel(''),
            },
        );
    };

    return (
        <div>
            <div className="mb-2 flex items-center justify-between">
                <span className="text-[13px] font-medium text-[var(--text-muted)]">
                    Checklist
                </span>
                <span className="tabular-nums text-[12px] text-[var(--text-muted)]">
                    {doneCount}/{items.length}
                </span>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={items.map((i) => i.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-0.5">
                        {items.map((item) => (
                            <SortableChecklistRow
                                key={item.id}
                                item={item}
                                onToggle={handleToggle}
                                onRename={handleRename}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>

            <form onSubmit={handleAdd} className="mt-2 flex items-center gap-2 px-1.5">
                <Plus className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" strokeWidth={1.5} aria-hidden="true" />
                <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Tambah item"
                    aria-label="Tambah item checklist"
                    maxLength={160}
                    disabled={adding}
                    className="h-7 min-w-0 flex-1 rounded-[var(--r-xs)] border border-transparent bg-transparent px-1.5 text-[13px] text-[var(--text)] placeholder:text-[var(--text-faint)] hover:border-[var(--border)] focus:border-[var(--border-strong)] focus:bg-[var(--bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                />
            </form>
        </div>
    );
}
