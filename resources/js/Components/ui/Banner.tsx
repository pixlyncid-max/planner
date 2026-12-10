import { Clock, Info, Lock, ShieldAlert, X } from 'lucide-react';
import type { ReactNode } from 'react';

export type BannerVariant = 'warning' | 'readonly' | 'info' | 'impersonate';

export interface BannerProps {
    variant: BannerVariant;
    message: string;
    action?: ReactNode;
    onDismiss?: () => void;
}

const VARIANT_STYLES: Record<BannerVariant, string> = {
    warning:
        'border-b border-[color-mix(in_srgb,var(--warning)_30%,var(--border))] bg-[color-mix(in_srgb,var(--warning)_14%,var(--surface))] text-[var(--text)]',
    readonly:
        'border-b border-[var(--border)] bg-[var(--surface-hover)] text-[var(--text)]',
    info:
        'border-b border-[color-mix(in_srgb,var(--accent)_28%,var(--border))] bg-[color-mix(in_srgb,var(--accent)_12%,var(--surface))] text-[var(--text)]',
    impersonate:
        'border-b border-[var(--danger)] bg-[var(--danger)] text-[var(--accent-text)]',
};

const VARIANT_ICONS: Record<BannerVariant, typeof Info> = {
    warning: Clock,
    readonly: Lock,
    info: Info,
    impersonate: ShieldAlert,
};

export function Banner({ variant, message, action, onDismiss }: BannerProps) {
    const Icon = VARIANT_ICONS[variant];

    return (
        <div
            role={variant === 'impersonate' || variant === 'warning' ? 'alert' : 'status'}
            className={`flex min-h-10 w-full flex-wrap items-center justify-between gap-2 px-4 py-2 text-[13px] leading-5 lg:px-8 ${VARIANT_STYLES[variant]}`}
        >
            <div className="flex min-w-0 items-center gap-2">
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span className="min-w-0">{message}</span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                {action}
                {onDismiss && variant !== 'impersonate' && variant !== 'readonly' && (
                    <button
                        type="button"
                        onClick={onDismiss}
                        aria-label="Tutup pemberitahuan"
                        className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--r-xs)] opacity-75 hover:opacity-100"
                    >
                        <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                )}
            </div>
        </div>
    );
}
