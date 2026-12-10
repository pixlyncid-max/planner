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
            self::Idea => '#8c8c88',
            self::Production => '#e8883a',
            self::Review => '#9b6ee8',
            self::Scheduled => '#4a86f0',
            self::Published => '#3fa56a',
        };
    }
}
