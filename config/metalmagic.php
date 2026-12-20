<?php

return [
    'factory' => [
        'name' => 'Metal Magic (India)',
        'city' => 'Mumbai',
        'district' => 'Sakinaka, Andheri East',
        'address' => env(
            'FACTORY_ADDRESS',
            'Unit 14, Saki Vihar Industrial Estate, Sakinaka, Andheri East, Mumbai 400072, Maharashtra'
        ),
        'phone' => env('FACTORY_PHONE', '+91 98204 56789'),
        'whatsapp' => env('FACTORY_WHATSAPP', '919820456789'),
        'email' => env('MAIL_FROM_ADDRESS', 'factory@metalmagicindia.in'),
        'hours' => 'Mon to Sat, 9:30 AM to 7:00 PM IST',
        'dispatch_lead_time' => 'Dispatched in 48 hours from Sakinaka, Mumbai',
        'rating' => [
            'score' => '5.0',
            'count' => '420+',
            'platforms' => 'Verified IndiaMART & Justdial Factory Rating',
        ],
    ],

    'admin' => [
        'email' => env('ADMIN_EMAIL', 'admin@metalmagicindia.in'),
        'password' => env('ADMIN_PASSWORD', 'MetalMagic@2026'),
    ],

    'assets' => [
        'brands' => [
            'logo_512' => '/assets/brands/mm-logo-512.webp',
            'emblem_192' => '/assets/brands/mm-emblem-192.webp',
            'emblem_square' => '/assets/brands/mm-emblem-square.png',
            'og_image' => '/assets/brands/og-metal-magic-india.jpg',
        ],
        'showcase' => [
            'foyer_3shelf' => '/assets/showcase/lifestyle-foyer-3shelf.webp',
            'foyer_before' => '/assets/showcase/foyer-before.webp',
            'problem_entryway' => '/assets/showcase/problem-entryway.webp',
            'corridor_4shelf' => '/assets/showcase/lifestyle-corridor-4shelf.webp',
            'corridor_5shelf' => '/assets/showcase/lifestyle-corridor-5shelf.webp',
            'gallery_walnut' => '/assets/showcase/lifestyle-gallery-walnut.webp',
            'studio_open_3shelf' => '/assets/products/studio-open-trays.webp',
        ],
        'sequence' => [
            'frame_count' => 300,
            'poster_avif' => '/assets/sequence/hero-poster.avif',
            'poster_webp' => '/assets/sequence/hero-poster.webp',
            'poster_width' => 3840,
            'poster_height' => 2160,
            'tiers' => [
                'desktop' => [
                    'min_width' => 1024,
                    'width' => 3840,
                    'height' => 2160,
                    'base_path' => '/assets/sequence/desktop',
                    'pattern' => '/assets/sequence/desktop/frame-{index}.webp',
                    'total_bytes_approx' => 24000000,
                ],
                'tablet' => [
                    'min_width' => 721,
                    'width' => 1920,
                    'height' => 1080,
                    'base_path' => '/assets/sequence/tablet',
                    'pattern' => '/assets/sequence/tablet/frame-{index}.webp',
                    'total_bytes_approx' => 9800000,
                ],
                'mobile' => [
                    'min_width' => 0,
                    'width' => 1280,
                    'height' => 720,
                    'base_path' => '/assets/sequence/mobile',
                    'pattern' => '/assets/sequence/mobile/frame-{index}.webp',
                    'total_bytes_approx' => 5400000,
                ],
            ],
            'variants' => [
                ['frame' => 291, 'label' => 'Walnut Brown · 3-Shelf', 'model_slug' => '3-shelf-foyer', 'finish_slug' => 'walnut-coffee-brown'],
                ['frame' => 293, 'label' => 'Midnight Navy · 3-Shelf', 'model_slug' => '3-shelf-foyer', 'finish_slug' => 'midnight-navy-blue'],
                ['frame' => 295, 'label' => 'Dual-Tone · 3-Shelf', 'model_slug' => '3-shelf-foyer', 'finish_slug' => 'dual-tone-white-charcoal'],
                ['frame' => 297, 'label' => 'Dual-Tone · 4-Shelf', 'model_slug' => '4-shelf-urban', 'finish_slug' => 'dual-tone-white-charcoal'],
                ['frame' => 300, 'label' => 'Dual-Tone · 5-Shelf Dual Lock', 'model_slug' => '5-shelf-family-tower', 'finish_slug' => 'dual-tone-white-charcoal'],
            ],
        ],
    ],
];
