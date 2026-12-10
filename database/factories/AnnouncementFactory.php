<?php

namespace Database\Factories;

use App\Enums\AnnouncementLevel;
use App\Models\Announcement;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Announcement>
 */
class AnnouncementFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(4),
            'body' => fake()->paragraph(),
            'level' => AnnouncementLevel::Info,
            'target' => 'all',
            'target_plan_id' => null,
            'target_workspace_id' => null,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addWeek(),
            'is_active' => true,
            'created_by' => null,
        ];
    }
}
