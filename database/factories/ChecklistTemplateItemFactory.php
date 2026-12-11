<?php

namespace Database\Factories;

use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ChecklistTemplateItem>
 */
class ChecklistTemplateItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'workspace_id' => Workspace::factory(),
            'template_id' => ChecklistTemplate::factory(),
            'title' => fake()->sentence(3),
            'start_offset_days' => -3,
            'end_offset_days' => -1,
            'sort_order' => 1,
        ];
    }
}
