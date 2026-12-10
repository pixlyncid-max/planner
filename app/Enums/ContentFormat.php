<?php

namespace App\Enums;

enum ContentFormat: string
{
    case Reels = 'reels';
    case Carousel = 'carousel';
    case Feed = 'feed';
    case Story = 'story';
    case Video = 'video';
    case Thread = 'thread';

    public function label(): string
    {
        return match ($this) {
            self::Reels => 'Reels',
            self::Carousel => 'Carousel',
            self::Feed => 'Feed',
            self::Story => 'Story',
            self::Video => 'Video',
            self::Thread => 'Thread',
        };
    }
}
