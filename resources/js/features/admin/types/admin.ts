export type AdminTabKey =
    | 'users'
    | 'tokens'
    | 'payments'
    | 'plans'
    | 'coupons'
    | 'summary'
    | 'announcements'
    | 'activity-logs'
    | 'settings';

export type SubscriptionStateStatus =
    | 'active'
    | 'expiring_soon'
    | 'grace'
    | 'expired'
    | 'suspended';

export interface AdminPlanPriceItem {
    id: number;
    billingCycle: 'monthly' | 'yearly';
    billingCycleLabel: string;
    price: number;
    memberPackPrice: number;
    isActive: boolean;
}

export interface AdminPlanItem {
    id: number;
    code: 'starter' | 'pro';
    name: string;
    description: string | null;
    maxAccounts: number;
    maxContents: number;
    includedMembers: number;
    canAddMembers: boolean;
    memberPackSize: number;
    isActive: boolean;
    workspacesCount: number;
    prices: AdminPlanPriceItem[];
}

export interface PaymentMethodOption {
    value: 'transfer' | 'qris' | 'cash' | 'other';
    label: string;
}

export interface AdminCustomerItem {
    id: number;
    workspaceId: number | null;
    name: string;
    username?: string;
    email: string;
    planId: number | null;
    planCode: 'starter' | 'pro';
    planName: string;
    canAddMembers: boolean;
    extraMemberPacks: number;
    subscriptionPlan: 'monthly' | 'yearly';
    subscriptionPlanLabel: string;
    subscriptionEndsAt: string | null;
    status: SubscriptionStateStatus;
    statusLabel: string;
    daysRemaining: number | null;
    notes: string;
    isActive: boolean;
    hasActiveSubscription: boolean;
    accountsCount: number;
    contentsCount: number;
    membersCount: number;
}

export interface AdminPaymentItem {
    id: number;
    workspaceId: number;
    workspaceName: string;
    planId: number;
    planName: string;
    planCode: 'starter' | 'pro';
    billingCycle: 'monthly' | 'yearly';
    billingCycleLabel: string;
    quantity: number;
    months: number;
    baseAmount: number;
    memberPacks: number;
    memberAmount: number;
    discountAmount: number;
    totalAmount: number;
    isComplimentary: boolean;
    method: 'transfer' | 'qris' | 'cash' | 'other';
    methodLabel: string;
    paidAt: string;
    status: 'paid' | 'void';
    statusLabel: string;
    note: string | null;
    hasProof: boolean;
    proofUrl: string | null;
    recorderName: string;
    voidedAt: string | null;
    voidReason: string | null;
    periodStartsOn: string | null;
    periodEndsOn: string | null;
}

export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}
