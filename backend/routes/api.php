<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\SectorController;
use App\Http\Controllers\Admin\DailyBalanceController;
use App\Http\Controllers\Admin\TransactionController;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::prefix('admin')->group(function () {
    // Sectors
    Route::get('sectors', [SectorController::class, 'index']);
    Route::post('sectors', [SectorController::class, 'store']);
    Route::post('sectors/delete', [SectorController::class, 'delete']);

    // Daily Balances
    Route::get('daily-balances', [DailyBalanceController::class, 'index']);
    Route::post('daily-balances', [DailyBalanceController::class, 'store']);

    // Transactions
    Route::get('transactions', [TransactionController::class, 'index']);
    Route::post('transactions', [TransactionController::class, 'store']);
    Route::post('transactions/delete', [TransactionController::class, 'delete']);
    Route::get('transactions/report', [TransactionController::class, 'report']);
});
