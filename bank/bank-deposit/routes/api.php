<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\AccountController;
use App\Http\Controllers\DepositController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\AuthController;

Route::prefix('v1')->group(function () {

    // Auth
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        // Admin Only Routes
        Route::middleware('can:admin')->group(function () {
            Route::apiResource('clients', ClientController::class);
            Route::post('/deposits', [DepositController::class, 'store']);
            Route::delete('/deposits/{id}', [DepositController::class, 'destroy']);
        });

        // Common / Protected Routes
        Route::get('/accounts',         [AccountController::class, 'index']);
        Route::get('/accounts/{id}',    [AccountController::class, 'show']);
        Route::get('/deposits',         [DepositController::class, 'index']);
        Route::get('/deposits/{id}',    [DepositController::class, 'show']);
        
        // Transactions
        Route::get('/transactions',                        [TransactionController::class, 'index']);
        Route::get('/transactions/{id}',                   [TransactionController::class, 'show']);
        Route::get('/accounts/{accountId}/transactions',   [TransactionController::class, 'byAccount']);
    });
});
