<?php

namespace Database\Factories;

use App\Models\ChecklistItem;
use App\Models\Content;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ChecklistItem>
 */
class ChecklistItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'content_id' => Content::factory(),
            'label' => fake()->sentence(3),
            'is_done' => false,
            'sort_order' => 1,
        ];
    }
}
