import { ArrowDown, ArrowUp, ExternalLink } from 'lucide-react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { FormatLabel } from '@/Components/domain/FormatLabel';
import { PillarChip } from '@/Components/domain/PillarChip';
import { StatusChip } from '@/Components/domain/StatusChip';
import type {
    ContentItem,
    ContentSortField,
    SortDirection,
} from '@/types/domain';
import { formatIndonesianDate } from '@/utils/date';
import { getAssetDomainLabel } from '@/utils/url';

interface ColumnDef {
    key: ContentSortField | null;
    label: string;
    className: string;
}

const COLUMNS: ColumnDef[] = [
    { key: 'title', label: 'Judul', className: 'min-w-[260px]' },
    { key: 'account', label: 'Akun', className: 'w-[200px]' },
    { key: 'format', label: 'Format', className: 'w-[100px]' },
    { key: 'status', label: 'Status', className: 'w-[110px]' },
    { key: 'publish_at', label: 'Tanggal tayang', className: 'w-[150px]' },
    { key: 'pillar', label: 'Pilar', className: 'hidden w-[110px] xl:table-cell' },
    { key: null, label: 'Checklist', className: 'hidden w-[90px] xl:table-cell' },
    { key: null, label: 'Aset', className: 'w-[70px]' },
];

export interface TableViewProps {
    contents: ContentItem[];
    selectedContentId: number | null;
    sort: ContentSortField;
    direction: SortDirection;
    onSortChange: (field: ContentSortField) => void;
    onSelectContent: (content: ContentItem) => void;
}

export function TableView({
    contents,
    selectedContentId,
    sort,
    direction,
    onSortChange,
    onSelectContent,
}: TableViewProps) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-[var(--border)]">
                        {COLUMNS.map((col) => {
                            const isSortable = col.key !== null;
                            const isActive = col.key === sort;
                            const SortIcon =
                                isActive && direction === 'desc' ? ArrowDown : ArrowUp;

                            return (
                                <th
                                    key={col.label}
                                    scope="col"
                                    className={`sticky top-0 z-10 bg-[var(--bg)] py-2 pr-3 text-[12px] leading-4 font-normal text-[var(--text-muted)] ${col.className}`}
                                >
                                    {isSortable && col.key ? (
                                        <button
                                            type="button"
                                            onClick={() => onSortChange(col.key!)}
                                            className="group inline-flex items-center gap-1 rounded-[var(--r-xs)] hover:text-[var(--text)]"
                                        >
                                            <span>{col.label}</span>
                                            <SortIcon
                                                className={`h-3 w-3 transition-opacity ${
                                                    isActive
                                                        ? 'opacity-100 text-[var(--text)]'
                                                        : 'opacity-0 group-hover:opacity-60'
                                                }`}
                                                strokeWidth={1.5}
                                                aria-hidden="true"
                                            />
                                        </button>
                                    ) : (
                                        <span>{col.label}</span>
                                    )}
                                </th>
                            );
                        })}
                    </tr>
                </thead>
                <tbody>
                    {contents.map((content) => {
                        const isSelected = selectedContentId === content.id;

                        return (
                            <tr
                                key={content.id}
                                tabIndex={0}
                                onClick={() => onSelectContent(content)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        onSelectContent(content);
                                    }
                                }}
                                aria-selected={isSelected}
                                className={`h-[37px] cursor-pointer border-b border-[var(--border)] text-[13px] leading-5 transition-colors duration-[var(--dur-fast)] ${
                                    isSelected
                                        ? 'bg-[var(--surface-active)]'
                                        : 'hover:bg-[var(--surface-hover)]'
                                }`}
                            >
                                <td className="py-1.5 pr-3 font-medium text-[var(--text)]">
                                    <span className="line-clamp-1">{content.title}</span>
                                </td>
                                <td className="py-1.5 pr-3">
                                    <AccountChip
                                        name={content.account.name}
                                        platformLabel={content.account.platformLabel}
                                        color={content.account.color}
                                    />
                                </td>
                                <td className="py-1.5 pr-3">
                                    <FormatLabel format={content.format} />
                                </td>
                                <td className="py-1.5 pr-3">
                                    <StatusChip status={content.status} />
                                </td>
                                <td
                                    className={`tabular-nums py-1.5 pr-3 whitespace-nowrap ${
                                        content.publishAt === null
                                            ? 'text-[var(--text-faint)]'
                                            : content.isOverdue
                                              ? 'text-[var(--danger)]'
                                              : 'text-[var(--text-muted)]'
                                    }`}
                                >
                                    {formatIndonesianDate(content.publishAt)}
                                </td>
                                <td className="hidden py-1.5 pr-3 xl:table-cell">
                                    {content.pillar ? (
                                        <PillarChip
                                            name={content.pillar.name}
                                            color={content.pillar.color}
                                        />
                                    ) : (
                                        <span className="text-[var(--text-faint)]">—</span>
                                    )}
                                </td>
                                <td className="tabular-nums hidden py-1.5 pr-3 xl:table-cell">
                                    {content.checklistTotal > 0 ? (
                                        <span
                                            className={
                                                content.checklistDone >= content.checklistTotal
                                                    ? 'text-[var(--status-published-fg)]'
                                                    : 'text-[var(--text-muted)]'
                                            }
                                        >
                                            {content.checklistDone}/{content.checklistTotal}
                                        </span>
                                    ) : (
                                        <span className="text-[var(--text-faint)]">—</span>
                                    )}
                                </td>
                                <td className="py-1.5 pr-3">
                                    {content.assetUrl ? (
                                        <a
                                            href={content.assetUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(e) => e.stopPropagation()}
                                            title={getAssetDomainLabel(content.assetUrl)}
                                            aria-label={`Buka aset di ${getAssetDomainLabel(content.assetUrl)}`}
                                            className="inline-flex h-6 items-center gap-1 rounded-[var(--r-xs)] px-1 text-[12px] text-[var(--text-muted)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--surface-active)] hover:text-[var(--text)]"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                            <span>{getAssetDomainLabel(content.assetUrl)}</span>
                                        </a>
                                    ) : (
                                        <span className="text-[var(--text-faint)]">—</span>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
