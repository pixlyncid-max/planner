import { X } from 'lucide-react';
import { useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { IconButton } from './IconButton';

export interface SlideOverProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    footer?: ReactNode;
}

export function SlideOver({
    isOpen,
    onClose,
    title,
    children,
    footer,
}: SlideOverProps) {
    const panelRef = useRef<HTMLDivElement | null>(null);
    const titleId = useId();

    useFocusTrap(isOpen, panelRef, onClose);

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div
                className="fixed inset-0 bg-[var(--scrim)] transition-opacity duration-[var(--dur)]"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                className="relative z-10 flex h-full w-full flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-floating)] transition-transform duration-[var(--dur)] ease-[var(--ease)] md:w-[70%] md:rounded-l-[var(--r-lg)] lg:w-[440px] xl:w-[480px]"
            >
                <div className="flex items-center justify-between gap-3 px-6 pt-5 pb-3">
                    <h2
                        id={titleId}
                        className="text-[16px] leading-6 font-medium text-[var(--text)]"
                    >
                        {title}
                    </h2>
                    <IconButton aria-label="Tutup panel" onClick={onClose}>
                        <X className="h-4 w-4" strokeWidth={1.5} />
                    </IconButton>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-2">{children}</div>

                {footer && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-6 pt-4 pb-[calc(env(safe-area-inset-bottom)+16px)]">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
