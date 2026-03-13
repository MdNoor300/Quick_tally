<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AccountRequest;
use App\Http\Services\Admin\AccountService;
use Illuminate\Http\Request;

class AccountController extends Controller {
    private $accountService;

    public function __construct(AccountService $accountService) {
        $this->accountService = $accountService;
    }

    public function index(Request $request) {
        return $this->accountService->index($request);
    }

    public function store(AccountRequest $request) {
        return $this->accountService->store($request);
    }

    public function update(AccountRequest $request, $id) {
        $request->merge(['id' => $id]);
        return $this->accountService->update($request);
    }

    public function delete(Request $request) {
        return $this->accountService->delete($request);
    }
}
