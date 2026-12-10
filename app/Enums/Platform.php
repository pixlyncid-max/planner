<?php

namespace App\Enums;

enum Platform: string
{
    case Instagram = 'instagram';
    case Tiktok = 'tiktok';
    case Linkedin = 'linkedin';
    case Facebook = 'facebook';
    case Youtube = 'youtube';
    case X = 'x';
    case Threads = 'threads';

    public function label(): string
    {
        return match ($this) {
            self::Instagram => 'Instagram',
            self::Tiktok => 'TikTok',
            self::Linkedin => 'LinkedIn',
            self::Facebook => 'Facebook',
            self::Youtube => 'YouTube',
            self::X => 'X',
            self::Threads => 'Threads',
        };
    }
}
