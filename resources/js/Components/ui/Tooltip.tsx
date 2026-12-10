import { HelpCircle } from 'lucide-react';
import { useId, useState } from 'react';
import type { ReactNode } from 'react';

export interface TooltipProps {
    content: string;
    children?: ReactNode;
    ariaLabel?: string;
}

export function Tooltip({ content, children, ariaLabel = 'Penjelasan' }: TooltipProps) {
    const [open, setOpen] = useState(false);
    const tooltipId = useId();

    return (
        <span
            className="relative inline-flex items-center"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            {children ? (
                <span
                    tabIndex={0}
                    aria-describedby={open ? tooltipId : undefined}
                    onFocus={() => setOpen(true)}
                    onBlur={() => setOpen(false)}
                    className="inline-flex items-center"
                >
                    {children}
                </span>
            ) : (
                <button
                    type="button"
                    aria-label={ariaLabel}
                    aria-describedby={open ? tooltipId : undefined}
                    onFocus={() => setOpen(true)}
                    onBlur={() => setOpen(false)}
                    onClick={() => setOpen((prev) => !prev)}
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                    <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                </button>
            )}

            {open && (
                <span
                    id={tooltipId}
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 w-max max-w-[240px] -translate-x-1/2 rounded-[var(--r-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] leading-4 text-[var(--text)] shadow-[var(--shadow-float)]"
                >
                    {content}
                </span>
            )}
        </span>
    );
}
