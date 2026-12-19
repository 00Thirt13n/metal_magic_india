<?php

namespace App\Http\Controllers;

use App\Models\ProductFinish;
use App\Models\ProductModel;
use App\Services\PricingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CatalogApiController extends Controller
{
    public function index(Request $request, PricingService $pricing): JsonResponse
    {
        $models = ProductModel::orderBy('sort_order')->get();
        $finishes = ProductFinish::orderBy('sort_order')->get();

        $estimate = null;
        if ($request->filled(['model_id', 'finish_id'])) {
            $model = $models->firstWhere('id', (int) $request->query('model_id'));
            $finish = $finishes->firstWhere('id', (int) $request->query('finish_id'));
            if ($model && $finish) {
                $estimate = $pricing->calculate(
                    $model,
                    $finish,
                    (int) $request->query('quantity', 1),
                    (string) $request->query('buyer_type', 'homeowner')
                );
            }
        }

        return response()->json([
            'models' => $models,
            'finishes' => $finishes,
            'estimate' => $estimate,
            'availability' => [
                'in_stock' => true,
                'dispatch_lead_time' => config('metalmagic.factory.dispatch_lead_time'),
                'factory_city' => config('metalmagic.factory.city'),
            ],
        ]);
    }
}
