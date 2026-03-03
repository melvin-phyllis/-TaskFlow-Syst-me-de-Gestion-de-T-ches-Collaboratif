<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TaskFactory extends Factory
{
    public function definition(): array
    {
        return [
            'project_id'  => Project::factory(),
            'created_by'  => User::factory(),
            'title'       => fake()->sentence(4),
            'description' => fake()->paragraph(),
            'status'      => fake()->randomElement(['pending', 'in_progress', 'review', 'completed', 'cancelled']),
            'priority'    => fake()->randomElement(['low', 'medium', 'high', 'critical']),
            'due_date'    => fake()->optional()->dateTimeBetween('now', '+30 days'),
            'position'    => fake()->numberBetween(0, 100),
        ];
    }
}
