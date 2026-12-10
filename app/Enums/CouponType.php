<?php

namespace App\Enums;

enum CouponType: string
{
    case Percent = 'percent';
    case Fixed = 'fixed';
    case FreeDays = 'free_days';

    public function label(): string
    {
        return match ($this) {
            self::Percent => 'Persen',
            self::Fixed => 'Potongan nominal',
            self::FreeDays => 'Gratis hari',
        };
    }
}
