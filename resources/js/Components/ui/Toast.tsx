import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IconButton } from './IconButton';

export type ToastVariant = 'default' | 'error';

export interface ToastProps {
    message: string;
    variant?: ToastVariant;
    onDismiss: () => void;
    durationMs?: number;
}

export function Toast({
    message,
    variant = 'default',
    onDismiss,
    durationMs = 4000,
}: ToastProps) {
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (variant === 'error' || paused) {
            return;
        }

        const timer = window.setTimeout(onDismiss, durationMs);
        return () => window.clearTimeout(timer);
    }, [variant, paused, durationMs, onDismiss]);

    return (
        <div
            role={variant === 'error' ? 'alert' : 'status'}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className={`fixed right-5 bottom-5 z-50 flex max-w-[360px] items-start gap-3 rounded-[var(--r-md)] border border-[var(--border-strong)] bg-[var(--surface-hover)] px-3.5 py-2.5 text-[13px] leading-5 text-[var(--text)] shadow-[var(--shadow-floating)] ${
                variant === 'error' ? 'border-l-[3px] border-l-[var(--danger)]' : ''
            }`}
        >
            <p className="flex-1">{message}</p>
            <IconButton
                aria-label="Tutup notifikasi"
                onClick={onDismiss}
                className="-mr-1 h-6 w-6"
            >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </IconButton>
        </div>
    );
}
