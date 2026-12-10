<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case Paid = 'paid';
    case Void = 'void';

    public function label(): string
    {
        return match ($this) {
            self::Paid => 'Lunas',
            self::Void => 'Dibatalkan',
        };
    }
}
