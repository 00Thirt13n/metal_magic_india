<?php

use App\Http\Controllers\CatalogApiController;
use Illuminate\Support\Facades\Route;

Route::get('/catalog', [CatalogApiController::class, 'index'])->name('api.catalog');
