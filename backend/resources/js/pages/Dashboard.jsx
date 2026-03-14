import React, { useState, useEffect, useCallback } from 'react';
import {
    ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, TrendingDown,
    BarChart3, RefreshCw, AlertCircle, Landmark, Tag,
} from 'lucide-react';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend,
} from 'recharts';
import api from '../api/axios';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt    = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// ─── Filter Options ───────────────────────────────────────────────────────────
const FILTERS = [
    { value: 'today',      label: 'Today' },
    { value: 'this_week',  label: 'This Week' },
    { value: 'last_week',  label: 'Last Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'this_year',  label: 'This Year' },
];

// ─── Custom Tooltip for Recharts ──────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-slate-800 text-white text-xs rounded-lg px-3 py-2 shadow-xl border border-slate-700">
            <p className="font-bold mb-1 text-slate-300">{label}</p>
            {payload.map((p) => (
                <p key={p.dataKey} style={{ color: p.color }} className="font-semibold">
                    {p.name}: ৳ {fmt(p.value)}
                </p>
            ))}
        </div>
    );
};

// ─── Type Badge ───────────────────────────────────────────────────────────────
const TypeBadge = ({ type }) =>
    type === 'Income' ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
            <TrendingUp className="w-2.5 h-2.5" /> Income
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
            <TrendingDown className="w-2.5 h-2.5" /> Expense
        </span>
    );

