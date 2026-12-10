import { ChevronDown } from 'lucide-react';
import type { ReactNode, SelectHTMLAttributes } from 'react';

export interface SelectOption {
    value: string;
    label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    options?: SelectOption[];
    children?: ReactNode;
}

export function Select({
    id,
    label,
    error,
    options,
    children,
    className = '',
    ...props
}: SelectProps) {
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
            <div className="relative">
                <select
                    id={id}
                    aria-invalid={Boolean(error) || undefined}
                    className={`h-8 w-full appearance-none rounded-[var(--r-sm)] border bg-[var(--surface)] pr-8 pl-3 text-[13px] leading-5 text-[var(--text)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45 ${
                        error
                            ? 'border-[var(--danger)]'
                            : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                    } ${className}`}
                    {...props}
                >
                    {options
                        ? options.map((option) => (
                              <option key={option.value} value={option.value}>
                                  {option.label}
                              </option>
                          ))
                        : children}
                </select>
                <ChevronDown
                    className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                />
            </div>
            {error && (
                <p className="mt-1 text-[12px] leading-4 text-[var(--danger)]" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
