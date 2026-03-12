<?php

namespace App\Http\Services\Admin;

use App\Http\Resources\Admin\DailyBalanceResource;
use App\Http\Resources\Pagination\BasePaginationResource;
use App\Models\DailyBalance;
use App\Models\Transaction;
use App\Models\Sector;

class DailyBalanceService {
    public function index($request) {
        $sort_by = $request->sort_by ?? 'date';
        $dir = $request->dir ?? 'desc';
        $per_page = $request->limit ?? PERPAGE_PAGINATION;

        $data = DailyBalance::with('sector');

        $data->when(!empty(request('sector_id')), function ($q) use ($request) {
            return $q->where('sector_id', $request->sector_id);
        });

        $data = $data->orderBy($sort_by, $dir)->paginate($per_page);
        $data = DailyBalanceResource::collection($data);

        return successResponse(__('Daily balances fetched successfully.'), new BasePaginationResource($data));
    }

    public function store($request) {
        $sector = Sector::find($request->sector_id);
        if (!$sector) return errorResponse(__('Sector not found'));

        $date = $request->date;
        $manualAmount = $request->amount;

        $totalIn = Transaction::where('debit_sector_id', $sector->id)->where('date', '<=', $date)->sum('amount');
        $totalOut = Transaction::where('credit_sector_id', $sector->id)->where('date', '<=', $date)->sum('amount');
        $dbBalance = $totalIn - $totalOut;

        try {
            $diff = $manualAmount - $dbBalance;

            if ($diff != 0) {
                // Find or create Equity
                $equitySector = Sector::firstOrCreate(
                    ['name' => 'Equity/Adjustment', 'type' => 'income'],
                    ['status' => 1]
                );

                if ($diff > 0) {
                    Transaction::create([
                        'date' => $date,
                        'credit_sector_id' => $equitySector->id, // comes from equity
                        'debit_sector_id' => $sector->id, // goes to asset
                        'amount' => $diff,
                        'description' => 'Morning Reconciliation Adjustment (+)'
                    ]);
                } else {
                    Transaction::create([
                        'date' => $date,
                        'credit_sector_id' => $sector->id, // comes from asset
                        'debit_sector_id' => $equitySector->id, // goes to equity
                        'amount' => abs($diff),
                        'description' => 'Morning Reconciliation Adjustment (-)'
                    ]);
                }
            }

            $dailyBalance = DailyBalance::updateOrCreate(
                ['sector_id' => $sector->id, 'date' => $date],
                ['amount' => $manualAmount]
            );

            return successResponse(__('Morning Input reconciled and saved successfully'), new DailyBalanceResource($dailyBalance));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }
    public function update($request) {
        $sector = Sector::find($request->sector_id);
        if (!$sector) return errorResponse(__('Sector not found'));

        $date = $request->date;
        $manualAmount = $request->amount;

        $dailyBalance = DailyBalance::where('id', $request->id)
            ->where('sector_id', $sector->id)
            ->where('date', $date)
            ->first();

        if (!$dailyBalance) {
            return errorResponse(__('Daily balance record not found'));
        }

        try {
            $dailyBalance->update(['amount' => $manualAmount]);
            
            // Re-calculate the differences and transactions as needed here if logic dictates,
            // or simply return successful update of the manually recorded balance amount.
            
            return successResponse(__('Daily balance updated successfully'), new DailyBalanceResource($dailyBalance));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }
}
