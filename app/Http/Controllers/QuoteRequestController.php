<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreQuoteRequest;
use App\Mail\QuoteRequestReceivedMail;
use App\Models\ProductFinish;
use App\Models\ProductModel;
use App\Models\QuoteRequest;
use App\Services\PricingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;

class QuoteRequestController extends Controller
{
    public function store(StoreQuoteRequest $request, PricingService $pricing): JsonResponse|RedirectResponse
    {
        $validated = $request->validated();

        $bagItemsInput = $validated['bag_items'] ?? [];
        $bagSummaryLines = [];

        if (is_array($bagItemsInput) && count($bagItemsInput) > 0) {
            $resolvedItems = [];
            foreach ($bagItemsInput as $entry) {
                $itemModel = ProductModel::findOrFail((int) $entry['product_model_id']);
                $itemFinish = ProductFinish::findOrFail((int) $entry['product_finish_id']);
                $itemQty = max(1, min(500, (int) $entry['quantity']));
                $itemWall = $entry['wall_type'] ?? $validated['wall_type'];
                $resolvedItems[] = [
                    'model' => $itemModel,
                    'finish' => $itemFinish,
                    'quantity' => $itemQty,
                    'wall_type' => $itemWall,
                ];
                $bagSummaryLines[] = "{$itemModel->name} ({$itemFinish->name}) x {$itemQty}";
            }

            $model = $resolvedItems[0]['model'];
            $finish = $resolvedItems[0]['finish'];
            $breakdown = $pricing->calculateBag($resolvedItems, $validated['buyer_type']);
            $finalQuantity = $breakdown['total_quantity'];
        } else {
            $model = ProductModel::findOrFail($validated['product_model_id']);
            $finish = ProductFinish::findOrFail($validated['product_finish_id']);
            $finalQuantity = (int) $validated['quantity'];
            $breakdown = $pricing->calculate(
                $model,
                $finish,
                $finalQuantity,
                $validated['buyer_type']
            );
        }

        $combinedNotes = $validated['notes'] ?? null;
        if (count($bagSummaryLines) > 1) {
            $bagPrefix = 'Multi-item Quote Bag: '.implode('; ', $bagSummaryLines);
            $combinedNotes = $combinedNotes
                ? mb_substr($bagPrefix.' | Customer Note: '.$combinedNotes, 0, 1000)
                : mb_substr($bagPrefix, 0, 1000);
        }

        $quote = QuoteRequest::create([
            'reference_code' => $pricing->generateReferenceCode(),
            'product_model_id' => $model->id,
            'product_finish_id' => $finish->id,
            'quantity' => $finalQuantity,
            'buyer_type' => $validated['buyer_type'],
            'wall_type' => $validated['wall_type'],
            'estimated_total_inr' => $breakdown['estimated_total_inr'],
            'customer_name' => $validated['customer_name'],
            'phone' => $validated['phone_normalized'],
            'email' => $validated['email'] ?? null,
            'city' => $validated['city'],
            'pincode' => $validated['pincode'],
            'notes' => $combinedNotes,
            'status' => 'new',
            'utm_source' => $validated['utm_source'] ?? $request->query('utm_source'),
            'ip_hash' => hash_hmac('sha256', (string) $request->ip(), (string) config('app.key')),
        ]);

        $quote->load(['productModel', 'productFinish']);

        // Dispatch queued confirmation / factory notification mail (safe under log driver locally)
        $factoryEmail = config('metalmagic.factory.email', 'factory@metalmagicindia.in');
        Mail::to($factoryEmail)->queue(new QuoteRequestReceivedMail($quote));
        if (! empty($quote->email)) {
            Mail::to($quote->email)->queue(new QuoteRequestReceivedMail($quote));
        }

        $confirmation = [
            'id' => $quote->id,
            'reference_code' => $quote->reference_code,
            'model_name' => $model->name,
            'finish_name' => $finish->name,
            'finish_door_hex' => $finish->door_hex,
            'finish_frame_hex' => $finish->frame_hex,
            'dimensions' => "{$model->height_mm} x {$model->width_mm} x {$model->depth_mm} mm",
            'quantity' => $quote->quantity,
            'buyer_type' => $quote->buyer_type,
            'wall_type' => $quote->wall_type,
            'pricing' => $breakdown,
            'bag_summary' => $bagSummaryLines,
            'customer_name' => $quote->customer_name,
            'phone' => $quote->phone,
            'city' => $quote->city,
            'pincode' => $quote->pincode,
            'whatsapp_url' => $pricing->buildWhatsAppUrl($quote),
            'created_at' => $quote->created_at?->toIso8601String(),
        ];

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'ok' => true,
                'quote' => $confirmation,
            ], 201);
        }

        return back()->with('quoteConfirmation', $confirmation);
    }
}
