<!DOCTYPE html>
@php
    // Branded boot splash is disabled by default so the Hero Carousel paints immediately (best LCP).
    $showBootSplash = (bool) config('metalmagic.features.boot_splash', false) && ! request()->is('admin', 'admin/*');
    $splashLogo = (string) config('metalmagic.assets.brands.logo_512', '/assets/brands/mm-logo-512.webp');
@endphp
<html lang="en" @class(['mm-preloading' => $showBootSplash])>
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
        {{-- Preload High-Priority Responsive Hero Carousel Slide 1 (LCP Candidate) --}}
        <link
            rel="preload"
            as="image"
            type="image/avif"
            imagesrcset="/assets/hero/hero-01-foyer-640w.avif 640w, /assets/hero/hero-01-foyer-1024w.avif 1024w, /assets/hero/hero-01-foyer-1600w.avif 1600w"
            imagesizes="100vw"
            fetchpriority="high"
        >
    @endif

    {{-- Three-Part Architectural Typography: Cormorant Garamond (Display) + Manrope (Interface) + IBM Plex Mono (Technical) --}}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=IBM+Plex+Mono:wght@400;500&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">

    @if($showBootSplash)
        <link rel="preload" as="image" href="{{ $splashLogo }}" type="image/webp">
        {{--
            Boot splash styles are inlined on purpose: they must paint before the JS/CSS
            bundle arrives (Vite injects app.css through JS in development). The React
            controller in resources/js/lib/brandPreloader.ts adopts this exact DOM and
            drives progress + the exit choreography with Motion.
        --}}
        <style>
            .mmpl{position:fixed;inset:0;z-index:100;display:grid;place-items:center;color:#FAFAF8;font-family:'Manrope',system-ui,-apple-system,sans-serif;animation:mmpl-failsafe .4s ease 10s forwards}
            .mmpl.is-claimed{animation:none}
            .mmpl-backdrop{position:absolute;inset:0;background:#15181C;clip-path:inset(0 0 0 0)}
            .mmpl-backdrop::after{content:"";position:absolute;inset:0;background:radial-gradient(55% 45% at 38% 38%,rgba(240,120,60,.14),transparent 70%),radial-gradient(55% 45% at 64% 62%,rgba(36,108,180,.18),transparent 70%)}
            .mmpl-stage{position:relative;display:flex;flex-direction:column;align-items:center;padding:1.5rem;text-align:center}
            .mmpl-dial{position:relative;width:13rem;height:13rem;display:grid;place-items:center}
            .mmpl-ticks,.mmpl-ring{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
            .mmpl-ticks line{stroke:rgba(243,240,233,.2);stroke-width:1;stroke-linecap:round}
            .mmpl-ticks line.is-major{stroke:rgba(243,240,233,.48);stroke-width:1.4}
            .mmpl-ring{transform:rotate(-90deg)}
            .mmpl-ring-track{fill:none;stroke:rgba(243,240,233,.1);stroke-width:1.5}
            .mmpl-ring-progress{fill:none;stroke:#F7A04E;stroke-width:2;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100}
            .mmpl-emblem{position:relative;width:68%;height:68%;object-fit:contain;will-change:transform}
            .mmpl-word{margin:1.75rem 0 0;font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:1.9rem;line-height:1.1;letter-spacing:-.015em}
            .mmpl-word span{font-weight:400;color:#D4D3CE}
            .mmpl-meta{margin:.6rem 0 0;display:flex;align-items:baseline;gap:.75rem;font-size:.8125rem;color:#A8AAA7}
            .mmpl-pct{min-width:3ch;text-align:right;font-family:'IBM Plex Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums;color:#F7A04E}
            .mmpl-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
            html.mm-preloading #nav-brand-logo-slot{opacity:0}
            @media (min-width:640px){.mmpl-dial{width:15rem;height:15rem}.mmpl-word{font-size:2.25rem}}
            @media (prefers-reduced-motion:no-preference){
                #mm-boot-splash .mmpl-emblem{animation:mmpl-engage .95s cubic-bezier(.22,1,.36,1) both}
                #mm-boot-splash .mmpl-ticks{animation:mmpl-fade .6s ease-out,mmpl-spin 40s linear infinite}
                #mm-boot-splash .mmpl-word{animation:mmpl-rise .7s cubic-bezier(.22,1,.36,1) .25s both}
                #mm-boot-splash .mmpl-meta{animation:mmpl-rise .7s cubic-bezier(.22,1,.36,1) .38s both}
            }
            @keyframes mmpl-engage{from{opacity:0;transform:rotate(-150deg) scale(.6)}to{opacity:1;transform:none}}
            @keyframes mmpl-fade{from{opacity:0}}
            @keyframes mmpl-spin{to{rotate:360deg}}
            @keyframes mmpl-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
            @keyframes mmpl-failsafe{to{opacity:0;visibility:hidden}}
        </style>
        <noscript><style>.mmpl{display:none!important}html.mm-preloading #nav-brand-logo-slot{opacity:1}</style></noscript>
    @endif

    @routes
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body class="bg-[#F3F0E9] text-[var(--text-primary)] antialiased selection:bg-[#C4520F] selection:text-[#FAFAF8]">
    @if($showBootSplash)
        <div id="mm-boot-splash" class="mmpl" role="status" aria-live="polite">
            <div class="mmpl-backdrop" data-mmpl="backdrop"></div>
            <div class="mmpl-stage">
                <div class="mmpl-dial">
                    <svg class="mmpl-ticks" data-mmpl="ticks" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
                        @for($i = 0; $i < 60; $i++)
                            <line x1="100" y1="5" x2="100" y2="{{ $i % 5 === 0 ? 15 : 11 }}" transform="rotate({{ $i * 6 }} 100 100)" @class(['is-major' => $i % 5 === 0])></line>
                        @endfor
                    </svg>
                    <svg class="mmpl-ring" data-mmpl="ring" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
                        <circle class="mmpl-ring-track" cx="100" cy="100" r="88" pathLength="100"></circle>
                        <circle class="mmpl-ring-progress" data-mmpl="progress" cx="100" cy="100" r="88" pathLength="100"></circle>
                    </svg>
                    <img class="mmpl-emblem" data-mmpl="emblem" src="{{ $splashLogo }}" alt="" width="512" height="512" decoding="async" fetchpriority="high">
                </div>
                <p class="mmpl-word" data-mmpl="word">Metal Magic <span>(India)</span></p>
                <p class="mmpl-meta" data-mmpl="meta">
                    <span>Wall-mounted steel storage, made in Mumbai</span>
                    <span class="mmpl-pct" data-mmpl="pct" aria-hidden="true">0%</span>
                </p>
                <span class="mmpl-sr" data-mmpl="status">Loading Metal Magic (India)</span>
            </div>
        </div>
    @endif
    @inertia
</body>
</html>
