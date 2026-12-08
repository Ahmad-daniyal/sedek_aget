<?php

use App\Http\Controllers\Api\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\Admin\JobVacancyController as AdminJobVacancyController;
use App\Http\Controllers\Api\Admin\StoreController as AdminStoreController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Buyer\DashboardController as BuyerDashboardController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\PublicApi\JobVacancyController as PublicJobVacancyController;
use App\Http\Controllers\Api\Seller\DashboardController as SellerDashboardController;
use App\Http\Controllers\Api\Seller\JobVacancyController as SellerJobVacancyController;
use App\Http\Controllers\Api\Seller\ProductController as SellerProductController;
use App\Http\Controllers\Api\Seller\StoreController as SellerStoreController;
use App\Http\Controllers\Api\StoreController;
use Illuminate\Support\Facades\Route;

Route::get('/health', [HealthController::class, 'index']);

Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth.api:sanctum')->group(function (): void {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

Route::get('/stores', [StoreController::class, 'index']);
Route::get('/stores/{store:slug}', [StoreController::class, 'show']);
Route::get('/categories', [CategoryController::class, 'index']);

Route::prefix('jobs')->group(function (): void {
    Route::get('/meta', [PublicJobVacancyController::class, 'meta']);
    Route::get('/', [PublicJobVacancyController::class, 'index']);
    Route::get('/{slug}', [PublicJobVacancyController::class, 'show']);
});

Route::middleware(['auth.api:sanctum', 'role:SELLER'])->prefix('seller')->group(function (): void {
    Route::get('/dashboard', [SellerDashboardController::class, 'index']);

    Route::get('/store', [SellerStoreController::class, 'show']);
    Route::post('/store', [SellerStoreController::class, 'store']);
    Route::put('/store', [SellerStoreController::class, 'update']);

    Route::get('/products', [SellerProductController::class, 'index']);
    Route::post('/products', [SellerProductController::class, 'store']);
    Route::put('/products/{product}', [SellerProductController::class, 'update']);
    Route::delete('/products/{product}', [SellerProductController::class, 'destroy']);

    Route::get('/jobs', [SellerJobVacancyController::class, 'index']);
    Route::post('/jobs', [SellerJobVacancyController::class, 'store']);
    Route::get('/jobs/{job}', [SellerJobVacancyController::class, 'show']);
    Route::put('/jobs/{job}', [SellerJobVacancyController::class, 'update']);
    Route::delete('/jobs/{job}', [SellerJobVacancyController::class, 'destroy']);
    Route::post('/jobs/{job}/publish', [SellerJobVacancyController::class, 'publish']);
    Route::post('/jobs/{job}/close', [SellerJobVacancyController::class, 'close']);
});

Route::middleware(['auth.api:sanctum', 'role:ADMIN'])->prefix('admin')->group(function (): void {
    Route::get('/dashboard', [AdminDashboardController::class, 'index']);

    Route::get('/users', [AdminUserController::class, 'index']);
    Route::patch('/users/{user}/role', [AdminUserController::class, 'updateRole']);

    Route::get('/stores', [AdminStoreController::class, 'index']);
    Route::patch('/stores/{store}/status', [AdminStoreController::class, 'updateStatus']);

    Route::get('/jobs', [AdminJobVacancyController::class, 'index']);
    Route::get('/jobs/{job}', [AdminJobVacancyController::class, 'show']);
    Route::patch('/jobs/{job}/moderate', [AdminJobVacancyController::class, 'moderate']);
    Route::delete('/jobs/{job}', [AdminJobVacancyController::class, 'destroy']);
});

Route::middleware(['auth.api:sanctum', 'role:BUYER'])->prefix('buyer')->group(function (): void {
    Route::get('/dashboard', [BuyerDashboardController::class, 'index']);
});
