import { AccountChip } from '@/Components/domain/AccountChip';
import { FormatLabel } from '@/Components/domain/FormatLabel';
import { ProgressBar } from '@/Components/ui/ProgressBar';
import type { ContentItem } from '@/types/domain';
import { formatShortIndonesianDate } from '@/utils/date';

export interface ContentCardProps {
    content: ContentItem;
    isDragging?: boolean;
    isGhost?: boolean;
    onClick?: () => void;
}

export function ContentCard({
    content,
    isDragging = false,
    isGhost = false,
    onClick,
}: ContentCardProps) {
    const hasChecklist = content.checklistTotal > 0;
    const isChecklistComplete =
        hasChecklist && content.checklistDone >= content.checklistTotal;

    if (isGhost) {
        return (
            <div
                className="rounded-[var(--r-md)] border border-dashed border-[var(--border)] bg-transparent p-3 opacity-40"
                aria-hidden="true"
            >
                <div className="invisible">
                    <p className="line-clamp-2 text-[13px] leading-[18px] font-medium">
                        {content.title}
                    </p>
                    <div className="mt-2 h-5" />
                    <div className="mt-2 h-4" />
                </div>
            </div>
        );
    }

    return (
        <div
            onClick={onClick}
            className={`rounded-[var(--r-md)] border bg-[var(--surface)] p-3 text-left transition-colors duration-[var(--dur-fast)] ${
                onClick ? 'cursor-pointer' : ''
            } ${
                isDragging
                    ? 'border-[var(--border-strong)] shadow-[var(--shadow-floating)]'
                    : 'border-[var(--border)] hover:border-[var(--border-strong)]'
            }`}
        >
            <p className="line-clamp-2 text-[13px] leading-[18px] font-medium text-[var(--text)]">
                {content.title}
            </p>

            <div className="mt-2">
                <AccountChip
                    name={content.account.name}
                    platformLabel={content.account.platformLabel}
                    color={content.account.color}
                />
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
                <FormatLabel format={content.format} />
                {content.publishAt && (
                    <span
                        className={`tabular-nums text-[12px] leading-4 ${
                            content.isOverdue
                                ? 'text-[var(--danger)]'
                                : 'text-[var(--text-muted)]'
                        }`}
                    >
                        {formatShortIndonesianDate(content.publishAt)}
                    </span>
                )}
            </div>

            {hasChecklist && (
                <div className="mt-2.5 flex items-center gap-2">
                    <ProgressBar
                        value={content.checklistDone}
                        max={content.checklistTotal}
                        color={isChecklistComplete ? 'var(--success)' : 'var(--text-muted)'}
                        label={`Progres checklist ${content.title}`}
                        className="flex-1"
                    />
                    <span
                        className={`tabular-nums text-[11px] leading-4 ${
                            isChecklistComplete
                                ? 'text-[var(--status-published-fg)]'
                                : 'text-[var(--text-muted)]'
                        }`}
                    >
                        {content.checklistDone}/{content.checklistTotal}
                    </span>
                </div>
            )}
        </div>
    );
}
