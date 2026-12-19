<?php

namespace Database\Factories;

use App\Models\ProductModel;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<ProductModel> */
class ProductModelFactory extends Factory
{
    public function definition(): array
    {
        $shelves = $this->faker->randomElement([2, 3, 4, 5]);
        $name = "{$shelves}-Shelf Steel Rack";

        return [
            'slug' => Str::slug($name).'-'.$this->faker->unique()->numberBetween(10, 999),
            'name' => $name,
            'shelves_count' => $shelves,
            'pair_capacity' => $shelves * 3,
            'height_mm' => 380 + ($shelves * 325),
            'width_mm' => 500,
            'depth_mm' => 152,
            'steel_gauge_mm' => 0.80,
            'lock_count' => $shelves >= 5 ? 2 : 1,
            'weight_kg' => 5.5 + ($shelves * 4.2),
            'base_price_inr' => 2400 + ($shelves * 1150),
            'mrp_inr' => 3200 + ($shelves * 1500),
            'preview_frame_index' => $shelves >= 5 ? 300 : ($shelves === 4 ? 297 : 295),
            'showcase_image_path' => '/assets/showcase/lifestyle-foyer-3shelf.webp',
            'is_featured' => $shelves === 3,
            'sort_order' => $shelves,
        ];
    }
}
