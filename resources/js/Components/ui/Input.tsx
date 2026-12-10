import { Eye, EyeOff, Search, X } from 'lucide-react';
import { useState } from 'react';
import type { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    isSearch?: boolean;
    onClear?: () => void;
}

export function Input({
    id,
    label,
    error,
    isSearch = false,
    onClear,
    value,
    type,
    className = '',
    ...props
}: InputProps) {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const hasValue = typeof value === 'string' ? value.length > 0 : Boolean(value);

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
            <div className="relative flex items-center">
                {isSearch && (
                    <Search
                        className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                )}
                <input
                    id={id}
                    type={isPassword ? (showPassword ? 'text' : 'password') : type}
                    value={value}
                    aria-invalid={Boolean(error) || undefined}
                    className={`h-8 w-full rounded-[var(--r-sm)] border bg-[var(--surface)] text-[13px] leading-5 text-[var(--text)] placeholder:text-[var(--text-faint)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45 ${
                        error
                            ? 'border-[var(--danger)]'
                            : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                    } ${isSearch ? 'pl-8 pr-7' : isPassword ? 'pl-3 pr-8' : 'px-3'} ${className}`}
                    {...props}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                        aria-pressed={showPassword}
                        className="absolute right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-[var(--r-xs)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
                    >
                        {showPassword ? (
                            <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        ) : (
                            <Eye className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        )}
                    </button>
                )}
                {isSearch && hasValue && onClear && (
                    <button
                        type="button"
                        onClick={onClear}
                        aria-label="Hapus pencarian"
                        className="absolute right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-[var(--r-xs)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                    >
                        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                )}
            </div>
            {error && (
                <p className="mt-1 text-[12px] leading-4 text-[var(--danger)]" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
