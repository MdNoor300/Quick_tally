<?php

namespace App\Http\Services\Admin;

use App\Http\Resources\Admin\TransactionResource;
use App\Http\Resources\Pagination\BasePaginationResource;
use App\Models\Transaction;
use App\Models\Sector;
use Carbon\Carbon;

class TransactionService {
    public function index($request) {
        $sort_by = $request->sort_by ?? 'date';
        $dir = $request->dir ?? 'desc';
        $per_page = $request->limit ?? PERPAGE_PAGINATION;

        $data = Transaction::with(['creditSector', 'debitSector']);

        $data->when(!empty(request('sector_id')), function ($q) use ($request) {
            return $q->where(function($query) use ($request) {
                $query->where('credit_sector_id', $request->sector_id)
                      ->orWhere('debit_sector_id', $request->sector_id);
            });
        });

        $data->when(!empty(request('filter_date')), function ($q) use ($request) {
            if ($request->filter_date == 'today') {
                return $q->whereDate('date', Carbon::today());
            } elseif ($request->filter_date == 'week') {
                return $q->whereBetween('date', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()]);
            } elseif ($request->filter_date == 'month') {
                return $q->whereMonth('date', Carbon::now()->month)->whereYear('date', Carbon::now()->year);
            }
        });

        $data = $data->orderBy($sort_by, $dir)->paginate($per_page);
        $data = TransactionResource::collection($data);

        return successResponse(__('Transactions fetched successfully.'), new BasePaginationResource($data));
    }

    public function store($request) {
        $credit_sector_id = $request->credit_sector_id;
        $debit_sector_id = $request->debit_sector_id;

        if (!$credit_sector_id) {
            $equitySector = Sector::firstOrCreate(
                ['name' => 'Cash/Equity', 'type' => 'asset'],
                ['status' => 1]
            );
            $credit_sector_id = $equitySector->id;
        }

        if (!$debit_sector_id) {
            $equitySector = Sector::firstOrCreate(
                ['name' => 'Cash/Equity', 'type' => 'asset'],
                ['status' => 1]
            );
            $debit_sector_id = $equitySector->id;
        }

        $data = [
            'date' => $request->date,
            'credit_sector_id' => $credit_sector_id,
            'debit_sector_id' => $debit_sector_id,
            'amount' => $request->amount,
            'description' => $request->description,
        ];

        try {
            $transaction = Transaction::create($data);
            return successResponse(__('Transaction created successfully'), new TransactionResource($transaction));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }

    public function delete($request) {
        $transaction = Transaction::find($request->id);
        if (!$transaction) {
            return errorResponse(__('Transaction not found'));
        }

        try {
            $transaction->delete();
            return successResponse(__('Transaction deleted successfully'));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }

    public function report($request) {
        $sector_id = $request->sector_id;
        if (!$sector_id) return errorResponse(__('Sector ID is required for reports.'));

        $query = Transaction::query();

        if (!empty(request('filter_date'))) {
            if ($request->filter_date == 'today') {
                $query->whereDate('date', Carbon::today());
            } elseif ($request->filter_date == 'week') {
                $query->whereBetween('date', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()]);
            } elseif ($request->filter_date == 'month') {
                $query->whereMonth('date', Carbon::now()->month)->whereYear('date', Carbon::now()->year);
            }
        }

        $cashIn = (clone $query)->where('debit_sector_id', $sector_id)->sum('amount');
        $cashOut = (clone $query)->where('credit_sector_id', $sector_id)->sum('amount');
        $net = $cashIn - $cashOut;

        return successResponse(__('Report fetched successfully.'), [
            'cash_in' => $cashIn,
            'cash_out' => $cashOut,
            'net_profit' => $net,
        ]);
    }

    public function update($request) {
        $transaction = Transaction::find($request->id);
        if (!$transaction) {
            return errorResponse(__('Transaction not found'));
        }

        $credit_sector_id = $request->credit_sector_id;
        $debit_sector_id = $request->debit_sector_id;

        if (!$credit_sector_id) {
            $equitySector = Sector::firstOrCreate(
                ['name' => 'Cash/Equity', 'type' => 'asset'],
                ['status' => 1]
            );
            $credit_sector_id = $equitySector->id;
        }

        if (!$debit_sector_id) {
            $equitySector = Sector::firstOrCreate(
                ['name' => 'Cash/Equity', 'type' => 'asset'],
                ['status' => 1]
            );
            $debit_sector_id = $equitySector->id;
        }

        $data = [
            'date' => $request->date,
            'credit_sector_id' => $credit_sector_id,
            'debit_sector_id' => $debit_sector_id,
            'amount' => $request->amount,
            'description' => $request->description,
        ];

        try {
            $transaction->update($data);
            return successResponse(__('Transaction updated successfully'), new TransactionResource($transaction));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }
}
