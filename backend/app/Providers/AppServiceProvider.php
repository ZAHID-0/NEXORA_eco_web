<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{

    public function register(): void
    {

    }

    public function boot(): void
    {
        $this->loadMigrationsFrom([
            database_path('migrations/Manal'),
            database_path('migrations/Oussama'),
            database_path('migrations/Zahid'),
        ]);
    }
}
