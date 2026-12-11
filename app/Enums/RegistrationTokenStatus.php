<?php

namespace App\Enums;

enum RegistrationTokenStatus: string
{
    case Available = 'available';
    case Redeemed = 'redeemed';
    case Revoked = 'revoked';

    public function label(): string
    {
        return match ($this) {
            self::Available => 'Tersedia',
            self::Redeemed => 'Terpakai',
            self::Revoked => 'Dicabut',
        };
    }
}
