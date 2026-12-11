<?php

namespace Database\Factories;

use App\Enums\ContentType;
use App\Models\ChecklistTemplate;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ChecklistTemplate>
 */
class ChecklistTemplateFactory extends Factory
{
    public function definition(): array
    {
        return [
            'workspace_id' => Workspace::factory(),
            'name' => fake()->unique()->words(2, true),
            'description' => fake()->optional()->sentence(),
            'content_type' => fake()->randomElement(ContentType::cases()),
            'sort_order' => 1,
            'archived_at' => null,
        ];
    }
}
