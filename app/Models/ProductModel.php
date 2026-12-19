<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductModel extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'name',
        'shelves_count',
        'pair_capacity',
        'height_mm',
        'width_mm',
        'depth_mm',
        'steel_gauge_mm',
        'lock_count',
        'weight_kg',
        'base_price_inr',
        'mrp_inr',
        'preview_frame_index',
        'showcase_image_path',
        'is_featured',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'shelves_count' => 'integer',
            'pair_capacity' => 'integer',
            'height_mm' => 'integer',
            'width_mm' => 'integer',
            'depth_mm' => 'integer',
            'steel_gauge_mm' => 'float',
            'lock_count' => 'integer',
            'weight_kg' => 'float',
            'base_price_inr' => 'integer',
            'mrp_inr' => 'integer',
            'preview_frame_index' => 'integer',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function quoteRequests(): HasMany
    {
        return $this->hasMany(QuoteRequest::class);
    }
}
