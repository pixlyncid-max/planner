<?php

namespace Database\Factories;

use App\Enums\ContentFormat;
use App\Models\ChecklistTemplate;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ChecklistTemplate>
 */
class ChecklistTemplateFactory extends Factory
{
    public function definition(): array
    {
        return [
            'format' => fake()->randomElement(ContentFormat::cases()),
            'label' => fake()->sentence(3),
            'sort_order' => 1,
        ];
    }
}
