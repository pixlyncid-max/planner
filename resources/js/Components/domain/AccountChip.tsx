import { Chip } from '@/Components/ui/Chip';

export interface AccountChipProps {
    name: string;
    platformLabel: string;
    color: string;
    className?: string;
}

export function AccountChip({
    name,
    platformLabel,
    color,
    className = '',
}: AccountChipProps) {
    return (
        <Chip color={color} className={className}>
            <span>{name}</span>{' '}
            <span className="text-[11px] font-normal opacity-70">{platformLabel}</span>
        </Chip>
    );
}
