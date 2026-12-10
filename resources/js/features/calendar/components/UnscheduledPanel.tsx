import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { CSSProperties } from 'react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { StatusChip } from '@/Components/domain/StatusChip';
import type { ContentItem } from '@/types/domain';

interface DraggableUnscheduledItemProps {
    content: ContentItem;
    isReadOnly: boolean;
    onSelect: (content: ContentItem) => void;
}

function DraggableUnscheduledItem({
    content,
    isReadOnly,
    onSelect,
}: DraggableUnscheduledItemProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: `unscheduled-${content.id}`,
        disabled: isReadOnly,
        data: { content },
    });

    const style: CSSProperties = {
        transform: CSS.Translate.toString(transform),
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => onSelect(content)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(content);
                }
            }}
            className={`cursor-pointer rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] p-2.5 text-left transition-colors duration-[var(--dur-fast)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] ${
                isDragging ? 'opacity-50' : ''
            }`}
        >
            <p className="truncate text-[13px] font-medium text-[var(--text)]">
                {content.title}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <AccountChip
                    name={content.account.name}
                    platformLabel={content.account.platformLabel}
                    color={content.account.color}
                />
                <StatusChip status={content.status} />
            </div>
        </div>
    );
}

interface UnscheduledPanelProps {
    contents: ContentItem[];
    isReadOnly: boolean;
    onSelect: (content: ContentItem) => void;
}

export function UnscheduledPanel({
    contents,
    isReadOnly,
    onSelect,
}: UnscheduledPanelProps) {
    return (
        <aside className="w-full shrink-0 rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-3 lg:w-[240px]">
            <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-[13px] font-semibold text-[var(--text)]">
                    Belum dijadwalkan
                </h2>
                <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
                    {contents.length}
                </span>
            </div>

            {contents.length === 0 ? (
                <p className="py-4 text-center text-[12px] text-[var(--text-muted)]">
                    Semua konten sudah memiliki tanggal tayang.
                </p>
            ) : (
                <div className="space-y-2">
                    {contents.map((content) => (
                        <DraggableUnscheduledItem
                            key={content.id}
                            content={content}
                            isReadOnly={isReadOnly}
                            onSelect={onSelect}
                        />
                    ))}
                </div>
            )}
        </aside>
    );
}
