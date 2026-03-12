<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\DailyBalanceRequest;
use App\Http\Services\Admin\DailyBalanceService;
use Illuminate\Http\Request;

class DailyBalanceController extends Controller {
    private $dailyBalanceService;

    public function __construct(DailyBalanceService $dailyBalanceService) {
        $this->dailyBalanceService = $dailyBalanceService;
    }

    public function index(Request $request) {
        return $this->dailyBalanceService->index($request);
    }

    public function store(DailyBalanceRequest $request) {
        return $this->dailyBalanceService->store($request);
    }

    public function update(DailyBalanceRequest $request, $id) {
        $request->merge(['id' => $id]);
        return $this->dailyBalanceService->update($request);
    }
}
