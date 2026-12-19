<?php

namespace App\Providers;

use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $forwardedProto = strtolower((string) request()->header('x-forwarded-proto', ''));
        if (request()->isSecure() || str_contains($forwardedProto, 'https')) {
            URL::forceScheme('https');
        }
    }
}
