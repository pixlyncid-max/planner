export interface SegmentedOption<T extends string = string> {
    value: T;
    label: string;
}

export interface SegmentedProps<T extends string = string> {
    options: SegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;
    ariaLabel: string;
    className?: string;
}

export function Segmented<T extends string = string>({
    options,
    value,
    onChange,
    ariaLabel,
    className = '',
}: SegmentedProps<T>) {
    return (
        <div
            role="radiogroup"
            aria-label={ariaLabel}
            className={`inline-flex items-center rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface)] p-0.5 ${className}`}
        >
            {options.map((option) => {
                const selected = option.value === value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onChange(option.value)}
                        className={`h-7 rounded-[var(--r-xs)] px-2.5 text-[12px] leading-4 font-medium transition-colors duration-[var(--dur-fast)] ease-[var(--ease)] ${
                            selected
                                ? 'bg-[var(--surface-active)] text-[var(--text)]'
                                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}
