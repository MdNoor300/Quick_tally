<?php

namespace App\Http\Services\Admin;

use App\Http\Resources\Admin\AccountResource;
use App\Http\Resources\Pagination\BasePaginationResource;
use App\Models\Account;

class AccountService {
    public function index($request) {
        $sort_by = $request->sort_by ?? 'id';
        $dir = $request->dir ?? 'desc';
        $per_page = $request->per_page ?? $request->limit ?? PERPAGE_PAGINATION;

        $data = Account::query();

        $data->when(!empty(request('search')), function ($q) use ($request) {
            return $q->where('name', 'ilike', '%' . $request->search . '%');
        });

        $data = $data->orderBy($sort_by, $dir)->paginate($per_page);
        $data = AccountResource::collection($data);

        return successResponse(__('Accounts fetched successfully.'), new BasePaginationResource($data));
    }

    public function store($request) {
        $data = [
            'name' => $request->name,
            'description' => $request->description,
            'opening_balance' => $request->opening_balance ?? 0.00,
            'status' => $request->status ?? 1,
        ];

        try {
            $account = Account::create($data);
            return successResponse(__('Account created successfully'), new AccountResource($account));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }

    public function update($request) {
        $account = Account::find($request->id);
        if (!$account) {
            return errorResponse(__('Account not found'));
        }

        $data = [
            'name' => $request->name,
            'description' => $request->description,
            'opening_balance' => $request->opening_balance ?? $account->opening_balance,
            'status' => $request->status ?? $account->status,
        ];

        try {
            $account->update($data);
            return successResponse(__('Account updated successfully'), new AccountResource($account));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }

    public function delete($request) {
        $account = Account::find($request->id);
        if (!$account) {
            return errorResponse(__('Account not found'));
        }

        try {
            $account->delete();
            return successResponse(__('Account deleted successfully'));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }
}
