<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case Transfer = 'transfer';
    case Qris = 'qris';
    case Cash = 'cash';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Transfer => 'Transfer',
            self::Qris => 'QRIS',
            self::Cash => 'Tunai',
            self::Other => 'Lainnya',
        };
    }
}
