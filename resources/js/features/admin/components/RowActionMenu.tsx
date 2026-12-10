import { MoreHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { IconButton } from '@/Components/ui/IconButton';

export interface RowActionItem {
    label: string;
    danger?: boolean;
    onSelect: () => void;
}

export interface RowActionMenuProps {
    ariaLabel: string;
    items: RowActionItem[];
}

export function RowActionMenu({ ariaLabel, items }: RowActionMenuProps) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        const handleOutside = (event: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [open]);

    return (
        <div ref={rootRef} className="relative inline-block">
            <IconButton
                aria-label={ariaLabel}
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
            >
                <MoreHorizontal className="h-4 w-4" strokeWidth={1.5} />
            </IconButton>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 z-30 mt-1.5 min-w-[180px] rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface-2)] py-1 shadow-[var(--shadow-lg)]"
                >
                    {items.map((item, idx) => (
                        <div key={item.label}>
                            {item.danger && idx > 0 && (
                                <div className="my-1 border-t border-[var(--border)]" />
                            )}
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setOpen(false);
                                    item.onSelect();
                                }}
                                className={`flex w-full items-center px-3 py-1.5 text-left text-[13px] transition-colors hover:bg-[var(--surface)] ${
                                    item.danger
                                        ? 'text-[var(--danger)]'
                                        : 'text-[var(--text)]'
                                }`}
                            >
                                {item.label}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
