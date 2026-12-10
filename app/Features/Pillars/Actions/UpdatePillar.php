<?php

namespace App\Features\Pillars\Actions;

use App\Models\Pillar;

class UpdatePillar
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function handle(Pillar $pillar, array $attributes): Pillar
    {
        $pillar->update([
            'name' => $attributes['name'],
            'color' => $attributes['color'],
        ]);

        return $pillar;
    }
}
