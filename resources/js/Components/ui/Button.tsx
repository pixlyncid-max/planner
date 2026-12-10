import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    loading?: boolean;
    children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary:
        'bg-[var(--accent)] text-[var(--accent-text)] hover:brightness-105 border border-transparent',
    secondary:
        'bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]',
    ghost:
        'bg-transparent text-[var(--text-muted)] border border-transparent hover:bg-[var(--surface-hover)] hover:text-[var(--text)]',
    danger:
        'bg-transparent text-[var(--danger)] border border-transparent hover:bg-[color-mix(in_srgb,var(--danger)_12%,transparent)]',
};

export function Button({
    variant = 'secondary',
    loading = false,
    disabled,
    className = '',
    type = 'button',
    children,
    ...props
}: ButtonProps) {
    const isDisabled = Boolean(disabled || loading);

    return (
        <button
            type={type}
            disabled={isDisabled}
            aria-busy={loading || undefined}
            className={`relative inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[var(--r-sm)] px-3 text-[13px] leading-5 font-medium transition-colors duration-[var(--dur-fast)] ease-[var(--ease)] disabled:cursor-not-allowed disabled:opacity-45 ${VARIANT_CLASSES[variant]} ${className}`}
            {...props}
        >
            <span className={loading ? 'invisible inline-flex items-center gap-1.5' : 'inline-flex items-center gap-1.5'}>
                {children}
            </span>
            {loading && (
                <Loader2
                    className="absolute h-3.5 w-3.5 animate-spin"
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
            )}
        </button>
    );
}
