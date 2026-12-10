import { Button } from './Button';

export interface EmptyStateProps {
    message: string;
    actionLabel?: string;
    onAction?: () => void;
    className?: string;
}

export function EmptyState({
    message,
    actionLabel,
    onAction,
    className = '',
}: EmptyStateProps) {
    return (
        <div
            className={`flex min-h-[260px] flex-col items-center justify-center px-4 py-12 text-center ${className}`}
        >
            <p className="max-w-md text-[14px] leading-[22px] text-[var(--text-muted)]">
                {message}
            </p>
            {actionLabel && onAction && (
                <Button variant="secondary" onClick={onAction} className="mt-4">
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
