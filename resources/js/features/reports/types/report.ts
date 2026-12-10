import type { PlatformValue } from '@/types/domain';

export interface ReportItem {
    id: number;
    accountId: number;
    account: {
        id: number;
        name: string;
        platform: PlatformValue;
        platformLabel: string;
        color: string;
    };
    contentId: number | null;
    pillarId: number | null;
    pillar: {
        id: number;
        name: string;
        color: string;
    } | null;
    title: string;
    postedDate: string;
    evaluation: string | null;
    impressions: number | null;
    reach: number | null;
    views: number | null;
    likes: number | null;
    comments: number | null;
    shares: number | null;
    saves: number | null;
    linkClicks: number | null;
    followerGain: number | null;
    interactions: number;
    engagementRate: number | null;
}

export interface PublishedContentOption {
    id: number;
    title: string;
    accountId: number;
    pillarId: number | null;
    postedDate: string | null;
    existingReportId: number | null;
}

export interface ReportSummary {
    totalReach: number;
    totalInteractions: number;
    avgEngagementRate: number | null;
    totalReports: number;
}
