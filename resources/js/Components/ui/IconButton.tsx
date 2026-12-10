import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    'aria-label': string;
    variant?: 'ghost' | 'secondary';
    children: ReactNode;
}

export function IconButton({
    variant = 'ghost',
    className = '',
    type = 'button',
    children,
    ...props
}: IconButtonProps) {
    const variantClass =
        variant === 'secondary'
            ? 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
            : 'bg-transparent border border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]';

    return (
        <button
            type={type}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--r-sm)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease)] disabled:cursor-not-allowed disabled:opacity-45 ${variantClass} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
