<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth');
Route::post('/profile/change-password', [AuthController::class, 'changePassword'])->middleware('auth:sanctum');

Route::post('/forgot-password', [AuthController::class, 'sendResetLinkEmail'])->middleware('guest');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('guest');

Route::get('/reset-password/{token}', function () {
    return view('app');
})->name('password.reset');

Route::get('/{any}', function () {
    return view('app');
})->where('any', '.*');
