import { Mascot } from '@/Components/pixel/Mascot';
import type { MascotPose } from '@/Components/pixel/Mascot';
import { Button } from './Button';

export interface EmptyStateProps {
    message: string;
    pose?: MascotPose;
    actionLabel?: string;
    onAction?: () => void;
    className?: string;
}

export function EmptyState({
    message,
    pose = 'mascot-sleepy',
    actionLabel,
    onAction,
    className = '',
}: EmptyStateProps) {
    return (
        <div
            className={`flex min-h-[260px] flex-col items-center justify-center px-4 py-10 text-center ${className}`}
        >
            <Mascot pose={pose} size={128} className="mb-4" />
            <p className="max-w-md text-[14px] leading-[22px] text-[var(--text-muted)]">
                {message}
            </p>
            {actionLabel && onAction && (
                <Button variant="primary" onClick={onAction} className="mt-4">
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
