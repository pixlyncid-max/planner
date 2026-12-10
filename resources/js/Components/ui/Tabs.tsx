import { useRef } from 'react';
import type { KeyboardEvent } from 'react';

export interface TabItem<T extends string = string> {
    id: T;
    label: string;
}

export interface TabsProps<T extends string = string> {
    items: TabItem<T>[];
    value: T;
    onChange: (value: T) => void;
    ariaLabel?: string;
    className?: string;
}

export function Tabs<T extends string = string>({
    items,
    value,
    onChange,
    ariaLabel = 'Tampilan',
    className = '',
}: TabsProps<T>) {
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

    const handleKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
        if (items.length === 0) {
            return;
        }

        let nextIndex: number | null = null;
        if (event.key === 'ArrowRight') {
            nextIndex = (index + 1) % items.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (index - 1 + items.length) % items.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = items.length - 1;
        }

        if (nextIndex !== null) {
            event.preventDefault();
            onChange(items[nextIndex].id);
            tabRefs.current[nextIndex]?.focus();
        }
    };

    return (
        <div
            role="tablist"
            aria-label={ariaLabel}
            className={`flex items-center gap-5 overflow-x-auto border-b border-[var(--border)] ${className}`}
        >
            {items.map((item, index) => {
                const isActive = item.id === value;

                return (
                    <button
                        key={item.id}
                        ref={(el) => {
                            tabRefs.current[index] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        tabIndex={0}
                        onClick={() => onChange(item.id)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className={`relative inline-flex h-9 shrink-0 items-center text-[14px] leading-5 font-medium transition-colors duration-[var(--dur-fast)] ${
                            isActive
                                ? 'text-[var(--text)]'
                                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                    >
                        <span>{item.label}</span>
                        {isActive && (
                            <span
                                className="absolute right-0 bottom-0 left-0 h-0.5 bg-[var(--text)]"
                                aria-hidden="true"
                            />
                        )}
                    </button>
                );
            })}
        </div>
    );
}
