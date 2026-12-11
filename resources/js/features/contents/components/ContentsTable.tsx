import { ArrowDown, ArrowUp, ExternalLink } from 'lucide-react';
import { AccountChip } from '@/Components/domain/AccountChip';
import { PillarChip } from '@/Components/domain/PillarChip';
import { StatusChip } from '@/Components/domain/StatusChip';
import type { ContentItem, ContentSortField, SortDirection } from '@/types/domain';
import { formatIndonesianDate } from '@/utils/date';
import { getAssetDomainLabel } from '@/utils/url';

interface ContentsTableProps {
    contents: ContentItem[];
    selectedContentId: number | null;
    sort: ContentSortField;
    direction: SortDirection;
    onSortChange: (field: ContentSortField) => void;
    onSelect: (content: ContentItem) => void;
}

const COLUMNS: Array<{ field: ContentSortField; label: string }> = [
    { field: 'title', label: 'Judul' },
    { field: 'account', label: 'Akun' },
    { field: 'format', label: 'Tipe' },
    { field: 'status', label: 'Status' },
    { field: 'publish_at', label: 'Tanggal tayang' },
    { field: 'pillar', label: 'Pilar' },
];

export function ContentsTable({
    contents,
    selectedContentId,
    sort,
    direction,
    onSortChange,
    onSelect,
}: ContentsTableProps) {
    return (
        <>
            {/* Mobile card list (< 768px) */}
            <div className="space-y-2.5 md:hidden">
                {contents.map((content) => {
                    const selected = selectedContentId === content.id;
                    return (
                        <button
                            key={content.id}
                            type="button"
                            onClick={() => onSelect(content)}
                            className={`glass flex w-full flex-col gap-2 rounded-[var(--r-lg)] p-4 text-left ${
                                selected ? 'is-selected' : ''
                            }`}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <span className="text-[14px] font-medium text-[var(--text)]">
                                    {content.title}
                                </span>
                                <StatusChip status={content.status} />
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <AccountChip
                                    name={content.account.name}
                                    platformLabel={content.account.platformLabel}
                                    color={content.account.color}
                                />
                                <span
                                    className={`tabular-nums text-[12px] ${
                                        content.isOverdue
                                            ? 'text-[var(--danger)]'
                                            : 'text-[var(--text-muted)]'
                                    }`}
                                >
                                    {content.publishAt
                                        ? formatIndonesianDate(content.publishAt)
                                        : 'Belum dijadwalkan'}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Desktop glass table */}
            <div className="glass hidden overflow-x-auto rounded-[var(--r-lg)] md:block">
            <table className="w-full min-w-[780px] border-collapse text-left text-[13px] leading-5">
                <thead>
                    <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                        {COLUMNS.map((col) => {
                            const active = sort === col.field;
                            return (
                                <th key={col.field} className="px-3 py-2.5 font-medium">
                                    <button
                                        type="button"
                                        onClick={() => onSortChange(col.field)}
                                        className="inline-flex items-center gap-1 hover:text-[var(--text)]"
                                    >
                                        <span>{col.label}</span>
                                        {active &&
                                            (direction === 'asc' ? (
                                                <ArrowUp className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                                            ) : (
                                                <ArrowDown className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                                            ))}
                                    </button>
                                </th>
                            );
                        })}
                        <th className="px-3 py-2.5 font-medium">Link</th>
                    </tr>
                </thead>
                <tbody>
                    {contents.map((content) => {
                        const isSelected = selectedContentId === content.id;
                        const links = [
                            { label: 'Referensi', url: content.referenceUrl },
                            { label: 'Brief', url: content.briefUrl },
                            { label: getAssetDomainLabel(content.designUrl ?? content.assetUrl ?? '') || 'Design', url: content.designUrl ?? content.assetUrl },
                        ].filter((item): item is { label: string; url: string } => Boolean(item.url));

                        return (
                            <tr
                                key={content.id}
                                onClick={() => onSelect(content)}
                                className={`h-[37px] cursor-pointer border-b border-[var(--border)] last:border-b-0 transition-colors duration-[var(--dur-fast)] ${
                                    isSelected
                                        ? 'bg-[var(--surface-active)]'
                                        : 'hover:bg-[var(--surface-hover)]'
                                }`}
                            >
                                <td className="max-w-[260px] truncate px-3 py-2 font-medium text-[var(--text)]">
                                    {content.title}
                                </td>
                                <td className="px-3 py-2">
                                    <AccountChip
                                        name={content.account.name}
                                        platformLabel={content.account.platformLabel}
                                        color={content.account.color}
                                    />
                                </td>
                                <td className="px-3 py-2 text-[var(--text-muted)]">
                                    {content.contentTypeLabel ?? content.formatLabel}
                                </td>
                                <td className="px-3 py-2">
                                    <StatusChip status={content.status} />
                                </td>
                                <td
                                    className={`px-3 py-2 tabular-nums ${
                                        content.isOverdue
                                            ? 'text-[var(--danger)]'
                                            : 'text-[var(--text-muted)]'
                                    }`}
                                >
                                    {content.publishAt
                                        ? formatIndonesianDate(content.publishAt)
                                        : '—'}
                                </td>
                                <td className="px-3 py-2">
                                    {content.pillar ? (
                                        <PillarChip
                                            name={content.pillar.name}
                                            color={content.pillar.color}
                                        />
                                    ) : (
                                        <span className="text-[var(--text-faint)]">—</span>
                                    )}
                                </td>
                                <td
                                    className="px-3 py-2"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {links.length === 0 ? (
                                        <span className="text-[var(--text-faint)]">—</span>
                                    ) : (
                                        <div className="flex items-center gap-1.5">
                                            {links.map((link) => (
                                                <a
                                                    key={`${content.id}-${link.label}`}
                                                    href={link.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title={`${link.label}: ${link.url}`}
                                                    aria-label={`${link.label} untuk ${content.title}`}
                                                    className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--r-xs)] text-[var(--text-muted)] hover:bg-[var(--surface-active)] hover:text-[var(--text)]"
                                                >
                                                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                                                </a>
                                            ))}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
        </>
    );
}
