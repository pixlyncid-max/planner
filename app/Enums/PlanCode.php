<?php

namespace App\Enums;

enum PlanCode: string
{
    case Starter = 'starter';
    case Pro = 'pro';

    public function label(): string
    {
        return match ($this) {
            self::Starter => 'Starter',
            self::Pro => 'Pro',
        };
    }
}
