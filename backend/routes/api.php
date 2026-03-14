<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\AccountController;
use App\Http\Controllers\Admin\SectorController;
use App\Http\Controllers\Admin\DailyBalanceController;
use App\Http\Controllers\Admin\TransactionController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\ProfileController;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::prefix('admin')->group(function () {
    // Dashboard Analytics
    Route::get('dashboard/stats', [DashboardController::class, 'index']);

    // Accounts
    Route::get('accounts', [AccountController::class, 'index']);
    Route::post('accounts', [AccountController::class, 'store']);
    Route::patch('accounts/{id}', [AccountController::class, 'update']);
    Route::delete('accounts/delete', [AccountController::class, 'delete']);

    // Sectors
    Route::get('sectors', [SectorController::class, 'index']);
    Route::post('sectors', [SectorController::class, 'store']);
    Route::patch('sectors/{id}', [SectorController::class, 'update']);
    Route::delete('sectors/delete', [SectorController::class, 'delete']);

    // Daily Balances
    Route::get('daily-balances', [DailyBalanceController::class, 'index']);
    Route::post('daily-balances', [DailyBalanceController::class, 'store']);
    Route::patch('daily-balances/{id}', [DailyBalanceController::class, 'update']);

    // Transactions
    Route::get('transactions', [TransactionController::class, 'index']);
    Route::post('transactions', [TransactionController::class, 'store']);
    Route::patch('transactions/{id}', [TransactionController::class, 'update']);
    Route::delete('transactions/delete', [TransactionController::class, 'delete']);
    Route::get('transactions/report', [TransactionController::class, 'report']);

    // Reporting & Worksheet Routes
    Route::get('daily-worksheet', [TransactionController::class, 'getDailyWorksheetData']);
    Route::get('wallet-tracker', [TransactionController::class, 'getWalletTrackerData']);
    Route::get('category-ledger', [TransactionController::class, 'getCategoryLedger']);
    Route::get('category-report', [TransactionController::class, 'getCategoryReport']);
    Route::get('general-ledger', [ReportController::class, 'getGeneralLedger']);
    Route::patch('profile', [ProfileController::class, 'update']);
});
