<?php

namespace App\Enums;

enum AnnouncementLevel: string
{
    case Info = 'info';
    case Important = 'important';

    public function label(): string
    {
        return match ($this) {
            self::Info => 'Info',
            self::Important => 'Penting',
        };
    }
}
