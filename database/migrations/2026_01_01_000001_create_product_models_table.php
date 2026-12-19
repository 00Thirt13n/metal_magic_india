<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_models', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->unsignedTinyInteger('shelves_count');
            $table->unsignedTinyInteger('pair_capacity');
            $table->unsignedSmallInteger('height_mm');
            $table->unsignedSmallInteger('width_mm');
            $table->unsignedSmallInteger('depth_mm')->default(152);
            $table->decimal('steel_gauge_mm', 4, 2)->default(0.80);
            $table->unsignedTinyInteger('lock_count')->default(1);
            $table->decimal('weight_kg', 5, 2);
            $table->unsignedInteger('base_price_inr');
            $table->unsignedInteger('mrp_inr');
            $table->unsignedSmallInteger('preview_frame_index')->default(295);
            $table->string('showcase_image_path')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['sort_order', 'is_featured']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_models');
    }
};
