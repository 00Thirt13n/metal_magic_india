<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuoteRequest extends Model
{
    use HasFactory;

    public const BUYER_TYPES = ['homeowner', 'interior_designer', 'bulk_dealer'];

    public const WALL_TYPES = ['concrete_brick', 'drywall_partition', 'unsure'];

    public const STATUSES = ['new', 'contacted', 'quoted', 'converted', 'archived'];

    protected $fillable = [
        'reference_code',
        'product_model_id',
        'product_finish_id',
        'quantity',
        'buyer_type',
        'wall_type',
        'estimated_total_inr',
        'customer_name',
        'phone',
        'email',
        'city',
        'pincode',
        'notes',
        'status',
        'utm_source',
        'ip_hash',
    ];

    protected function casts(): array
    {
        return [
            'product_model_id' => 'integer',
            'product_finish_id' => 'integer',
            'quantity' => 'integer',
            'estimated_total_inr' => 'integer',
        ];
    }

    public function productModel(): BelongsTo
    {
        return $this->belongsTo(ProductModel::class);
    }

    public function productFinish(): BelongsTo
    {
        return $this->belongsTo(ProductFinish::class);
    }
}
