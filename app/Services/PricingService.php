<?php

namespace App\Services;

use App\Models\ProductFinish;
use App\Models\ProductModel;
use App\Models\QuoteRequest;

class PricingService
{
    /**
     * Calculate exact server-side factory estimate (never trust client price).
     *
     * @return array{unit_price_inr:int, subtotal_inr:int, discount_percent:int, discount_inr:int, estimated_total_inr:int}
     */
    public function calculate(
        ProductModel $model,
        ProductFinish $finish,
        int $quantity,
        string $buyerType
    ): array {
        $safeQuantity = max(1, min(500, $quantity));
        $unitPrice = max(0, $model->base_price_inr + $finish->price_delta_inr);
        $subtotal = $unitPrice * $safeQuantity;

        $discountPercent = 0;
        if ($safeQuantity >= 10 || ($buyerType === 'bulk_dealer' && $safeQuantity >= 5)) {
            $discountPercent = 12;
        } elseif ($safeQuantity >= 5 || ($buyerType === 'interior_designer' && $safeQuantity >= 3)) {
            $discountPercent = 6;
        }

        $discountInr = (int) round($subtotal * ($discountPercent / 100));
        $total = max(0, $subtotal - $discountInr);

        return [
            'unit_price_inr' => $unitPrice,
            'subtotal_inr' => $subtotal,
            'discount_percent' => $discountPercent,
            'discount_inr' => $discountInr,
            'estimated_total_inr' => $total,
        ];
    }

    /**
     * Calculate combined server-side factory estimate for a multi-item quote bag.
     *
     * @param  array<int, array{model: ProductModel, finish: ProductFinish, quantity: int, wall_type?: string}>  $items
     * @return array{unit_price_inr:int, subtotal_inr:int, discount_percent:int, discount_inr:int, estimated_total_inr:int, total_quantity:int}
     */
    public function calculateBag(array $items, string $buyerType): array
    {
        $totalQuantity = 0;
        $subtotal = 0;

        foreach ($items as $item) {
            $qty = max(1, min(500, (int) $item['quantity']));
            $unit = max(0, $item['model']->base_price_inr + $item['finish']->price_delta_inr);
            $totalQuantity += $qty;
            $subtotal += $unit * $qty;
        }

        $safeQuantity = max(1, min(500, $totalQuantity));
        $discountPercent = 0;
        if ($safeQuantity >= 10 || ($buyerType === 'bulk_dealer' && $safeQuantity >= 5)) {
            $discountPercent = 12;
        } elseif ($safeQuantity >= 5 || ($buyerType === 'interior_designer' && $safeQuantity >= 3)) {
            $discountPercent = 6;
        }

        $discountInr = (int) round($subtotal * ($discountPercent / 100));
        $total = max(0, $subtotal - $discountInr);

        return [
            'unit_price_inr' => (int) round($subtotal / $safeQuantity),
            'subtotal_inr' => $subtotal,
            'discount_percent' => $discountPercent,
            'discount_inr' => $discountInr,
            'estimated_total_inr' => $total,
            'total_quantity' => $safeQuantity,
        ];
    }

    public function buildWhatsAppUrl(QuoteRequest $quote): string
    {
        $quote->loadMissing(['productModel', 'productFinish']);

        $whatsappNumber = preg_replace('/\D+/', '', (string) config('metalmagic.factory.whatsapp', '919820456789'));

        $wallLabels = [
            'concrete_brick' => 'Solid Concrete / Brick Wall',
            'drywall_partition' => 'Hollow Block / Partition Wall',
            'unsure' => 'Need Wall Fastener Guidance',
        ];

        $buyerLabels = [
            'homeowner' => 'Homeowner',
            'interior_designer' => 'Interior Designer',
            'bulk_dealer' => 'Bulk / Society / Dealer',
        ];

        $lines = [
            "Hello Metal Magic (India) Mumbai Factory Team,",
            "Following up on Quote Ref: {$quote->reference_code}",
            "Model: {$quote->productModel->name} ({$quote->productModel->pair_capacity} Pairs, {$quote->productModel->height_mm}x{$quote->productModel->width_mm}x{$quote->productModel->depth_mm} mm)",
            "Finish: {$quote->productFinish->name}",
            "Quantity: {$quote->quantity} unit(s) ({$buyerLabels[$quote->buyer_type]})",
            "Wall Type: {$wallLabels[$quote->wall_type]}",
            'Estimated Factory Total: INR '.number_format($quote->estimated_total_inr),
            "Delivery: {$quote->city} ({$quote->pincode})",
            "Name: {$quote->customer_name}",
        ];

        if (! empty($quote->notes)) {
            $lines[] = "Notes: {$quote->notes}";
        }

        return 'https://wa.me/'.$whatsappNumber.'?text='.rawurlencode(implode("\n", $lines));
    }

    public function generateReferenceCode(): string
    {
        $year = now()->format('Y');

        for ($attempt = 0; $attempt < 15; $attempt++) {
            $digits = (string) random_int(1000, 9999);
            $code = "MM-{$year}-{$digits}";
            if (! QuoteRequest::where('reference_code', $code)->exists()) {
                return $code;
            }
        }

        return "MM-{$year}-".strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));
    }
}
