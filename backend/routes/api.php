<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Manal\CatalogProductController;
use App\Http\Controllers\Manal\CategoryController;
use App\Http\Controllers\Manal\ImageSearchController;
use App\Http\Controllers\Manal\StoreController;
use App\Http\Controllers\Oussama\ProductController;
use App\Http\Controllers\Oussama\ProductLikeController;
use App\Http\Controllers\Oussama\StoreCategoryController;
use App\Http\Controllers\Oussama\StoreFollowController;
use App\Http\Controllers\Oussama\StoreOwnerController;
use App\Http\Controllers\Zahid\AccountController;
use App\Http\Controllers\Zahid\AuthController;
use App\Http\Controllers\Zahid\ConversationController;
use App\Http\Controllers\Zahid\MessageController;
use App\Http\Controllers\Zahid\OrderController;
use App\Http\Controllers\Zahid\ReviewController;


Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);


Route::get('/stores', [StoreController::class, 'index']);
Route::get('/stores/{store}', [StoreController::class, 'show']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/stores/{store}/products', [CatalogProductController::class, 'indexByStore']);
Route::get('/products/{product}', [CatalogProductController::class, 'show']);


Route::get('/products/{product}/reviews', [ReviewController::class, 'index']);


Route::post('/image-search', [ImageSearchController::class, 'search']);

// middleware because the user should be verified to have accesss
Route::middleware('auth:sanctum')->group(function () {
    // Authentication 
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AccountController::class, 'show']);
    Route::patch('/me', [AccountController::class, 'update']);

    
    Route::post('/stores', [StoreController::class, 'store']);
    Route::put('/stores/{store}', [StoreController::class, 'update']);
    Route::delete('/stores/{store}', [StoreController::class, 'destroy']);

    
    Route::post('/stores/{store}/owners/{user}', [StoreOwnerController::class, 'store']);
    Route::delete('/stores/{store}/owners/{user}', [StoreOwnerController::class, 'destroy']);

    
    Route::post('/stores/{store}/categories/{category}', [StoreCategoryController::class, 'store']);
    Route::delete('/stores/{store}/categories/{category}', [StoreCategoryController::class, 'destroy']);

    
    Route::post('/stores/{store}/products', [ProductController::class, 'store']);
    Route::put('/stores/{store}/products/{product}', [ProductController::class, 'update']);
    Route::delete('/stores/{store}/products/{product}', [ProductController::class, 'destroy']);

    
    Route::post('/stores/{store}/follow', [StoreFollowController::class, 'store']);
    Route::delete('/stores/{store}/follow', [StoreFollowController::class, 'destroy']);
    Route::post('/products/{product}/like', [ProductLikeController::class, 'store']);
    Route::delete('/products/{product}/like', [ProductLikeController::class, 'destroy']);

    
    Route::post('/products/{product}/reviews', [ReviewController::class, 'store']);
    Route::put('/reviews/{review}', [ReviewController::class, 'update']);
    Route::delete('/reviews/{review}', [ReviewController::class, 'destroy']);

    
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
    Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus']);

    
    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::post('/conversations', [ConversationController::class, 'store']);
    Route::get('/conversations/{conversation}', [ConversationController::class, 'show']);
    Route::delete('/conversations/{conversation}', [ConversationController::class, 'destroy']);
    Route::get('/conversations/{conversation}/messages', [MessageController::class, 'index']);
    Route::post('/conversations/{conversation}/messages', [MessageController::class, 'store']);
});