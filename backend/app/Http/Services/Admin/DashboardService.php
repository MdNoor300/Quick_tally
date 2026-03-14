<?php

namespace App\Http\Services\Admin;

use App\Http\Resources\Admin\TransactionResource;
use App\Models\Account;
use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    /**
     * Return all dashboard stats scoped to the requested time period.
     */
    public function getStats($request)
    {
        $filter = $request->filter ?? 'this_month';

        // ── Date range from filter ─────────────────────────────────────────────
        [$startDate, $endDate, $chartGroupBy] = $this->resolveDateRange($filter);

        // ── Base query scoped to period ────────────────────────────────────────
        $periodQuery = Transaction::whereBetween('date', [$startDate, $endDate]);

        // ── Totals ────────────────────────────────────────────────────────────
        $totalIncome  = (clone $periodQuery)->where('type', 'Income')->sum('amount');
        $totalExpense = (clone $periodQuery)->where('type', 'Expense')->sum('amount');
        $netBalance   = $totalIncome - $totalExpense;

        // ── Chart data ────────────────────────────────────────────────────────
        $chartData = $this->buildChartData(clone $periodQuery, $chartGroupBy, $startDate, $endDate);

        // ── Top 3 expense categories ─────────────────────────────────────────
        $topCategories = (clone $periodQuery)
            ->where('type', 'Expense')
            ->whereNotNull('debit_sector_id')
            ->join('sectors', 'transactions.debit_sector_id', '=', 'sectors.id')
            ->select('sectors.name as category', DB::raw('SUM(transactions.amount) as total'))
            ->groupBy('sectors.id', 'sectors.name')
            ->orderByDesc('total')
            ->limit(3)
            ->get()
            ->map(fn($r) => ['category' => $r->category, 'total' => (float) $r->total]);

        // ── Account balances (live, not period-scoped) ────────────────────────
        $accounts = Account::where('status', 1)
            ->get(['id', 'name', 'opening_balance'])
            ->map(fn($a) => [
                'id'      => $a->id,
                'name'    => $a->name,
                'balance' => (float) $a->opening_balance,
            ]);

        // ── Recent 5 transactions (all time) ──────────────────────────────────
        $recent = Transaction::with(['account', 'debitSector', 'creditSector'])
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        return successResponse('Dashboard stats fetched successfully.', [
            'filter'          => $filter,
            'period'          => ['start' => $startDate, 'end' => $endDate],
            'totals'          => [
                'total_income'  => (float) $totalIncome,
                'total_expense' => (float) $totalExpense,
                'net_balance'   => (float) $netBalance,
            ],
            'chart_data'      => $chartData,
            'top_categories'  => $topCategories,
            'accounts'        => $accounts,
            'recent_transactions' => TransactionResource::collection($recent),
        ]);
    }

    // ── Helpers ────────────────────────────────────────────────────────────────

    /**
     * Returns [$startDate, $endDate, $chartGroupBy]
     * chartGroupBy: 'daily' | 'monthly'
     */
    private function resolveDateRange(string $filter): array
    {
        $now = Carbon::now();

        switch ($filter) {
            case 'today':
                return [
                    $now->copy()->startOfDay()->toDateString(),
                    $now->copy()->endOfDay()->toDateString(),
                    'daily',
                ];
            case 'this_week':
                return [
                    $now->copy()->startOfWeek()->toDateString(),
                    $now->copy()->endOfWeek()->toDateString(),
                    'daily',
                ];
            case 'last_week':
                return [
                    $now->copy()->subWeek()->startOfWeek()->toDateString(),
                    $now->copy()->subWeek()->endOfWeek()->toDateString(),
                    'daily',
                ];
            case 'last_month':
                return [
                    $now->copy()->subMonth()->startOfMonth()->toDateString(),
                    $now->copy()->subMonth()->endOfMonth()->toDateString(),
                    'daily',
                ];
            case 'this_year':
                return [
                    $now->copy()->startOfYear()->toDateString(),
                    $now->copy()->endOfYear()->toDateString(),
                    'monthly',
                ];
            case 'this_month':
            default:
                return [
                    $now->copy()->startOfMonth()->toDateString(),
                    $now->copy()->endOfMonth()->toDateString(),
                    'daily',
                ];
        }
    }

    /**
     * Build chart data points grouped by day or month.
     * Returns array of { label, income, expense }
     */
    private function buildChartData($query, string $groupBy, string $startDate, string $endDate): array
    {
        if ($groupBy === 'monthly') {
            $rows = (clone $query)
                ->select(
                    DB::raw('YEAR(date) as yr'),
                    DB::raw('MONTH(date) as mo'),
                    DB::raw("SUM(CASE WHEN type = 'Income'  THEN amount ELSE 0 END) as income"),
                    DB::raw("SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END) as expense")
                )
                ->groupBy('yr', 'mo')
                ->orderBy('yr')
                ->orderBy('mo')
                ->get();

            // Fill every month of the year
            $map = [];
            foreach ($rows as $r) {
                $map["{$r->yr}-{$r->mo}"] = $r;
            }

            $result  = [];
            $current = Carbon::parse($startDate)->startOfMonth();
            $last    = Carbon::parse($endDate)->startOfMonth();

            while ($current->lte($last)) {
                $key = $current->year . '-' . $current->month;
                $r   = $map[$key] ?? null;
                $result[] = [
                    'label'   => $current->format('M Y'),
                    'income'  => $r ? (float) $r->income  : 0,
                    'expense' => $r ? (float) $r->expense : 0,
                ];
                $current->addMonth();
            }

            return $result;
        }

        // Daily grouping
        $rows = (clone $query)
            ->select(
                'date',
                DB::raw("SUM(CASE WHEN type = 'Income'  THEN amount ELSE 0 END) as income"),
                DB::raw("SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END) as expense")
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->keyBy('date');

        $result  = [];
        $current = Carbon::parse($startDate);
        $last    = Carbon::parse($endDate);

        while ($current->lte($last)) {
            $dateStr  = $current->toDateString();
            $r        = $rows[$dateStr] ?? null;
            $result[] = [
                'label'   => $current->format('d M'),
                'income'  => $r ? (float) $r->income  : 0,
                'expense' => $r ? (float) $r->expense : 0,
            ];
            $current->addDay();
        }

        return $result;
    }
}
