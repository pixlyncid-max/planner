<?php

namespace App\Enums;

enum EffectsPreference: string
{
    case Full = 'full';
    case Lite = 'lite';

    public function label(): string
    {
        return match ($this) {
            self::Full => 'Efek visual Penuh',
            self::Lite => 'Efek visual Hemat',
        };
    }
}
