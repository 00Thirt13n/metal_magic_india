<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\ProductFinish;
use App\Models\ProductModel;
use App\Models\QuoteRequest;
use App\Models\StoryChapter;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed Staff Admin User
        User::updateOrCreate(
            ['email' => config('metalmagic.admin.email', 'admin@metalmagicindia.in')],
            [
                'name' => 'Metal Magic Factory Desk',
                'password' => Hash::make(config('metalmagic.admin.password', 'MetalMagic@2026')),
                'email_verified_at' => now(),
            ]
        );

        // 2. Seed Product Models (2, 3, 4, and 5-Shelf Tiers)
        $modelsData = [
            [
                'slug' => '2-shelf-compact',
                'name' => '2-Shelf Compact',
                'shelves_count' => 2,
                'pair_capacity' => 6,
                'height_mm' => 710,
                'width_mm' => 500,
                'depth_mm' => 152,
                'steel_gauge_mm' => 0.80,
                'lock_count' => 1,
                'weight_kg' => 11.50,
                'base_price_inr' => 3850,
                'mrp_inr' => 5200,
                'preview_frame_index' => 295,
                'showcase_image_path' => '/assets/showcase/lifestyle-foyer-3shelf.webp',
                'is_featured' => false,
                'sort_order' => 1,
            ],
            [
                'slug' => '3-shelf-foyer',
                'name' => '3-Shelf Foyer',
                'shelves_count' => 3,
                'pair_capacity' => 9,
                'height_mm' => 1030,
                'width_mm' => 500,
                'depth_mm' => 152,
                'steel_gauge_mm' => 0.80,
                'lock_count' => 1,
                'weight_kg' => 16.00,
                'base_price_inr' => 5250,
                'mrp_inr' => 7200,
                'preview_frame_index' => 295,
                'showcase_image_path' => '/assets/showcase/lifestyle-foyer-3shelf.webp',
                'is_featured' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => '4-shelf-urban',
                'name' => '4-Shelf Urban',
                'shelves_count' => 4,
                'pair_capacity' => 12,
                'height_mm' => 1360,
                'width_mm' => 500,
                'depth_mm' => 152,
                'steel_gauge_mm' => 0.80,
                'lock_count' => 1,
                'weight_kg' => 21.00,
                'base_price_inr' => 6650,
                'mrp_inr' => 8900,
                'preview_frame_index' => 297,
                'showcase_image_path' => '/assets/showcase/studio-3shelf-open-white.webp',
                'is_featured' => false,
                'sort_order' => 3,
            ],
            [
                'slug' => '5-shelf-family-tower',
                'name' => '5-Shelf Family Tower',
                'shelves_count' => 5,
                'pair_capacity' => 15,
                'height_mm' => 1690,
                'width_mm' => 500,
                'depth_mm' => 152,
                'steel_gauge_mm' => 0.80,
                'lock_count' => 2,
                'weight_kg' => 26.50,
                'base_price_inr' => 8150,
                'mrp_inr' => 10900,
                'preview_frame_index' => 300,
                'showcase_image_path' => '/assets/showcase/lifestyle-corridor-5shelf.webp',
                'is_featured' => true,
                'sort_order' => 4,
            ],
        ];

        $models = [];
        foreach ($modelsData as $item) {
            $models[$item['slug']] = ProductModel::updateOrCreate(['slug' => $item['slug']], $item);
        }

        // 3. Seed Product Finishes
        $finishesData = [
            [
                'slug' => 'dual-tone-white-charcoal',
                'name' => 'Dual-Tone White & Charcoal',
                'frame_hex' => '#F2F1ED',
                'door_hex' => '#414946',
                'finish_spec' => '7-Tank Phosphated Oven-Baked Powder Coat',
                'price_delta_inr' => 0,
                'preview_frame_index' => 295,
                'is_default' => true,
                'sort_order' => 1,
            ],
            [
                'slug' => 'walnut-coffee-brown',
                'name' => 'Walnut Coffee Brown',
                'frame_hex' => '#74472D',
                'door_hex' => '#74472D',
                'finish_spec' => '7-Tank Phosphated Oven-Baked Powder Coat',
                'price_delta_inr' => 250,
                'preview_frame_index' => 291,
                'is_default' => false,
                'sort_order' => 2,
            ],
            [
                'slug' => 'midnight-navy-blue',
                'name' => 'Midnight Navy Blue',
                'frame_hex' => '#2A3D61',
                'door_hex' => '#2A3D61',
                'finish_spec' => '7-Tank Phosphated Oven-Baked Powder Coat',
                'price_delta_inr' => 250,
                'preview_frame_index' => 293,
                'is_default' => false,
                'sort_order' => 3,
            ],
            [
                'slug' => 'matte-architectural-ivory',
                'name' => 'Matte Architectural Ivory',
                'frame_hex' => '#EAE5DA',
                'door_hex' => '#DED7C8',
                'finish_spec' => '7-Tank Phosphated Oven-Baked Powder Coat',
                'price_delta_inr' => 150,
                'preview_frame_index' => 295,
                'is_default' => false,
                'sort_order' => 4,
            ],
        ];

        $finishes = [];
        foreach ($finishesData as $item) {
            $finishes[$item['slug']] = ProductFinish::updateOrCreate(['slug' => $item['slug']], $item);
        }

        // 4. Seed Verbatim 7-Band Story Chapters (Section 3.5)
        $chaptersData = [
            [
                'chapter_number' => 1,
                'slug' => 'arrival',
                'kicker' => 'METAL MAGIC INDIA · MUMBAI',
                'headline' => 'Make Room for Better Living.',
                'subline' => 'Thoughtfully engineered wall-mounted steel shoe storage that brings order, elegance, and open floor space back to your home.',
                'scroll_start' => 0.000,
                'scroll_end' => 0.135,
                'frame_start' => 1,
                'frame_end' => 26,
                'theme_polarity' => 'dark_foyer',
                'entrance_type' => 'blur_sharp',
                'is_active' => true,
            ],
            [
                'chapter_number' => 2,
                'slug' => 'silhouette',
                'kicker' => '152 MM SLIM PROFILE',
                'headline' => 'Six inches deep. Floor left clear.',
                'subline' => 'Mount it behind the main door or along a narrow passage. Sweep and mop right underneath.',
                'scroll_start' => 0.135,
                'scroll_end' => 0.270,
                'frame_start' => 27,
                'frame_end' => 60,
                'theme_polarity' => 'light_studio',
                'entrance_type' => 'grid_snap',
                'is_active' => true,
            ],
            [
                'chapter_number' => 3,
                'slug' => 'capacity',
                'kicker' => 'LINKED TILT-OUT ACTION',
                'headline' => 'One pull opens every shelf.',
                'subline' => 'Nine pairs stand angled inside three smooth compartments. Sneakers, heels, and daily flats, sorted in one motion.',
                'scroll_start' => 0.270,
                'scroll_end' => 0.420,
                'frame_start' => 61,
                'frame_end' => 120,
                'theme_polarity' => 'light_studio',
                'entrance_type' => 'drift_down',
                'is_active' => true,
            ],
            [
                'chapter_number' => 4,
                'slug' => 'engineering',
                'kicker' => '0.8 MM HEAVY-GAUGE CRCA STEEL',
                'headline' => 'Built for ten monsoons, not one.',
                'subline' => 'Phosphated mild steel, oven-baked anti-rust powder coat, and reinforced pivot hardware that never warps or bubbles.',
                'scroll_start' => 0.420,
                'scroll_end' => 0.575,
                'frame_start' => 121,
                'frame_end' => 186,
                'theme_polarity' => 'light_studio',
                'entrance_type' => 'scatter_assemble',
                'is_active' => true,
            ],
            [
                'chapter_number' => 5,
                'slug' => 'security',
                'kicker' => 'CENTRAL CAM LOCK',
                'headline' => 'Safe in shared hallways.',
                'subline' => 'One turn of the central chrome cam lock engages every linked compartment in shared apartment corridors. Twin keys included.',
                'scroll_start' => 0.575,
                'scroll_end' => 0.715,
                'frame_start' => 187,
                'frame_end' => 245,
                'theme_polarity' => 'dark_macro',
                'entrance_type' => 'word_punch',
                'is_active' => true,
            ],
            [
                'chapter_number' => 6,
                'slug' => 'airflow',
                'kicker' => 'CROSS-VENTILATED LOUVERS',
                'headline' => 'Closed cabinet. Open airflow.',
                'subline' => 'Laser-cut X vents on the front and both sides keep damp monsoon footwear dry and odor-free.',
                'scroll_start' => 0.715,
                'scroll_end' => 0.850,
                'frame_start' => 246,
                'frame_end' => 290,
                'theme_polarity' => 'light_studio',
                'entrance_type' => 'weave',
                'is_active' => true,
            ],
            [
                'chapter_number' => 7,
                'slug' => 'lineup',
                'kicker' => '3 FINISHES · 2 TO 5 SHELVES',
                'headline' => 'Sized for your wall. Finished for your home.',
                'subline' => 'Choose Dual-Tone Charcoal, Walnut Brown, or Midnight Navy in 2, 3, 4, or 5 shelf tiers.',
                'scroll_start' => 0.850,
                'scroll_end' => 1.000,
                'frame_start' => 291,
                'frame_end' => 300,
                'theme_polarity' => 'light_studio',
                'entrance_type' => 'word_rise_settle',
                'is_active' => true,
            ],
        ];

        foreach ($chaptersData as $chapter) {
            StoryChapter::updateOrCreate(['chapter_number' => $chapter['chapter_number']], $chapter);
        }

        // 5. Seed Verified Customer Testimonials (Zero em dashes, zero banned words)
        $testimonialsData = [
            [
                'customer_name' => 'Rohan Deshmukh',
                'city' => 'Powai, Mumbai',
                'buyer_type' => 'Homeowner',
                'rating' => 5,
                'quote' => 'Our foyer passage is barely three feet wide. Mounting the 3-shelf rack flush to the wall gave us space for nine pairs while leaving the floor totally open for daily mopping. Two Mumbai monsoons later, there is not a single rust bubble.',
                'model_purchased' => '3-Shelf Foyer · Dual-Tone White & Charcoal',
                'is_featured' => true,
            ],
            [
                'customer_name' => 'Ananya Kulkarni',
                'city' => 'Baner, Pune',
                'buyer_type' => 'Interior Designer',
                'rating' => 5,
                'quote' => 'We specify Metal Magic cabinets across compact 2BHK and 3BHK turnkey flats because the 152 mm projection clears main-door handles cleanly. The Walnut Brown finish matches teak entry doors without looking industrial.',
                'model_purchased' => '4-Shelf Urban · Walnut Coffee Brown',
                'is_featured' => true,
            ],
            [
                'customer_name' => 'Sandeep Nair',
                'city' => 'Hiranandani Estate, Thane',
                'buyer_type' => 'Society Bulk',
                'rating' => 5,
                'quote' => 'Our wing coordinated a 14-unit order directly from the Sakinaka factory. Every family got the 5-shelf dual-lock tower for the outside lobby. The steel sheet feels solid when the trays tilt out, and the cam lock keeps sports shoes secure.',
                'model_purchased' => '5-Shelf Family Tower · Dual-Tone White & Charcoal',
                'is_featured' => true,
            ],
            [
                'customer_name' => 'Meenakshi Iyer',
                'city' => 'Indiranagar, Bengaluru',
                'buyer_type' => 'Homeowner',
                'rating' => 5,
                'quote' => 'Our previous engineered wood shoe box swelled in one rainy season and smelled stale whenever we opened it. The laser-cut X vents on the front and sides keep running shoes completely dry overnight.',
                'model_purchased' => '3-Shelf Foyer · Midnight Navy Blue',
                'is_featured' => true,
            ],
            [
                'customer_name' => 'Vikramaditya Joshi',
                'city' => 'Vashi, Navi Mumbai',
                'buyer_type' => 'Homeowner',
                'rating' => 5,
                'quote' => 'I wear UK 11 running shoes and was skeptical about a six-inch wall depth. Because the trays tilt inward at an angle, all three of my formal and running pairs slide in cleanly with room to spare.',
                'model_purchased' => '4-Shelf Urban · Dual-Tone White & Charcoal',
                'is_featured' => false,
            ],
            [
                'customer_name' => 'Priyanka Malhotra',
                'city' => 'Gurugram',
                'buyer_type' => 'Interior Designer',
                'rating' => 5,
                'quote' => 'Direct factory dispatch reached our Gurugram site in four days with zero transit dents. The mounting template and brick anchors inside the box meant our carpenter finished installation in twenty minutes.',
                'model_purchased' => '5-Shelf Family Tower · Matte Architectural Ivory',
                'is_featured' => false,
            ],
        ];

        foreach ($testimonialsData as $testimonial) {
            Testimonial::updateOrCreate(
                [
                    'customer_name' => $testimonial['customer_name'],
                    'city' => $testimonial['city'],
                ],
                $testimonial
            );
        }

        // 6. Seed Straight Answers FAQ (Exact 6 real buyer objections from Section 3.7 #6)
        $faqsData = [
            [
                'question' => 'Will it rust in Mumbai humidity or rainy balconies?',
                'answer' => 'No. Every panel is stamped from 0.8 mm heavy-gauge CRCA mild steel, treated through a 7-tank zinc-phosphate anti-corrosion wash, and cured with an oven-baked epoxy-polyester powder coat at 200 C. Unlike thin unbranded iron boxes sprayed with wet enamel, the finish resists bubbling in coastal sea air and damp corridors. For open rain-lashed balconies, keep the cabinet under an overhead chajja or roof cover.',
                'category' => 'durability',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'question' => 'Can my shoes breathe inside a closed metal cabinet?',
                'answer' => 'Yes. Each drawer front carries dual laser-cut X louver channels, paired with matching side-wall exhaust vents along the left and right body frames. Cool room air enters through the lower front slots while warm damp air escapes sideways, preventing stale odor and fungal buildup even during peak monsoon months.',
                'category' => 'durability',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'question' => 'What if I live in a rented flat or have weak plaster walls?',
                'answer' => 'Wall mounting uses only four concealed rear keyhole anchor points (six points on the 5-shelf tower) that leave tiny 8 mm plug holes easily puttied when moving out. Solid RCC concrete and red-brick walls use the included heavy-duty expansion sleeve bolts. For AAC blocks, hollow bricks, or gypsum partition walls, select Drywall / Partition in the configurator and we pack specialized heavy-load toggle anchors at no extra charge.',
                'category' => 'installation',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'question' => 'Do men\'s UK 11 sneakers or heels fit inside a 6-inch depth?',
                'answer' => 'Yes. While the outer cabinet projects only 152 mm (6 inches) from the wall, shoes stand diagonally inside the tilt-out pocket rather than lying flat end-to-end. Standard men\'s UK 10 and UK 11 sneakers, formal derbies, wedges, and everyday flats fit three pairs per shelf cleanly. High-top basketball boots or tall winter boots over 140 mm ankle height should be checked against our inner tray spec sheet.',
                'category' => 'sizing',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'question' => 'How does the central cam lock work on 3-shelf vs 5-shelf models?',
                'answer' => 'On 2-shelf, 3-shelf, and 4-shelf models, a single internal steel linkage bar connects all drawers together: pulling the top lip opens every compartment simultaneously, and turning the top chrome cam lock deadbolts all trays in one motion. On the tall 5-shelf Family Tower, the cabinet splits into two independent zones with Dual Cam Locks (one on Shelf 1 securing Tiers 1 and 2, and a second on Shelf 3 securing Tiers 3, 4, and 5) so tall loads stay effortless to open. Twin brass-nickel keys are supplied per lock.',
                'category' => 'sizing',
                'sort_order' => 5,
                'is_active' => true,
            ],
            [
                'question' => 'Do you ship outside Mumbai and handle bulk/dealer orders?',
                'answer' => 'Yes. All units ship factory-direct from our Sakinaka, Mumbai manufacturing floor in triple-layer corrugated corner-guarded cartons across Maharashtra, Bengaluru, Pune, Delhi NCR, Hyderabad, Ahmedabad, and pan-India pin codes within 2 to 6 working days. Interior designers, housing societies ordering 5+ units, and regional dealers receive dedicated trade pricing and custom RAL powder-coat color runs.',
                'category' => 'shipping',
                'sort_order' => 6,
                'is_active' => true,
            ],
        ];

        foreach ($faqsData as $faq) {
            Faq::updateOrCreate(['sort_order' => $faq['sort_order']], $faq);
        }

        // 7. Seed Realistic Sample Quote Requests for Admin Dashboard
        if (QuoteRequest::count() === 0) {
            $sampleQuotes = [
                [
                    'reference_code' => 'MM-2026-4108',
                    'product_model_id' => $models['3-shelf-foyer']->id,
                    'product_finish_id' => $finishes['dual-tone-white-charcoal']->id,
                    'quantity' => 1,
                    'buyer_type' => 'homeowner',
                    'wall_type' => 'concrete_brick',
                    'estimated_total_inr' => 5250,
                    'customer_name' => 'Siddharth Gokhale',
                    'phone' => '9820114422',
                    'email' => 'siddharth.g@example.in',
                    'city' => 'Mumbai',
                    'pincode' => '400050',
                    'notes' => 'Bandra West apartment foyer wall, need Saturday morning delivery.',
                    'status' => 'quoted',
                    'utm_source' => 'direct',
                    'ip_hash' => hash('sha256', 'seed-1'),
                ],
                [
                    'reference_code' => 'MM-2026-4119',
                    'product_model_id' => $models['5-shelf-family-tower']->id,
                    'product_finish_id' => $finishes['walnut-coffee-brown']->id,
                    'quantity' => 6,
                    'buyer_type' => 'interior_designer',
                    'wall_type' => 'drywall_partition',
                    'estimated_total_inr' => 47376,
                    'customer_name' => 'Neha Sawant Studio',
                    'phone' => '9833227711',
                    'email' => 'studio@nehasawant.in',
                    'city' => 'Pune',
                    'pincode' => '411045',
                    'notes' => 'Turnkey residential handover in Baner. Need AAC block fasteners.',
                    'status' => 'contacted',
                    'utm_source' => 'indiamart',
                    'ip_hash' => hash('sha256', 'seed-2'),
                ],
                [
                    'reference_code' => 'MM-2026-4124',
                    'product_model_id' => $models['4-shelf-urban']->id,
                    'product_finish_id' => $finishes['midnight-navy-blue']->id,
                    'quantity' => 12,
                    'buyer_type' => 'bulk_dealer',
                    'wall_type' => 'concrete_brick',
                    'estimated_total_inr' => 72864,
                    'customer_name' => 'Apex Hardware & Home',
                    'phone' => '9819005544',
                    'email' => 'purchase@apexhome.in',
                    'city' => 'Navi Mumbai',
                    'pincode' => '400703',
                    'notes' => 'Society group order for Vashi Sector 17 wing B.',
                    'status' => 'new',
                    'utm_source' => 'organic',
                    'ip_hash' => hash('sha256', 'seed-3'),
                ],
            ];

            foreach ($sampleQuotes as $quote) {
                QuoteRequest::create($quote);
            }
        }
    }
}
