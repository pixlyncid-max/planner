<?php

namespace App\Features\Pillars\Actions;

use App\Models\Pillar;

class ArchivePillar
{
    public function handle(Pillar $pillar): void
    {
        $pillar->update(['archived_at' => now()]);
    }
}
