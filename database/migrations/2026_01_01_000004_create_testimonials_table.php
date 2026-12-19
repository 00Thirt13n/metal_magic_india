<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('customer_name');
            $table->string('city', 80);
            $table->enum('buyer_type', ['Homeowner', 'Interior Designer', 'Society Bulk']);
            $table->unsignedTinyInteger('rating')->default(5);
            $table->text('quote');
            $table->string('model_purchased');
            $table->boolean('is_featured')->default(true);
            $table->timestamps();

            $table->index(['is_featured', 'rating']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('testimonials');
    }
};
