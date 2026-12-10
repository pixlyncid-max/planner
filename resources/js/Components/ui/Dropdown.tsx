import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

export interface DropdownOption<T extends string = string> {
    value: T;
    label: string;
    leading?: ReactNode;
    description?: string;
}

export interface DropdownProps<T extends string = string> {
    options: DropdownOption<T>[];
    value: T;
    onChange: (value: T) => void;
    placeholder?: string;
    ariaLabel?: string;
    align?: 'left' | 'right';
    className?: string;
}

export function Dropdown<T extends string = string>({
    options,
    value,
    onChange,
    placeholder = 'Pilih',
    ariaLabel,
    align = 'left',
    className = '',
}: DropdownProps<T>) {
    const [open, setOpen] = useState(false);
    const [focusedIndex, setFocusedIndex] = useState<number>(() =>
        Math.max(
            0,
            options.findIndex((option) => option.value === value),
        ),
    );
    const rootRef = useRef<HTMLDivElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const listRef = useRef<HTMLUListElement | null>(null);
    const listboxId = useId();

    const selectedOption = options.find((option) => option.value === value);

    useEffect(() => {
        if (!open) {
            return;
        }

        const handleOutside = (event: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, [open]);

    const handleButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            const currentIndex = Math.max(
                0,
                options.findIndex((option) => option.value === value),
            );
            setFocusedIndex(currentIndex);
            setOpen(true);
        }
    };

    const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            setOpen(false);
            buttonRef.current?.focus();
            return;
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setFocusedIndex((prev) => (prev + 1) % options.length);
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            setFocusedIndex((prev) => (prev - 1 + options.length) % options.length);
            return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            const picked = options[focusedIndex];
            if (picked) {
                onChange(picked.value);
                setOpen(false);
                buttonRef.current?.focus();
            }
        }
    };

    useEffect(() => {
        if (open) {
            listRef.current?.focus();
        }
    }, [open]);

    return (
        <div ref={rootRef} className={`relative inline-block ${className}`}>
            <button
                ref={buttonRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-label={ariaLabel}
                onClick={() => setOpen((prev) => !prev)}
                onKeyDown={handleButtonKeyDown}
                className="inline-flex h-8 w-full items-center justify-between gap-2 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] leading-5 font-medium text-[var(--text)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
            >
                <span className="flex min-w-0 items-center gap-2 truncate">
                    {selectedOption?.leading}
                    <span className="truncate">{selectedOption?.label ?? placeholder}</span>
                </span>
                <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-[var(--dur-fast)] ${open ? 'rotate-180' : ''}`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                />
            </button>

            {open && (
                <ul
                    ref={listRef}
                    id={listboxId}
                    role="listbox"
                    tabIndex={-1}
                    aria-label={ariaLabel}
                    onKeyDown={handleListKeyDown}
                    className={`absolute z-40 mt-1.5 max-h-[272px] min-w-[200px] overflow-y-auto rounded-[var(--r-md)] border border-[var(--border-strong)] bg-[var(--surface)] p-1 shadow-[var(--shadow-float)] focus:outline-none ${
                        align === 'right' ? 'right-0' : 'left-0'
                    }`}
                >
                    {options.map((option, index) => {
                        const selected = option.value === value;
                        const active = index === focusedIndex;

                        return (
                            <li
                                key={option.value}
                                role="option"
                                aria-selected={selected}
                                onMouseEnter={() => setFocusedIndex(index)}
                                onClick={() => {
                                    onChange(option.value);
                                    setOpen(false);
                                    buttonRef.current?.focus();
                                }}
                                className={`flex h-8 cursor-pointer items-center justify-between gap-2 rounded-[var(--r-sm)] px-2.5 text-[13px] leading-5 ${
                                    active
                                        ? 'bg-[var(--surface-hover)] text-[var(--text)]'
                                        : 'text-[var(--text)]'
                                }`}
                            >
                                <span className="flex min-w-0 items-center gap-2 truncate">
                                    {option.leading}
                                    <span className="truncate">{option.label}</span>
                                </span>
                                {selected && (
                                    <Check
                                        className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                    />
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
