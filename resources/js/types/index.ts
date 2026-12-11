import type { SidebarAccount } from './domain';

export type ThemePreference = 'system' | 'light' | 'dark';
export type EffectsPreference = 'full' | 'lite';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'owner' | 'member' | 'user';
    themePreference?: ThemePreference;
    effectsPreference?: EffectsPreference;
}

export interface SubscriptionStatus {
    status: 'active' | 'expiring_soon' | 'grace' | 'expired' | 'suspended';
    statusLabel: string;
    plan: 'monthly' | 'yearly' | null;
    planCode?: 'starter' | 'pro' | null;
    planName?: string;
    planLabel: string;
    endsAt: string | null;
    endsAtLabel: string | null;
    daysLeft: number | null;
    isExpiringSoon: boolean;
    isGrace: boolean;
    isActive: boolean;
    isReadOnly: boolean;
    canManageTeam?: boolean;
    adminContact?: {
        whatsapp: string;
        email: string;
    };
}

export interface NotificationEntry {
    id: string;
    kind: string;
    title: string;
    body: string;
    readAt: string | null;
    relativeTime: string;
}

export interface NotificationsShared {
    unreadCount: number;
    latest: NotificationEntry[];
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
    status?: string | null;
    deletedContentId?: number | null;
    toggledTask?: { id: number; previousStatus: string } | null;
}

export interface BackupStatus {
    lastBackupLabel: string | null;
    needsReminder: boolean;
}

export interface ImportantAnnouncementBanner {
    id: number;
    title: string;
    body: string;
}

export interface PopupAnnouncement {
    id: number;
    title: string;
    body: string;
    level: 'info' | 'important';
    levelLabel: string;
}

export interface ImpersonationShared {
    adminName: string;
    targetName: string;
    workspaceName: string;
    mode: 'read_only' | 'can_edit';
    modeLabel: string;
    reason: string;
    remainingMinutes: number;
}

export interface PageProps {
    [key: string]: unknown;
    auth: {
        user: AuthUser | null;
    };
    impersonation?: ImpersonationShared | null;
    subscription?: SubscriptionStatus | null;
    importantAnnouncements?: ImportantAnnouncementBanner[];
    popupAnnouncements?: PopupAnnouncement[];
    notifications?: NotificationsShared;
    accounts: SidebarAccount[];
    totalContentCount: number;
    flash?: FlashMessages;
    backupStatus?: BackupStatus | null;
    androidApp?: {
        available: boolean;
        downloadUrl: string;
    };
}
