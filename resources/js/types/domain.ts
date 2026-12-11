export type ContentStatusValue =
    | 'idea'
    | 'production'
    | 'review'
    | 'scheduled'
    | 'published';

export type ContentFormatValue =
    | 'reels'
    | 'carousel'
    | 'feed'
    | 'story'
    | 'video'
    | 'thread';

export type PlatformValue =
    | 'instagram'
    | 'tiktok'
    | 'linkedin'
    | 'facebook'
    | 'youtube'
    | 'x'
    | 'threads';

export type PlannerView = 'table' | 'board' | 'calendar';

export type ContentSortField =
    | 'title'
    | 'account'
    | 'format'
    | 'status'
    | 'publish_at'
    | 'pillar';

export type SortDirection = 'asc' | 'desc';

export interface SidebarAccount {
    id: number;
    name: string;
    platform: PlatformValue;
    platformLabel: string;
    color: string;
    weeklyTarget: number;
    monthlyTarget?: number;
    weeklyCount: number;
    contentCount: number;
}

export interface StatusSummary {
    status: ContentStatusValue;
    label: string;
    count: number;
}

export interface PillarItem {
    id: number;
    name: string;
    color: string;
}

export interface ChecklistItemData {
    id: number;
    label: string;
    isDone: boolean;
    sortOrder: number;
}

export interface ChecklistTemplateItem {
    id: number;
    format: ContentFormatValue;
    label: string;
    sortOrder: number;
}

export interface ContentItem {
    id: number;
    title: string;
    accountId: number;
    platform?: PlatformValue;
    platformLabel?: string;
    account: {
        id: number;
        name: string;
        platform: PlatformValue;
        platformLabel: string;
        color: string;
    };
    pillarId: number | null;
    pillar: PillarItem | null;
    format: ContentFormatValue;
    formatLabel: string;
    contentType?: ContentFormatValue;
    contentTypeLabel?: string;
    status: ContentStatusValue;
    statusLabel: string;
    publishAt: string | null;
    publishDate?: string | null;
    isOverdue: boolean;
    referenceUrl?: string | null;
    briefUrl?: string | null;
    designUrl?: string | null;
    hookText?: string | null;
    bodyCopy?: string | null;
    caption: string | null;
    productionNotes: string | null;
    assetUrl: string | null;
    boardPosition: number;
    createdByName?: string | null;
    checklistTotal: number;
    checklistDone: number;
    checklistItems?: ChecklistItemData[];
}
