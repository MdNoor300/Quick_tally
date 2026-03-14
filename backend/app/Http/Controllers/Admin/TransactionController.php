<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\TransactionRequest;
use App\Http\Services\Admin\TransactionService;
use Illuminate\Http\Request;

class TransactionController extends Controller {
    private $transactionService;

    public function __construct(TransactionService $transactionService) {
        $this->transactionService = $transactionService;
    }

    public function index(Request $request) {
        return $this->transactionService->index($request);
    }

    public function store(TransactionRequest $request) {
        return $this->transactionService->store($request);
    }

    public function update(TransactionRequest $request, $id) {
        $request->merge(['id' => $id]);
        return $this->transactionService->update($request);
    }

    public function delete(Request $request) {
        return $this->transactionService->delete($request);
    }

    public function report(Request $request) {
        return $this->transactionService->report($request);
    }

    public function getDailyWorksheetData(Request $request) {
        return $this->transactionService->getDailyWorksheetData($request);
    }

    public function getWalletTrackerData(Request $request) {
        return $this->transactionService->getWalletTrackerData($request);
    }

    public function getCategoryLedger(Request $request) {
        return $this->transactionService->getCategoryLedger($request);
    }

    public function getCategoryReport(Request $request) {
        return $this->transactionService->getCategoryReport($request);
    }
}
