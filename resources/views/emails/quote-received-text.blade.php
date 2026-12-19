Metal Magic (India) - Direct Factory Quote Confirmation

Quote Reference: {{ $quote->reference_code }}
Customer: {{ $quote->customer_name }}
Phone / WhatsApp: +91 {{ $quote->phone }}
Location: {{ $quote->city }} - {{ $quote->pincode }}

Configured Cabinet:
- Model: {{ $quote->productModel->name }} ({{ $quote->productModel->pair_capacity }} Pairs, {{ $quote->productModel->height_mm }} x {{ $quote->productModel->width_mm }} x {{ $quote->productModel->depth_mm }} mm)
- Finish: {{ $quote->productFinish->name }}
- Quantity: {{ $quote->quantity }}
- Buyer Type: {{ $quote->buyer_type }}
- Wall Fastener Kit: {{ $quote->wall_type }}
- Estimated Factory Total: INR {{ number_format($quote->estimated_total_inr) }}

@if($quote->notes)
Notes: {{ $quote->notes }}
@endif

Factory Desk: {{ config('metalmagic.factory.address') }}
Phone: {{ config('metalmagic.factory.phone') }}
