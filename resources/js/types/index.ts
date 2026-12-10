import type { SidebarAccount } from './domain';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'owner' | 'member' | 'user';
    themePreference?: ThemePreference;
}

export interface SubscriptionStatus {
    plan: 'monthly' | 'yearly' | null;
    planLabel: string;
    endsAt: string | null;
    endsAtLabel: string | null;
    isActive: boolean;
    isReadOnly: boolean;
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
    deletedContentId?: number | null;
    toggledTask?: { id: number; previousStatus: string } | null;
}

export interface BackupStatus {
    lastBackupLabel: string | null;
    needsReminder: boolean;
}

export interface PageProps {
    [key: string]: unknown;
    auth: {
        user: AuthUser | null;
    };
    subscription?: SubscriptionStatus | null;
    accounts: SidebarAccount[];
    totalContentCount: number;
    flash?: FlashMessages;
    backupStatus?: BackupStatus | null;
}
