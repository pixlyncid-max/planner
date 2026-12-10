import { Chip } from '@/Components/ui/Chip';

export interface PillarChipProps {
    name: string;
    color: string;
    className?: string;
}

export function PillarChip({ name, color, className = '' }: PillarChipProps) {
    return (
        <Chip color={color} className={className}>
            {name}
        </Chip>
    );
}
