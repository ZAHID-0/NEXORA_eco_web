<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Manal\CategoryController;
use App\Http\Controllers\Manal\BagController;
use App\Http\Controllers\Manal\ReviewController;
use App\Http\Controllers\Manal\SellerController;
use App\Http\Controllers\Oussama\SellerStatsController;
use App\Http\Controllers\Manal\StoreController;
use App\Http\Controllers\Oussama\ProductController;
use App\Http\Controllers\Oussama\ProductLikeController;
use App\Http\Controllers\Oussama\StoreCategoryController;
use App\Http\Controllers\Oussama\StoreFollowController;
use App\Http\Controllers\Oussama\StoreOwnerController;
use App\Http\Controllers\Zahid\AccountController;
use App\Http\Controllers\Oussama\AddressController;
use App\Http\Controllers\Zahid\AuthController;
use App\Http\Controllers\Zahid\ConversationController;
use App\Http\Controllers\Zahid\MessageController;
use App\Http\Controllers\Zahid\OrderController;
use App\Http\Controllers\Oussama\PaymentController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/stores', [StoreController::class, 'index'])->name('store.index');
Route::get('/stores/{id}', [StoreController::class, 'show'])->name('store.show');
Route::get('/products', [ProductController::class, 'index'])->name('product.index');
Route::get('/stores/{store}/products', [ProductController::class, 'indexByStore'])->name('product.indexByStore');
Route::get('/products/{product}', [ProductController::class, 'show'])->name('product.show');
Route::get('/categories', [CategoryController::class, 'index'])->name('category.index');
Route::get('/categories/{id}', [CategoryController::class, 'show'])->name('category.show');
Route::get('/sellers', [SellerController::class, 'index'])->name('seller.index');
Route::get('/sellers/{id}', [SellerController::class, 'show'])->name('seller.show');

Route::get('/products/{product}/reviews', [ReviewController::class, 'index'])->name('review.index');

// middleware because the user should be verified to have accesss
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AccountController::class, 'show']);
    Route::patch('/me', [AccountController::class, 'update']);

    Route::get('/my/stores', [StoreController::class, 'owned']);
    Route::post('/stores', [StoreController::class, 'store'])->name('store.store');
    Route::put('/stores/{id}', [StoreController::class, 'update'])->name('store.update');
    Route::delete('/stores/{id}', [StoreController::class, 'destroy'])->name('store.destroy');

    Route::post('/categories', [CategoryController::class, 'store'])->name('category.store');
    Route::put('/categories/{id}', [CategoryController::class, 'update'])->name('category.update');
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy'])->name('category.destroy');

    Route::post('/sellers', [SellerController::class, 'store'])->name('seller.store');
    Route::put('/sellers/{id}', [SellerController::class, 'update'])->name('seller.update');
    Route::delete('/sellers/{id}', [SellerController::class, 'destroy'])->name('seller.destroy');

    Route::get('/stores/{store}/owners', [StoreOwnerController::class, 'index']);
    Route::post('/stores/{store}/owners/{user}', [StoreOwnerController::class, 'store']);
    Route::delete('/stores/{store}/owners/{user}', [StoreOwnerController::class, 'destroy']);

    Route::get('/stores/{store}/categories', [StoreCategoryController::class, 'index']);
    Route::post('/stores/{store}/categories/{category}', [StoreCategoryController::class, 'store']);
    Route::delete('/stores/{store}/categories/{category}', [StoreCategoryController::class, 'destroy']);

    Route::get('/stores/{store}/analytics', [SellerStatsController::class, 'analytics']);
    Route::get('/stores/{store}/customers', [SellerStatsController::class, 'customers']);

    Route::post('/stores/{store}/products', [ProductController::class, 'store']);
    Route::put('/stores/{store}/products/{product}', [ProductController::class, 'update']);
    Route::delete('/stores/{store}/products/{product}', [ProductController::class, 'destroy']);
    Route::put('/product-variants/{variant}/stock', [ProductController::class, 'updateVariantStock']);

    Route::post('/stores/{store}/follow', [StoreFollowController::class, 'store']);
    Route::delete('/stores/{store}/follow', [StoreFollowController::class, 'destroy']);
    Route::get('/follows', [StoreFollowController::class, 'index']);
    Route::post('/products/{product}/like', [ProductLikeController::class, 'store']);
    Route::delete('/products/{product}/like', [ProductLikeController::class, 'destroy']);

    Route::post('/products/{product}/reviews', [ReviewController::class, 'store'])->name('review.store');
    Route::put('/reviews/{review}', [ReviewController::class, 'update'])->name('review.update');
    Route::delete('/reviews/{review}', [ReviewController::class, 'destroy'])->name('review.destroy');

    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
    Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus']);
    Route::get('/orders/{order}/payments', [PaymentController::class, 'index']);
    Route::post('/orders/{order}/payments', [PaymentController::class, 'store']);

    Route::get('/addresses', [AddressController::class, 'index']);
    Route::post('/addresses', [AddressController::class, 'store']);
    Route::put('/addresses/{id}', [AddressController::class, 'update']);
    Route::delete('/addresses/{id}', [AddressController::class, 'destroy']);

    Route::get('/bag', [BagController::class, 'index']);
    Route::post('/bag', [BagController::class, 'store']);
    Route::put('/bag/{id}', [BagController::class, 'update']);
    Route::delete('/bag/{id}', [BagController::class, 'destroy']);
    Route::delete('/bag', [BagController::class, 'clear']);

    Route::get('/likes', [ProductLikeController::class, 'index']);
    Route::post('/likes/{product}/toggle', [ProductLikeController::class, 'toggle']);

    Route::post('/conversation/open', [ConversationController::class, 'open']);
    Route::get('/conversation/messages', [MessageController::class, 'index']);
    Route::post('/conversation/messages', [MessageController::class, 'store']);
    Route::delete('/conversation/finish', [MessageController::class, 'finish']);
});
