import { X } from 'lucide-react';
import { useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { IconButton } from './IconButton';

export interface BottomSheetProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    footer?: ReactNode;
}

export function BottomSheet({
    isOpen,
    onClose,
    title,
    children,
    footer,
}: BottomSheetProps) {
    const sheetRef = useRef<HTMLDivElement | null>(null);
    const titleId = useId();

    useFocusTrap(isOpen, sheetRef, onClose);

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
            <div
                className="fixed inset-0 bg-[var(--scrim)] transition-opacity duration-[var(--dur)]"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                ref={sheetRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                className="glass--strong relative z-10 flex max-h-[85vh] w-full flex-col rounded-t-[var(--r-xl)] border-b-0 p-5 pb-[calc(env(safe-area-inset-bottom)+20px)]"
            >
                <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--border-strong)]" />
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2
                        id={titleId}
                        className="text-[16px] leading-6 font-semibold text-[var(--text)]"
                    >
                        {title}
                    </h2>
                    <IconButton aria-label="Tutup" onClick={onClose}>
                        <X className="h-4 w-4" strokeWidth={1.5} />
                    </IconButton>
                </div>
                <div className="flex-1 overflow-y-auto">{children}</div>
                {footer && (
                    <div className="mt-4 border-t border-[var(--border)] pt-3">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
