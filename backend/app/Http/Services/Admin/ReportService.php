<?php

namespace App\Http\Services\Admin;

use App\Http\Resources\Admin\TransactionResource;
use App\Models\Account;
use App\Models\Sector;
use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ReportService
{
    /**
     * General Ledger / Master Report
     * Returns: totals, category_summary, account_snapshots, transactions
     */
    public function getGeneralLedger($request)
    {
        $filterType = $request->filter_type ?? 'this_month';
        $now        = Carbon::now();

        // ── Resolve date range ─────────────────────────────────────────────────
        switch ($filterType) {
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
                    return errorResponse('start_date and end_date are required for custom range.');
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

        $startStr = $start->toDateString();
        $endStr   = $end->toDateString();

        // ── Base period query ─────────────────────────────────────────────────
        $periodQuery = Transaction::whereDate('date', '>=', $startStr)
                                  ->whereDate('date', '<=', $endStr);

        // ── Global totals ─────────────────────────────────────────────────────
        $totalIncome  = (clone $periodQuery)->where('type', 'Income')->sum('amount');
        $totalExpense = (clone $periodQuery)->where('type', 'Expense')->sum('amount');
        $netBalance   = $totalIncome - $totalExpense;

        // ── Category summary: each sector's income + expense totals ───────────
        $sectors = Sector::where('status', 1)->get();
        $categorySummary = $sectors->map(function ($sector) use ($startStr, $endStr) {
            $q = Transaction::whereDate('date', '>=', $startStr)
                            ->whereDate('date', '<=', $endStr)
                            ->where(function ($q) use ($sector) {
                                $q->where('debit_sector_id', $sector->id)
                                  ->orWhere('credit_sector_id', $sector->id);
                            });

            $income  = (clone $q)->where('type', 'Income')->sum('amount');
            $expense = (clone $q)->where('type', 'Expense')->sum('amount');
            $total   = $income + $expense;

            return [
                'id'      => $sector->id,
                'name'    => $sector->name,
                'income'  => (float) $income,
                'expense' => (float) $expense,
                'total'   => (float) $total,
            ];
        })->filter(fn($c) => $c['total'] > 0)->values();

        // ── Account snapshots (live balances — not period-scoped) ─────────────
        $accountSnapshots = Account::where('status', 1)
            ->get(['id', 'name', 'opening_balance'])
            ->map(fn($a) => [
                'id'      => $a->id,
                'name'    => $a->name,
                'balance' => (float) $a->opening_balance,
            ]);

        // ── Full transaction list for the period ──────────────────────────────
        $limit = $request->per_page ?? $request->limit ?? PERPAGE_PAGINATION;
        
        $transactionsQuery = (clone $periodQuery)
            ->with(['account', 'debitSector', 'creditSector'])
            ->orderBy('date', 'desc')
            ->orderBy('id', 'desc');

        if ($request->boolean('export')) {
            $transactions = $transactionsQuery->get();
            $transactionData = TransactionResource::collection($transactions);
        } else {
            $transactions = $transactionsQuery->paginate($limit);
            $transactionData = new \App\Http\Resources\Pagination\BasePaginationResource(TransactionResource::collection($transactions));
        }

        return successResponse('General ledger fetched successfully.', [
            'period' => [
                'filter_type' => $filterType,
                'start'       => $startStr,
                'end'         => $endStr,
            ],
            'totals' => [
                'total_income'  => (float) $totalIncome,
                'total_expense' => (float) $totalExpense,
                'net_balance'   => (float) $netBalance,
            ],
            'category_summary'   => $categorySummary,
            'account_snapshots'  => $accountSnapshots,
            'transactions'       => $transactionData,
        ]);
    }
}
