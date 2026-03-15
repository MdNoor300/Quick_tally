<?php

namespace App\Http\Services\Admin;

use App\Http\Resources\Admin\TransactionResource;
use App\Http\Resources\Pagination\BasePaginationResource;
use App\Models\Transaction;
use App\Models\Sector;
use App\Models\Account;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class TransactionService {
    /**
     * Adjust an account's opening_balance based on transaction type.
     * direction: +1 to apply, -1 to revert.
     */
    private function adjustBalance(Account $account, string $type, float $amount, int $direction): void
    {
        if ($type === 'Income') {
            $account->increment('opening_balance', $amount * $direction);
        } else {
            $account->decrement('opening_balance', $amount * $direction);
        }
    }
    public function index($request) {
        $sort_by  = $request->sort_by  ?? 'date';
        $dir      = $request->dir      ?? 'desc';
        $per_page = $request->limit    ?? PERPAGE_PAGINATION;

        // Build the base query with all active filters applied
        $query = Transaction::with(['creditSector', 'debitSector', 'account']);

        // ── Sector filter ────────────────────────────────────────────────────
        $query->when(!empty(request('sector_id')), function ($q) use ($request) {
            return $q->where(function ($inner) use ($request) {
                $inner->where('credit_sector_id', $request->sector_id)
                      ->orWhere('debit_sector_id', $request->sector_id);
            });
        });

        // ── Date range filter ────────────────────────────────────────────────
        if (!empty($request->start_date)) {
            $query->whereDate('date', '>=', Carbon::parse($request->start_date)->toDateString());
        }
        if (!empty($request->end_date)) {
            $query->whereDate('date', '<=', Carbon::parse($request->end_date)->toDateString());
        }

        // ── Single date filter (legacy) ──────────────────────────────────────
        $query->when(!empty(request('filter_date')), function ($q) use ($request) {
            if ($request->filter_date == 'today') {
                return $q->whereDate('date', Carbon::today());
            } elseif ($request->filter_date == 'week') {
                return $q->whereBetween('date', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()]);
            } elseif ($request->filter_date == 'month') {
                return $q->whereMonth('date', Carbon::now()->month)->whereYear('date', Carbon::now()->year);
            }
        });

        // ── Type filter ──────────────────────────────────────────────────────
        if (!empty($request->type) && $request->type !== 'All Types') {
            $query->where('type', $request->type);
        }

        // ── Compute filtered totals (across all pages) ────────────────────────
        $totalIncome  = (clone $query)->where('type', 'Income')->sum('amount');
        $totalExpense = (clone $query)->where('type', 'Expense')->sum('amount');

        $paginated = $query->orderBy($sort_by, $dir)->paginate($per_page);
        $resource  = TransactionResource::collection($paginated);

        $response = successResponse(__('Transactions fetched successfully.'), new BasePaginationResource($resource));

        // Attach filtered summary to the response data
        $responseData = $response->getData(true);
        $responseData['summary'] = [
            'total_income'  => $totalIncome,
            'total_expense' => $totalExpense,
        ];

        return response()->json($responseData);
    }

    public function store($request) {
        $credit_sector_id = $request->credit_sector_id;
        $debit_sector_id  = $request->debit_sector_id;

        if (!$credit_sector_id) {
            $equitySector     = Sector::firstOrCreate(['name' => 'Cash/Equity'], ['status' => 1]);
            $credit_sector_id = $equitySector->id;
        }

        if (!$debit_sector_id) {
            $equitySector    = Sector::firstOrCreate(['name' => 'Cash/Equity'], ['status' => 1]);
            $debit_sector_id = $equitySector->id;
        }

        $type      = $request->type ?? 'Expense';
        $amount    = (float) $request->amount;
        $accountId = $request->account_id;

        // --- INSUFFICIENT BALANCE VALIDATION (BACKEND) ---
        if ($type === 'Expense' && $accountId) {
            $account = Account::find($accountId);
            if ($account && $amount > $account->opening_balance) {
                return errorResponse(__('Account balance insufficient for this transaction.'));
            }
        }

        try {
            $transaction = DB::transaction(function () use ($request, $credit_sector_id, $debit_sector_id, $type, $amount, $accountId) {
                $tx = Transaction::create([
                    'date'             => $request->date,
                    'type'             => $type,
                    'account_id'       => $accountId,
                    'credit_sector_id' => $credit_sector_id,
                    'debit_sector_id'  => $debit_sector_id,
                    'amount'           => $amount,
                    'description'      => $request->description,
                ]);

                // Adjust account balance
                if ($accountId && $account = Account::find($accountId)) {
                    $this->adjustBalance($account, $type, $amount, +1);
                }

                return $tx;
            });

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
            DB::transaction(function () use ($transaction) {
                // Revert balance before deleting
                if ($transaction->account_id && $account = Account::find($transaction->account_id)) {
                    $this->adjustBalance($account, $transaction->type, (float) $transaction->amount, -1);
                }

                $transaction->delete();
            });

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
        $debit_sector_id  = $request->debit_sector_id;

        if (!$credit_sector_id) {
            $equitySector     = Sector::firstOrCreate(['name' => 'Cash/Equity'], ['status' => 1]);
            $credit_sector_id = $equitySector->id;
        }

        if (!$debit_sector_id) {
            $equitySector    = Sector::firstOrCreate(['name' => 'Cash/Equity'], ['status' => 1]);
            $debit_sector_id = $equitySector->id;
        }

        // Capture original snapshot before overwriting
        $origAccountId = $transaction->account_id;
        $origType      = $transaction->type;
        $origAmount    = (float) $transaction->amount;

        $newAccountId  = $request->account_id ?? $origAccountId;
        $newType       = $request->type       ?? $origType;
        $newAmount     = (float) ($request->amount ?? $origAmount);

        // --- INSUFFICIENT BALANCE VALIDATION (BACKEND UPDATE) ---
        if ($newType === 'Expense' && $newAccountId) {
            $newAccount = Account::find($newAccountId);
            if ($newAccount) {
                // If the account didn't change, we effectively have (current_balance + origAmount) available to spend
                $effectiveAvailableBalance = ($origAccountId == $newAccountId) 
                    ? ($newAccount->opening_balance + $origAmount) 
                    : $newAccount->opening_balance;

                if ($newAmount > $effectiveAvailableBalance) {
                    return errorResponse(__('Account balance insufficient for this transaction update.'));
                }
            }
        }

        try {
            DB::transaction(function () use (
                $transaction, $credit_sector_id, $debit_sector_id,
                $origAccountId, $origType, $origAmount,
                $newAccountId,  $newType,  $newAmount, $request
            ) {
                // 1. Revert original account's balance
                if ($origAccountId && $origAccount = Account::find($origAccountId)) {
                    $this->adjustBalance($origAccount, $origType, $origAmount, -1);
                }

                // 2. Apply new balance on (possibly new) account
                if ($newAccountId && $newAccount = Account::find($newAccountId)) {
                    $this->adjustBalance($newAccount, $newType, $newAmount, +1);
                }

                // 3. Persist transaction
                $transaction->update([
                    'date'             => $request->date             ?? $transaction->date,
                    'type'             => $newType,
                    'account_id'       => $newAccountId,
                    'credit_sector_id' => $credit_sector_id,
                    'debit_sector_id'  => $debit_sector_id,
                    'amount'           => $newAmount,
                    'description'      => $request->description      ?? $transaction->description,
                ]);
            });

            $transaction->refresh();
            return successResponse(__('Transaction updated successfully'), new TransactionResource($transaction));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }

    public function getDailyWorksheetData($request) {
        $date = $request->date ?? Carbon::today()->toDateString();
        
        $sectors = Sector::where('status', 1)->get();
        $accounts = Account::where('status', 1)->get();

        $transactions = Transaction::with(['creditSector', 'debitSector', 'account'])
            ->whereDate('date', $date)
            ->get();

        $expenses = $transactions->where('type', 'Expense')->values();
        $incomes = $transactions->where('type', 'Income')->values();

        $totalExpense = $expenses->sum('amount');
        $totalIncome = $incomes->sum('amount');
        
        return successResponse(__('Worksheet data fetched successfully.'), [
            'date' => $date,
            'sectors' => $sectors,
            'accounts' => $accounts,
            'today_expenses' => TransactionResource::collection($expenses),
            'today_incomes' => TransactionResource::collection($incomes),
            'summary' => [
                'total_income' => $totalIncome,
                'total_expense' => $totalExpense,
                'net_balance' => $totalIncome - $totalExpense,
            ]
        ]);
    }

    public function getWalletTrackerData($request) {
        // Group by Date, Pivot by Sector
        $assetSectors = Sector::where('status', 1)->get();
        $transactions = Transaction::orderBy('date', 'desc')->get();

        $dates = $transactions->pluck('date')->unique()->values();

        $tracker = [];
        foreach ($dates as $date) {
            $row = ['date' => Carbon::parse($date)->format('Y-m-d')];
            foreach ($assetSectors as $sector) {
                // Calculate closing balance or movement for the day
                // Movement: Cash in (debit to asset) - Cash out (credit from asset)
                $cashIn = $transactions->where('date', $date)->where('debit_sector_id', $sector->id)->sum('amount');
                $cashOut = $transactions->where('date', $date)->where('credit_sector_id', $sector->id)->sum('amount');
                $row['sector_' . $sector->id] = $cashIn - $cashOut;
            }
            $tracker[] = $row;
        }

        return successResponse(__('Tracker data fetched successfully.'), [
            'columns' => $assetSectors,
            'rows' => $tracker
        ]);
    }

    public function getCategoryLedger($request) {
        $sector_id = $request->sector_id;
        if (!$sector_id) return errorResponse(__('Sector is required.'));

        $per_page = $request->limit ?? PERPAGE_PAGINATION;

        $query = Transaction::with(['creditSector', 'debitSector'])->where(function($q) use ($sector_id) {
            $q->where('credit_sector_id', $sector_id)->orWhere('debit_sector_id', $sector_id);
        });

        $totalSum = (clone $query)->sum('amount');

        $data = $query->orderBy('date', 'desc')->paginate($per_page);

        return successResponse(__('Ledger fetched successfully.'), [
            'total_sum' => $totalSum,
            'transactions' => new BasePaginationResource(TransactionResource::collection($data))
        ]);
    }

    /**
     * Category Report: filtered by sector + time period, returns full list + totals.
     */
    public function getCategoryReport($request)
    {
        $sector_id   = $request->sector_id;
        $filter_type = $request->filter_type ?? 'this_month';
        $now         = Carbon::now();

        if (!$sector_id) {
            return errorResponse(__('Sector ID is required.'));
        }

        // ── Resolve date range ────────────────────────────────────────────────
        switch ($filter_type) {
            case 'today':
                $start = $now->copy()->startOfDay();
                $end   = $now->copy()->endOfDay();
                break;
            case 'this_week':
                $start = $now->copy()->startOfWeek();
                $end   = $now->copy()->endOfWeek();
                break;
            case 'last_week':
                $start = $now->copy()->subWeek()->startOfWeek();
                $end   = $now->copy()->subWeek()->endOfWeek();
                break;
            case 'last_month':
                $start = $now->copy()->subMonth()->startOfMonth();
                $end   = $now->copy()->subMonth()->endOfMonth();
                break;
            case 'this_year':
                $start = $now->copy()->startOfYear();
                $end   = $now->copy()->endOfYear();
                break;
            case 'custom':
                if (empty($request->start_date) || empty($request->end_date)) {
                    return errorResponse(__('start_date and end_date are required for custom range.'));
                }
                $start = Carbon::parse($request->start_date)->startOfDay();
                $end   = Carbon::parse($request->end_date)->endOfDay();
                break;
            case 'this_month':
            default:
                $start = $now->copy()->startOfMonth();
                $end   = $now->copy()->endOfMonth();
                break;
        }

        // ── Base query: transactions involving this sector in this period ──────
        $query = Transaction::with(['account', 'creditSector', 'debitSector'])
            ->where(function ($q) use ($sector_id) {
                $q->where('debit_sector_id', $sector_id)
                  ->orWhere('credit_sector_id', $sector_id);
            })
            ->whereDate('date', '>=', $start->toDateString())
            ->whereDate('date', '<=', $end->toDateString());

        // ── Totals ────────────────────────────────────────────────────────────
        $totalIncome  = (clone $query)->where('type', 'Income')->sum('amount');
        $totalExpense = (clone $query)->where('type', 'Expense')->sum('amount');

        // ── Fetch paginated or export results ───────────────────────────────────────────
        $limit = $request->per_page ?? $request->limit ?? PERPAGE_PAGINATION;
        $orderedQuery = $query->orderBy('date', 'desc')->orderBy('id', 'desc');

        if ($request->boolean('export')) {
            $transactions = $orderedQuery->get();
            $transactionData = TransactionResource::collection($transactions);
        } else {
            $transactions = $orderedQuery->paginate($limit);
            $transactionData = new BasePaginationResource(TransactionResource::collection($transactions));
        }

        // ── Sector info ───────────────────────────────────────────────────────
        $sector = Sector::find($sector_id);

        return successResponse(__('Category report fetched successfully.'), [
            'sector'        => $sector ? ['id' => $sector->id, 'name' => $sector->name] : null,
            'period'        => [
                'filter_type' => $filter_type,
                'start'       => $start->toDateString(),
                'end'         => $end->toDateString(),
            ],
            'total_income'  => (float) $totalIncome,
            'total_expense' => (float) $totalExpense,
            'net'           => (float) ($totalIncome - $totalExpense),
            'transactions'  => $transactionData,
        ]);
    }
}
