<?php

namespace App\Http\Controllers;

use App\Models\Faq;
use App\Models\ProductFinish;
use App\Models\ProductModel;
use App\Models\StoryChapter;
use App\Models\Testimonial;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Home', [
            'models' => ProductModel::orderBy('sort_order')->get(),
            'finishes' => ProductFinish::orderBy('sort_order')->get(),
            'chapters' => StoryChapter::where('is_active', true)
                ->orderBy('chapter_number')
                ->get(),
            'testimonials' => Testimonial::orderByDesc('is_featured')
                ->orderBy('id')
                ->get(),
            'faqs' => Faq::where('is_active', true)
                ->orderBy('sort_order')
                ->get(),
            'heroSlides' => config('metalmagic.assets.hero_slides'),
            'features' => config('metalmagic.features'),
            'assets' => [
                'brands' => config('metalmagic.assets.brands'),
                'showcase' => config('metalmagic.assets.showcase'),
            ],
            'factory' => config('metalmagic.factory'),
        ]);
    }
}
