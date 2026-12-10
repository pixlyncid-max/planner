<?php

namespace App\Enums;

enum TaskStatus: string
{
    case NotStarted = 'not_started';
    case InProgress = 'in_progress';
    case OnHold = 'on_hold';
    case Done = 'done';

    public function label(): string
    {
        return match ($this) {
            self::NotStarted => 'Belum mulai',
            self::InProgress => 'Berjalan',
            self::OnHold => 'Tertunda',
            self::Done => 'Selesai',
        };
    }
}
