<?php

namespace App\Http\Controllers;

use App\Models\Faq;
use App\Models\ProductFinish;
use App\Models\ProductModel;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function collection(): Response
    {
        return Inertia::render('Collection', [
            'models' => ProductModel::orderBy('sort_order')->get(),
            'finishes' => ProductFinish::orderBy('sort_order')->get(),
            'assets' => [
                'brands' => config('metalmagic.assets.brands'),
                'showcase' => config('metalmagic.assets.showcase'),
            ],
            'factory' => config('metalmagic.factory'),
        ]);
    }

    public function product(ProductModel $productModel): Response
    {
        $allModels = ProductModel::orderBy('sort_order')->get();
        $finishes = ProductFinish::orderBy('sort_order')->get();
        $faqs = Faq::where('is_active', true)->orderBy('sort_order')->get();
        $relatedModels = $allModels->where('id', '!=', $productModel->id)->values();

        return Inertia::render('ProductShow', [
            'product' => $productModel,
            'models' => $allModels,
            'relatedModels' => $relatedModels,
            'finishes' => $finishes,
            'faqs' => $faqs,
            'assets' => [
                'brands' => config('metalmagic.assets.brands'),
                'showcase' => config('metalmagic.assets.showcase'),
            ],
            'factory' => config('metalmagic.factory'),
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('About', [
            'models' => ProductModel::orderBy('sort_order')->get(),
            'finishes' => ProductFinish::orderBy('sort_order')->get(),
            'assets' => [
                'brands' => config('metalmagic.assets.brands'),
                'showcase' => config('metalmagic.assets.showcase'),
            ],
            'factory' => config('metalmagic.factory'),
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('Contact', [
            'models' => ProductModel::orderBy('sort_order')->get(),
            'finishes' => ProductFinish::orderBy('sort_order')->get(),
            'assets' => [
                'brands' => config('metalmagic.assets.brands'),
                'showcase' => config('metalmagic.assets.showcase'),
            ],
            'factory' => config('metalmagic.factory'),
        ]);
    }

    public function policies(): Response
    {
        return Inertia::render('Policies', [
            'faqs' => Faq::where('is_active', true)->orderBy('sort_order')->get(),
            'assets' => [
                'brands' => config('metalmagic.assets.brands'),
                'showcase' => config('metalmagic.assets.showcase'),
            ],
            'factory' => config('metalmagic.factory'),
        ]);
    }

    public function sitemap(): HttpResponse
    {
        $baseUrl = rtrim(request()->getSchemeAndHttpHost() ?: (string) config('app.url'), '/');
        $today = now()->toDateString();

        $urls = [
            ['loc' => $baseUrl.'/', 'changefreq' => 'weekly', 'priority' => '1.0'],
            ['loc' => $baseUrl.'/collection', 'changefreq' => 'weekly', 'priority' => '0.9'],
            ['loc' => $baseUrl.'/about', 'changefreq' => 'monthly', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/contact', 'changefreq' => 'monthly', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/policies', 'changefreq' => 'monthly', 'priority' => '0.6'],
        ];

        ProductModel::orderBy('sort_order')->get()->each(function (ProductModel $model) use (&$urls, $baseUrl) {
            $urls[] = [
                'loc' => $baseUrl.'/products/'.$model->slug,
                'changefreq' => 'weekly',
                'priority' => '0.85',
            ];
        });

        $xml = ['<?xml version="1.0" encoding="UTF-8"?>'];
        $xml[] = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach ($urls as $item) {
            $xml[] = '  <url>';
            $xml[] = '    <loc>'.e($item['loc']).'</loc>';
            $xml[] = '    <lastmod>'.$today.'</lastmod>';
            $xml[] = '    <changefreq>'.$item['changefreq'].'</changefreq>';
            $xml[] = '    <priority>'.$item['priority'].'</priority>';
            $xml[] = '  </url>';
        }
        $xml[] = '</urlset>';

        return response(implode("\n", $xml), 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
        ]);
    }
}
