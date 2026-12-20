<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductFinish;
use App\Models\ProductModel;
use App\Models\QuoteRequest;
use App\Services\PricingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class QuoteDashboardController extends Controller
{
    public function index(Request $request, PricingService $pricing): Response
    {
        $statusFilter = $request->string('status')->toString();
        $buyerFilter = $request->string('buyer_type')->toString();
        $search = trim($request->string('search')->toString());

        $query = QuoteRequest::with(['productModel', 'productFinish'])
            ->latest('created_at');

        if (in_array($statusFilter, QuoteRequest::STATUSES, true)) {
            $query->where('status', $statusFilter);
        }

        if (in_array($buyerFilter, QuoteRequest::BUYER_TYPES, true)) {
            $query->where('buyer_type', $buyerFilter);
        }

        if ($search !== '') {
            $query->where(function ($sub) use ($search) {
                $sub->where('reference_code', 'like', "%{$search}%")
                    ->orWhere('customer_name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('pincode', 'like', "%{$search}%");
            });
        }

        $quotes = $query->limit(150)->get()->map(function (QuoteRequest $q) use ($pricing) {
            return [
                'id' => $q->id,
                'reference_code' => $q->reference_code,
                'model_name' => $q->productModel?->name ?? 'Unknown Model',
                'finish_name' => $q->productFinish?->name ?? 'Unknown Finish',
                'finish_door_hex' => $q->productFinish?->door_hex ?? '#414946',
                'quantity' => $q->quantity,
                'buyer_type' => $q->buyer_type,
                'wall_type' => $q->wall_type,
                'estimated_total_inr' => $q->estimated_total_inr,
                'customer_name' => $q->customer_name,
                'phone' => $q->phone,
                'email' => $q->email,
                'city' => $q->city,
                'pincode' => $q->pincode,
                'notes' => $q->notes,
                'status' => $q->status,
                'whatsapp_url' => $pricing->buildWhatsAppUrl($q),
                'created_at' => $q->created_at?->format('d M Y, H:i'),
            ];
        });

        $stats = [
            'total_leads' => QuoteRequest::count(),
            'new_leads' => QuoteRequest::where('status', 'new')->count(),
            'pipeline_inr' => (int) QuoteRequest::whereIn('status', ['new', 'contacted', 'quoted'])->sum('estimated_total_inr'),
            'converted_inr' => (int) QuoteRequest::where('status', 'converted')->sum('estimated_total_inr'),
        ];

        return Inertia::render('Admin/Quotes', [
            'quotes' => $quotes,
            'stats' => $stats,
            'filters' => [
                'status' => $statusFilter,
                'buyer_type' => $buyerFilter,
                'search' => $search,
            ],
            'statuses' => QuoteRequest::STATUSES,
            'buyerTypes' => QuoteRequest::BUYER_TYPES,
            'models' => ProductModel::orderBy('sort_order')->get(),
            'finishes' => ProductFinish::orderBy('sort_order')->get(),
            'factory' => config('metalmagic.factory'),
            'assets' => [
                'brands' => config('metalmagic.assets.brands'),
            ],
        ]);
    }

    public function updateStatus(Request $request, QuoteRequest $quote): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(QuoteRequest::STATUSES)],
        ]);

        $quote->update(['status' => $validated['status']]);

        return back()->with('success', "Updated {$quote->reference_code} status to {$validated['status']}.");
    }

    public function updateModel(Request $request, ProductModel $productModel): RedirectResponse
    {
        $validated = $request->validate([
            'base_price_inr' => ['required', 'integer', 'min:500', 'max:200000'],
            'mrp_inr' => ['required', 'integer', 'min:500', 'max:250000'],
            'is_featured' => ['sometimes', 'boolean'],
        ]);

        $productModel->update($validated);

        return back()->with('success', "Updated pricing for {$productModel->name}.");
    }

    public function updateFinish(Request $request, ProductFinish $productFinish): RedirectResponse
    {
        $validated = $request->validate([
            'price_delta_inr' => ['required', 'integer', 'min:-2000', 'max:20000'],
            'finish_spec' => ['required', 'string', 'max:160'],
        ]);

        $productFinish->update($validated);

        return back()->with('success', "Updated {$productFinish->name} finish settings.");
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $statusFilter = $request->string('status')->toString();

        $query = QuoteRequest::with(['productModel', 'productFinish'])->latest('created_at');
        if (in_array($statusFilter, QuoteRequest::STATUSES, true)) {
            $query->where('status', $statusFilter);
        }

        $filename = 'metal-magic-quotes-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($query) {
            $out = fopen('php://output', 'w');
            fputcsv($out, [
                'Reference Code',
                'Status',
                'Created At',
                'Customer Name',
                'Phone',
                'Email',
                'City',
                'Pincode',
                'Buyer Type',
                'Wall Type',
                'Model',
                'Finish',
                'Quantity',
                'Estimated Total (INR)',
                'Notes',
            ]);

            $query->chunk(200, function ($rows) use ($out) {
                foreach ($rows as $row) {
                    fputcsv($out, [
                        $this->sanitizeCsvCell($row->reference_code),
                        $this->sanitizeCsvCell($row->status),
                        $this->sanitizeCsvCell($row->created_at?->toDateTimeString() ?? ''),
                        $this->sanitizeCsvCell($row->customer_name),
                        $this->sanitizeCsvCell($row->phone),
                        $this->sanitizeCsvCell($row->email ?? ''),
                        $this->sanitizeCsvCell($row->city),
                        $this->sanitizeCsvCell($row->pincode),
                        $this->sanitizeCsvCell($row->buyer_type),
                        $this->sanitizeCsvCell($row->wall_type),
                        $this->sanitizeCsvCell($row->productModel?->name ?? ''),
                        $this->sanitizeCsvCell($row->productFinish?->name ?? ''),
                        $row->quantity,
                        $row->estimated_total_inr,
                        $this->sanitizeCsvCell($row->notes ?? ''),
                    ]);
                }
            });

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) in exported CSV cells.
     */
    private function sanitizeCsvCell(?string $value): string
    {
        $str = (string) ($value ?? '');
        if ($str !== '' && preg_match('/^[=+\-@\t\r]/', $str) === 1) {
            return "'".$str;
        }

        return $str;
    }
}
