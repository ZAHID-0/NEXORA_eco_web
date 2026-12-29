<?php

use App\Http\Controllers\Zahid\AuthController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => 'NEXORA API',
        'status' => 'ok',
        'message' => 'This is the Laravel backend API. Open the frontend at http://localhost:5173 to use the website.',
        'endpoints' => [
            'health' => '/up',
            'stores' => '/api/stores',
            'products' => '/api/products',
            'categories' => '/api/categories',
        ],
    ]);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::put('/account/{id}', [\App\Http\Controllers\Zahid\AccountController::class, 'update'])->name('account.update');
