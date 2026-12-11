<?php

namespace App\Enums;

enum ContentStatus: string
{
    case Idea = 'idea';
    case Production = 'production';
    case Review = 'review';
    case Scheduled = 'scheduled';
    case Published = 'published';

    public function label(): string
    {
        return match ($this) {
            self::Idea => 'Ide',
            self::Production => 'Produksi',
            self::Review => 'Review',
            self::Scheduled => 'Terjadwal',
            self::Published => 'Terbit',
        };
    }

    public function order(): int
    {
        return match ($this) {
            self::Idea => 1,
            self::Production => 2,
            self::Review => 3,
            self::Scheduled => 4,
            self::Published => 5,
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Idea => '#f5c542',
            self::Production => '#ff9f43',
            self::Review => '#4cc9f0',
            self::Scheduled => '#b794f6',
            self::Published => '#ff7a59',
        };
    }
}
