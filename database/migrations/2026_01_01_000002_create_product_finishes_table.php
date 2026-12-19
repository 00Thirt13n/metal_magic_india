<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_finishes', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('frame_hex', 7);
            $table->string('door_hex', 7);
            $table->string('finish_spec');
            $table->integer('price_delta_inr')->default(0);
            $table->unsignedSmallInteger('preview_frame_index')->default(295);
            $table->boolean('is_default')->default(false);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['sort_order', 'is_default']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_finishes');
    }
};
