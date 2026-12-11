export type EffectiveTokenStatus = 'available' | 'redeemed' | 'revoked' | 'expired';

export interface AdminTokenItem {
    id: number;
    code: string;
    planName: string;
    planCode: string | null;
    billingCycle: 'monthly' | 'yearly';
    billingCycleLabel: string;
    quantity: number;
    months: number;
    extraMemberPacks: number;
    label: string | null;
    batchRef: string | null;
    validUntil: string | null;
    validUntilLabel: string | null;
    status: 'available' | 'redeemed' | 'revoked';
    effectiveStatus: EffectiveTokenStatus;
    effectiveStatusLabel: string;
    canRevoke: boolean;
    redeemedAtLabel: string | null;
    redeemedBy: {
        id: number;
        name: string;
        email: string;
    } | null;
    revokeReason: string | null;
    hasPaidPayment: boolean;
    paymentTotal: number | null;
    shareMessage: string;
}

export interface TokenStats {
    available: number;
    expired: number;
    redeemed: number;
    revoked: number;
}
