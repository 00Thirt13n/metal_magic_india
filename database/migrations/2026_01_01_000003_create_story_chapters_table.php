<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('story_chapters', function (Blueprint $table) {
            $table->id();
            $table->unsignedTinyInteger('chapter_number')->unique();
            $table->string('slug')->unique();
            $table->string('kicker');
            $table->string('headline');
            $table->text('subline');
            $table->decimal('scroll_start', 4, 3);
            $table->decimal('scroll_end', 4, 3);
            $table->unsignedSmallInteger('frame_start');
            $table->unsignedSmallInteger('frame_end');
            $table->enum('theme_polarity', ['dark_foyer', 'light_studio', 'dark_macro']);
            $table->string('entrance_type', 48);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'chapter_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('story_chapters');
    }
};
