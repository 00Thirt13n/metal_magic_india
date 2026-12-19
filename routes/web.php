<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\QuoteDashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\QuoteRequestController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/collection', [PageController::class, 'collection'])->name('collection');
Route::get('/products/{productModel:slug}', [PageController::class, 'product'])->name('products.show');
Route::get('/about', [PageController::class, 'about'])->name('about');
Route::get('/contact', [PageController::class, 'contact'])->name('contact');
Route::get('/policies', [PageController::class, 'policies'])->name('policies');
Route::get('/sitemap.xml', [PageController::class, 'sitemap'])->name('sitemap');

Route::post('/quotes', [QuoteRequestController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('quotes.store');

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:10,1')
        ->name('login.submit');

    Route::middleware('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
        Route::get('/quotes', [QuoteDashboardController::class, 'index'])->name('quotes.index');
        Route::patch('/quotes/{quote}/status', [QuoteDashboardController::class, 'updateStatus'])->name('quotes.status');
        Route::get('/quotes/export.csv', [QuoteDashboardController::class, 'exportCsv'])->name('quotes.export');
        Route::patch('/models/{productModel}', [QuoteDashboardController::class, 'updateModel'])->name('models.update');
        Route::patch('/finishes/{productFinish}', [QuoteDashboardController::class, 'updateFinish'])->name('finishes.update');
    });
});
