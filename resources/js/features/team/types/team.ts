export interface TeamMemberItem {
    id: number;
    name: string;
    email: string;
    isActive: boolean;
    lastLoginAt: string | null;
    lastLoginLabel: string;
}

export interface TeamQuotaInfo {
    used: number;
    limit: number;
    canAdd: boolean;
    limitMessage: string;
}

export function generateRandomPassword(length = 12): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#';
    let out = '';
    for (let i = 0; i < length; i += 1) {
        out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
}
