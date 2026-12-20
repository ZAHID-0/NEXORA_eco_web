<?php

use App\Http\Controllers\Zahid\AuthController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::put('/account/{id}', [\App\Http\Controllers\Zahid\AccountController::class, 'update'])->name('account.update');
