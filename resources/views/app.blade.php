<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="theme-color" content="#191B1B">

    <title inertia>Metal Magic (India) | Thoughtfully Engineered Wall-Mounted Steel Storage</title>
    <meta name="description" inertia="description" content="Thoughtfully engineered slim 152 mm wall-mounted CRCA steel shoe storage manufactured in Mumbai. Bring order, architectural elegance, and reclaimed floor space back to your home.">

    @php
        $baseUrl = rtrim(request()->getSchemeAndHttpHost() ?: (string) config('app.url'), '/');
        $ogImage = $baseUrl . '/assets/brands/og-metal-magic-india.jpg';
        $canonicalUrl = $baseUrl . (request()->getPathInfo() === '/' ? '/' : rtrim(request()->getPathInfo(), '/'));
        $factory = config('metalmagic.factory');
        $orgSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => $factory['name'] ?? 'Metal Magic (India)',
            'url' => $baseUrl,
            'logo' => $baseUrl . '/assets/brands/mm-emblem-square.png',
            'email' => $factory['email'] ?? 'factory@metalmagicindia.in',
            'telephone' => $factory['phone'] ?? '+91 98204 56789',
            'address' => [
                '@type' => 'PostalAddress',
                'streetAddress' => $factory['address'] ?? 'Unit 14, Saki Vihar Industrial Estate, Sakinaka, Andheri East',
                'addressLocality' => 'Mumbai',
                'addressRegion' => 'Maharashtra',
                'postalCode' => '400072',
                'addressCountry' => 'IN',
            ],
        ];
    @endphp
    <link rel="canonical" href="{{ $canonicalUrl }}">
    <link rel="icon" type="image/webp" href="/assets/brands/mm-emblem-192.webp">
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="apple-touch-icon" href="/assets/brands/mm-emblem-square.png">

    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Metal Magic (India)">
    <meta property="og:title" inertia="og:title" content="Metal Magic (India) | Thoughtfully Engineered Wall-Mounted Shoe Storage">
    <meta property="og:description" inertia="og:description" content="Slim 152 mm wall-mounted CRCA steel shoe cabinets with oven-baked powder coat, laser-cut ventilation, and central cam locks. Direct from Sakinaka, Mumbai.">
    <meta property="og:url" content="{{ $canonicalUrl }}">
    <meta property="og:image" content="{{ $ogImage }}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Metal Magic (India) | Wall-Mounted Steel Shoe Storage">
    <meta name="twitter:description" content="152 mm slim profile, 0.8 mm powder-coated CRCA steel, central cam lock, cross-ventilated louvers. Manufactured in Mumbai.">
    <meta name="twitter:image" content="{{ $ogImage }}">

    <script type="application/ld+json">{!! json_encode($orgSchema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>

    @if(request()->is('/'))
        {{-- Preload High-Priority Hero Sequence Poster (LCP Candidate) --}}
        <link rel="preload" as="image" href="/assets/sequence/hero-poster.webp" type="image/webp" fetchpriority="high">
    @endif

    {{-- Three-Part Architectural Typography: Cormorant Garamond (Display) + Manrope (Interface) + IBM Plex Mono (Technical) --}}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=IBM+Plex+Mono:wght@400;500&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">

    @routes
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body class="bg-[#F3F0E9] text-[var(--text-primary)] antialiased selection:bg-[#B9653D] selection:text-[#FAFAF8]">
    @inertia
</body>
</html>
