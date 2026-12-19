<?php

namespace Database\Factories;

use App\Models\Faq;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Faq> */
class FaqFactory extends Factory
{
    public function definition(): array
    {
        return [
            'question' => 'How is the cabinet mounted to the wall?',
            'answer' => 'Every rack ships with heavy anchor fasteners matched to solid brick, RCC concrete, or hollow block walls.',
            'category' => 'installation',
            'sort_order' => 1,
            'is_active' => true,
        ];
    }
}
