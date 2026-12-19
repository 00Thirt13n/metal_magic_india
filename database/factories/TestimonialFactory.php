<?php

namespace Database\Factories;

use App\Models\Testimonial;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Testimonial> */
class TestimonialFactory extends Factory
{
    public function definition(): array
    {
        return [
            'customer_name' => $this->faker->name(),
            'city' => $this->faker->randomElement(['Mumbai', 'Pune', 'Bengaluru', 'Thane', 'Navi Mumbai', 'Gurugram']),
            'buyer_type' => $this->faker->randomElement(['Homeowner', 'Interior Designer', 'Society Bulk']),
            'rating' => 5,
            'quote' => 'Fits behind our main door without touching the floor. Two monsoons in and the powder coat still looks factory new.',
            'model_purchased' => '3-Shelf Foyer · Dual-Tone White & Charcoal',
            'is_featured' => true,
        ];
    }
}
