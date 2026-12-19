<?php

namespace Database\Factories;

use App\Models\StoryChapter;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<StoryChapter> */
class StoryChapterFactory extends Factory
{
    public function definition(): array
    {
        $num = $this->faker->unique()->numberBetween(1, 20);

        return [
            'chapter_number' => $num,
            'slug' => "chapter-{$num}",
            'kicker' => 'STEEL ARCHITECTURE',
            'headline' => 'Precision folded steel.',
            'subline' => 'Engineered in Mumbai for narrow corridors.',
            'scroll_start' => 0.000,
            'scroll_end' => 0.140,
            'frame_start' => 1,
            'frame_end' => 30,
            'theme_polarity' => 'light_studio',
            'entrance_type' => 'grid_snap',
            'is_active' => true,
        ];
    }
}
