import type { SidebarAccount } from './domain';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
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
    accounts: SidebarAccount[];
    totalContentCount: number;
    flash?: FlashMessages;
    backupStatus?: BackupStatus | null;
}
