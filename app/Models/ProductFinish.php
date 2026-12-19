<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductFinish extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'name',
        'frame_hex',
        'door_hex',
        'finish_spec',
        'price_delta_inr',
        'preview_frame_index',
        'is_default',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'price_delta_inr' => 'integer',
            'preview_frame_index' => 'integer',
            'is_default' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function quoteRequests(): HasMany
    {
        return $this->hasMany(QuoteRequest::class);
    }
}
