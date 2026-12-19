<?php

namespace Database\Factories;

use App\Models\ProductFinish;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<ProductFinish> */
class ProductFinishFactory extends Factory
{
    public function definition(): array
    {
        $name = $this->faker->unique()->words(2, true);

        return [
            'slug' => Str::slug($name),
            'name' => Str::title($name),
            'frame_hex' => '#F2F1ED',
            'door_hex' => '#414946',
            'finish_spec' => '7-Tank Phosphated Oven-Baked Powder Coat',
            'price_delta_inr' => 0,
            'preview_frame_index' => 295,
            'is_default' => false,
            'sort_order' => 1,
        ];
    }
}
