<?php

namespace App\Features\Pillars\Actions;

use App\Models\Pillar;
use App\Models\User;

class CreatePillar
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function handle(User $actor, array $attributes): Pillar
    {
        return Pillar::create([
            'workspace_id' => $actor->workspace_id,
            'user_id' => $actor->id,
            'name' => $attributes['name'],
            'color' => $attributes['color'],
        ]);
    }
}