// ─── Skeleton Loader ──────────────────────────────────────────────────────────
const Skeleton = ({ className = '' }) => (
    <div className={`bg-slate-100 animate-pulse rounded-lg ${className}`} />
);

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const Dashboard = () => {
    const [filter,   setFilter]   = useState('this_month');
    const [data,     setData]     = useState(null);
    const [loading,  setLoading]  = useState(true);
    const [error,    setError]    = useState(null);

    const fetchDashboardData = useCallback(async (selectedFilter) => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get('/api/admin/dashboard/stats', {
                params: { filter: selectedFilter },
            });
            setData(res.data?.data ?? null);
        } catch (err) {
            console.error('Dashboard fetch failed', err);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData(filter);
    }, [filter, fetchDashboardData]);

    const totals      = data?.totals          ?? { total_income: 0, total_expense: 0, net_balance: 0 };
    const chartData   = data?.chart_data      ?? [];
    const accounts    = data?.accounts        ?? [];
    const categories  = data?.top_categories  ?? [];
    const recent      = data?.recent_transactions ?? [];
    const filterLabel = FILTERS.find(f => f.value === filter)?.label ?? '';

    const hasChartData = chartData.some(d => d.income > 0 || d.expense > 0);

    return (
        <div className="space-y-6">

            {/* ── Page Header ─────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-200">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-blue-500" />
                        Financial Overview
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Real-time analytics for <span className="font-semibold text-slate-700">{filterLabel}</span>
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {loading && <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />}
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2 outline-none shadow-sm font-medium"
                    >
                        {FILTERS.map(f => (
                            <option key={f.value} value={f.value}>{f.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* ── Error ───────────────────────────────────────────────────── */}
            {error && (
                <div className="flex items-center gap-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                </div>
            )}

            {/* ── Stat Cards ──────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Income */}
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Total Income</span>
                        <div className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <ArrowUpRight className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="relative z-10">
                        {loading
                            ? <Skeleton className="h-9 w-40 mb-2" />
                            : <span className="text-3xl font-bold text-slate-800">৳ {fmt(totals.total_income)}</span>
                        }
                        <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 mt-2">
                            <TrendingUp className="w-3 h-3" />
                            <span>{filterLabel}</span>
                        </div>
                    </div>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-emerald-50 rounded-full blur-2xl opacity-60 pointer-events-none" />
                </div>

                {/* Expense */}
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Total Expenses</span>
                        <div className="h-10 w-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                            <ArrowDownRight className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="relative z-10">
                        {loading
                            ? <Skeleton className="h-9 w-40 mb-2" />
                            : <span className="text-3xl font-bold text-slate-800">৳ {fmt(totals.total_expense)}</span>
                        }
                        <div className="flex items-center gap-1 text-xs font-semibold text-rose-600 mt-2">
                            <TrendingDown className="w-3 h-3" />
                            <span>{filterLabel}</span>
                        </div>
                    </div>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-rose-50 rounded-full blur-2xl opacity-60 pointer-events-none" />
                </div>

                {/* Net Balance */}
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Net Balance</span>
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${totals.net_balance >= 0 ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
                            <Wallet className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="relative z-10">
                        {loading
                            ? <Skeleton className="h-9 w-40 mb-2" />
                            : <span className={`text-3xl font-bold ${totals.net_balance >= 0 ? 'text-blue-700' : 'text-amber-600'}`}>
                                  ৳ {fmt(Math.abs(totals.net_balance))}
                              </span>
                        }
                        <div className={`flex items-center gap-1 text-xs font-semibold mt-2 ${totals.net_balance >= 0 ? 'text-blue-600' : 'text-amber-600'}`}>
                            <span>{totals.net_balance >= 0 ? 'Surplus' : 'Deficit'} — {filterLabel}</span>
                        </div>
                    </div>
                    <div className={`absolute -bottom-4 -right-4 w-24 h-24 rounded-full blur-2xl opacity-60 pointer-events-none ${totals.net_balance >= 0 ? 'bg-blue-50' : 'bg-amber-50'}`} />
                </div>
            </div>

            {/* ── Bar Chart ───────────────────────────────────────────────── */}
            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-slate-400" />
                        Income vs Expense — {filterLabel}
                    </h3>
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />Income</span>
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-rose-500 inline-block" />Expense</span>
                    </div>
                </div>

                {loading ? (
                    <div className="h-64 flex items-center justify-center">
                        <RefreshCw className="w-6 h-6 text-blue-300 animate-spin" />
                    </div>
                ) : !hasChartData ? (
                    <div className="h-64 flex flex-col items-center justify-center text-slate-400 gap-2">
                        <BarChart3 className="w-12 h-12 text-slate-100" />
                        <p className="font-semibold text-slate-400">No transactions for this period</p>
                        <p className="text-xs text-slate-300">Try selecting a different time range</p>
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={chartData} barCategoryGap="30%" barGap={3}
                            margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis
                                dataKey="label"
                                tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }}
                                axisLine={false} tickLine={false}
                                interval="preserveStartEnd"
                            />
                            <YAxis
                                tick={{ fontSize: 11, fill: '#94a3b8' }}
                                axisLine={false} tickLine={false}
                                tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}
                                width={48}
                            />
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(241,245,249,0.7)' }} />
                            <Bar dataKey="income"  name="Income"  fill="#10b981" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* ── Bottom Grid: Categories + Accounts ──────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                {/* Top Expense Categories */}
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-5">
                        <Tag className="w-4 h-4 text-slate-400" />
                        Top Expense Categories
                    </h3>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                        </div>
                    ) : categories.length === 0 ? (
                        <p className="text-sm text-slate-400 text-center py-8">No expense data for this period</p>
                    ) : (
                        <div className="space-y-4">
                            {categories.map((cat, idx) => {
                                const maxTotal = categories[0]?.total || 1;
                                const pct = Math.round((cat.total / maxTotal) * 100);
                                const colors = ['bg-rose-500', 'bg-orange-400', 'bg-amber-400'];
                                return (
                                    <div key={idx}>
                                        <div className="flex justify-between items-center mb-1.5">
                                            <span className="text-sm font-semibold text-slate-700">{cat.category}</span>
                                            <span className="text-sm font-bold text-slate-800 font-mono">৳ {fmt(cat.total)}</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-2">
                                            <div
                                                className={`${colors[idx] ?? 'bg-slate-400'} h-2 rounded-full transition-all duration-500`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Wallet & Account Balances */}
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-5">
                        <Landmark className="w-4 h-4 text-slate-400" />
                        Wallet & Account Summary
                    </h3>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
                        </div>
                    ) : accounts.length === 0 ? (
                        <p className="text-sm text-slate-400 text-center py-8">No accounts found</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {accounts.map((acc) => (
                                <div key={acc.id}
                                    className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3"
                                >
                                    <div className="h-9 w-9 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                                        <Landmark className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-slate-500 truncate">{acc.name}</p>
                                        <p className={`text-sm font-black font-mono ${acc.balance >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                                            ৳ {fmt(acc.balance)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ── Recent Transactions ──────────────────────────────────────── */}
            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-800">Recent Transactions</h3>
                    <span className="text-xs text-slate-400 font-medium">Last 5 entries</span>
                </div>

                {loading ? (
                    <div className="p-6 space-y-3">
                        {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                    </div>
                ) : recent.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-sm">No transactions recorded yet</div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {recent.map((tx, idx) => (
                            <div key={tx.id ?? idx} className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50/60 transition-colors">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${tx.type === 'Income' ? 'bg-emerald-50' : 'bg-rose-50'}`}>
                                        {tx.type === 'Income'
                                            ? <TrendingUp className="w-4 h-4 text-emerald-600" />
                                            : <TrendingDown className="w-4 h-4 text-rose-600" />
                                        }
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-700 truncate">
                                            {tx.account?.name ?? '—'}
                                            {tx.debit_sector?.name ? <span className="text-slate-400 font-normal"> · {tx.debit_sector.name}</span> : null}
                                        </p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                                {fmtDate(tx.date)}
                                            </span>
                                            <TypeBadge type={tx.type} />
                                        </div>
                                    </div>
                                </div>
                                <span className={`text-sm font-black font-mono shrink-0 ml-4 ${tx.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {tx.type === 'Income' ? '+' : '−'}৳ {fmt(tx.amount)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
};

export default Dashboard;
