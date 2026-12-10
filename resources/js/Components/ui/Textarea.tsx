import type { TextareaHTMLAttributes } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

export function Textarea({
    id,
    label,
    error,
    rows = 3,
    className = '',
    ...props
}: TextareaProps) {
    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={id}
                    className="mb-1.5 block text-[13px] leading-5 font-medium text-[var(--text)]"
                >
                    {label}
                </label>
            )}
            <textarea
                id={id}
                rows={rows}
                aria-invalid={Boolean(error) || undefined}
                className={`w-full rounded-[var(--r-sm)] border bg-[var(--surface)] px-3 py-2 text-[13px] leading-5 text-[var(--text)] placeholder:text-[var(--text-faint)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45 ${
                    error
                        ? 'border-[var(--danger)]'
                        : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                } ${className}`}
                {...props}
            />
            {error && (
                <p className="mt-1 text-[12px] leading-4 text-[var(--danger)]" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
