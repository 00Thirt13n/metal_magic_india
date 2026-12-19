<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoryChapter extends Model
{
    use HasFactory;

    protected $fillable = [
        'chapter_number',
        'slug',
        'kicker',
        'headline',
        'subline',
        'scroll_start',
        'scroll_end',
        'frame_start',
        'frame_end',
        'theme_polarity',
        'entrance_type',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'chapter_number' => 'integer',
            'scroll_start' => 'float',
            'scroll_end' => 'float',
            'frame_start' => 'integer',
            'frame_end' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
