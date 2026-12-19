<?php

namespace Database\Factories;

use App\Models\ProductFinish;
use App\Models\ProductModel;
use App\Models\QuoteRequest;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<QuoteRequest> */
class QuoteRequestFactory extends Factory
{
    public function definition(): array
    {
        return [
            'reference_code' => 'MM-2026-'.$this->faker->unique()->numberBetween(1000, 9999),
            'product_model_id' => ProductModel::factory(),
            'product_finish_id' => ProductFinish::factory(),
            'quantity' => 1,
            'buyer_type' => 'homeowner',
            'wall_type' => 'concrete_brick',
            'estimated_total_inr' => 5250,
            'customer_name' => $this->faker->name(),
            'phone' => '98'.$this->faker->numerify('########'),
            'email' => $this->faker->safeEmail(),
            'city' => 'Mumbai',
            'pincode' => '400076',
            'notes' => null,
            'status' => 'new',
            'utm_source' => null,
            'ip_hash' => hash('sha256', '127.0.0.1'),
        ];
    }
}
