import { X } from 'lucide-react';
import { useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { IconButton } from './IconButton';

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    footer?: ReactNode;
}

export function Modal({
    isOpen,
    onClose,
    title,
    children,
    footer,
}: ModalProps) {
    const dialogRef = useRef<HTMLDivElement | null>(null);
    const titleId = useId();

    useFocusTrap(isOpen, dialogRef, onClose);

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-[var(--scrim)] transition-opacity duration-[var(--dur)]"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                className="relative z-10 w-full max-w-[400px] rounded-[var(--r-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-floating)]"
            >
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2
                        id={titleId}
                        className="text-[16px] leading-6 font-medium text-[var(--text)]"
                    >
                        {title}
                    </h2>
                    <IconButton aria-label="Tutup modal" onClick={onClose}>
                        <X className="h-4 w-4" strokeWidth={1.5} />
                    </IconButton>
                </div>
                <div>{children}</div>
                {footer && (
                    <div className="mt-6 flex items-center justify-end gap-2">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
