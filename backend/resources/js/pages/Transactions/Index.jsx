import React, { useState, useEffect, useCallback } from 'react';
import {
    ClipboardList, Calendar, Search, Edit2, Trash2,
    TrendingUp, TrendingDown, ChevronLeft, ChevronRight, RefreshCw,
} from 'lucide-react';
import Swal from 'sweetalert2';
import api from '../../api/axios';
import TransactionEditModal from '../../components/TransactionEditModal';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt    = (n)  => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const TypeBadge = ({ type }) =>
    type === 'Income' ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">
            <TrendingUp className="w-3 h-3" /> Income
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
            <TrendingDown className="w-3 h-3" /> Expense
        </span>
    );

// ─── Main Page ────────────────────────────────────────────────────────────────
const TransactionsIndex = () => {
    // ── Filter state ─────────────────────────────────────────────────────────
    const [startDate,  setStartDate]  = useState('');
    const [endDate,    setEndDate]    = useState('');
    const [typeFilter, setTypeFilter] = useState('');

    // ── Data state ───────────────────────────────────────────────────────────
    const [transactions, setTransactions] = useState([]);
    const [accounts,     setAccounts]     = useState([]);
    const [sectors,      setSectors]      = useState([]);
    const [meta,         setMeta]         = useState({ current_page: 1, last_page: 1, total: 0 });
    const [loading,      setLoading]      = useState(true);
    const [page,         setPage]         = useState(1);

    // ── Summary ──────────────────────────────────────────────────────────────
    const [summary, setSummary] = useState({ income: 0, expense: 0 });

    // ── Edit modal state ─────────────────────────────────────────────────────
    const [isEditOpen,   setIsEditOpen]   = useState(false);
    const [selectedTx,   setSelectedTx]   = useState(null);

    // ── Fetch transactions ────────────────────────────────────────────────────
    const fetchTransactions = useCallback(async (opts = {}) => {
        setLoading(true);
        try {
            const res = await api.get('/api/admin/transactions', {
                params: {
                    page:       opts.page ?? page,
                    limit:      15,
                    start_date: startDate || undefined,
                    end_date:   endDate   || undefined,
                    type:       typeFilter || undefined,
                },
            });
            const d   = res.data?.data;

            // Support both docs and data pagination keys
            const items   = d?.docs       || d?.data        || [];
            const pageMeta = {
                current_page: d?.current_page ?? d?.currentPage ?? 1,
                last_page:    d?.last_page    ?? d?.lastPage    ?? 1,
                total:        d?.total        ?? items.length,
            };

            const list = Array.isArray(items) ? items : [];
            setTransactions(list);
            setMeta(pageMeta);

            // Use backend filtered totals when available, otherwise compute from visible page
            const backendIncome  = res.data?.summary?.total_income;
            const backendExpense = res.data?.summary?.total_expense;
            if (backendIncome !== undefined && backendExpense !== undefined) {
                setSummary({ income: backendIncome, expense: backendExpense });
            } else {
                const inc = list.filter(t => t.type === 'Income').reduce((s, t) => s + Number(t.amount), 0);
                const exp = list.filter(t => t.type === 'Expense').reduce((s, t) => s + Number(t.amount), 0);
                setSummary({ income: inc, expense: exp });
            }
        } catch (err) {
            console.error('Failed to fetch transactions', err);
            setTransactions([]);
        } finally {
            setLoading(false);
        }
    }, [startDate, endDate, typeFilter, page]);

    // ── Fetch accounts & sectors for edit modal ───────────────────────────────
    const fetchDropdowns = async () => {
        try {
            const [accRes, secRes] = await Promise.all([
                api.get('/api/admin/accounts?limit=200'),
                api.get('/api/admin/sectors?limit=200'),
            ]);
            const accData = accRes.data?.data;
            const secData = secRes.data?.data;
            setAccounts(Array.isArray(accData?.docs || accData?.data || accData) ? (accData?.docs || accData?.data || accData) : []);
            setSectors(Array.isArray(secData?.docs || secData?.data || secData) ? (secData?.docs || secData?.data || secData) : []);
        } catch (err) {
            console.error('Failed to fetch dropdowns', err);
        }
    };

    useEffect(() => { fetchDropdowns(); }, []);

    // Auto-fetch whenever filters or page change
    useEffect(() => {
        fetchTransactions({ page });
    }, [startDate, endDate, typeFilter, page]);

    // Reset to page 1 when filters change (not on page change itself)
    useEffect(() => {
        setPage(1);
    }, [startDate, endDate, typeFilter]);

    const handleDelete = async (tx) => {
        const result = await Swal.fire({
            title: 'Delete Transaction?',
            text: `This will permanently remove the ৳ ${fmt(tx.amount)} ${tx.type} entry and revert the account balance.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e11d48',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Yes, delete it!',
        });
        if (!result.isConfirmed) return;
        try {
            await api.delete('/api/admin/transactions/delete', { data: { id: tx.id } });
            fetchTransactions({ page });
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Transaction deleted!', showConfirmButton: false, timer: 1800, timerProgressBar: true });
        } catch (err) {
            Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete the transaction.' });
        }
    };

    const handleOpenEdit = (tx) => { setSelectedTx(tx); setIsEditOpen(true); };

    const handleEditSubmit = async (updatedData) => {
        try {
            await api.patch(`/api/admin/transactions/${updatedData.id}`, {
                date:            updatedData.date  || selectedTx?.date,
                type:            updatedData.type,
                account_id:      updatedData.account_id,
                debit_sector_id: updatedData.debit_sector_id,
                description:     updatedData.description,
                amount:          updatedData.amount,
            });
            setIsEditOpen(false);
            setSelectedTx(null);
            fetchTransactions({ page });
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Transaction updated!', showConfirmButton: false, timer: 1800, timerProgressBar: true });
        } catch (err) {
            Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not update the transaction.' });
        }
    };

    return (
        <div className="space-y-6">
            {/* ── Page Header ─────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-200">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                        <ClipboardList className="w-6 h-6 text-blue-500" />
                        Transaction History
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">Browse, filter, edit, and delete all recorded transactions.</p>
                </div>
                {loading && <RefreshCw className="w-5 h-5 text-blue-400 animate-spin" />}
            </div>

            {/* ── Filter Bar ──────────────────────────────────────────────── */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.08)] p-4">
                <div className="flex flex-wrap items-end gap-3">
                    {/* Start Date */}
                    <div className="flex-1 min-w-[130px]">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Start Date</label>
                        <div className="relative">
                            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="date" value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            />
                        </div>
                    </div>

                    {/* End Date */}
                    <div className="flex-1 min-w-[130px]">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">End Date</label>
                        <div className="relative">
                            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="date" value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            />
                        </div>
                    </div>

                    {/* Type */}
                    <div className="w-36">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Type</label>
                        <select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        >
                            <option value="">All Types</option>
                            <option value="Income">Income</option>
                            <option value="Expense">Expense</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* ── Summary Strip ───────────────────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.07)] px-5 py-4 flex items-center gap-3">
                    <div className="h-9 w-9 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                        <TrendingUp className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Income</p>
                        <p className="text-base md:text-lg font-black text-emerald-600 font-mono truncate">৳ {fmt(summary.income)}</p>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.07)] px-5 py-4 flex items-center gap-3">
                    <div className="h-9 w-9 bg-rose-100 rounded-lg flex items-center justify-center shrink-0">
                        <TrendingDown className="w-5 h-5 text-rose-600" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Expense</p>
                        <p className="text-base md:text-lg font-black text-rose-600 font-mono truncate">৳ {fmt(summary.expense)}</p>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.07)] px-5 py-4 flex items-center gap-3 sm:col-span-2 lg:col-span-1">
                    <div className="h-9 w-9 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                        <Search className="w-5 h-5 text-blue-500" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Records</p>
                        <p className="text-base md:text-lg font-black text-blue-700 font-mono">{meta.total}</p>
                    </div>
                </div>
            </div>

            {/* ── Data Table ──────────────────────────────────────────────── */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.08)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-5 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wide">Date</th>
                                <th className="px-5 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wide">Type</th>
                                <th className="px-5 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wide">Account</th>
                                <th className="px-5 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wide">Category</th>
                                <th className="px-5 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wide">Note</th>
                                <th className="px-5 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wide text-right">Amount</th>
                                <th className="px-5 py-4 font-semibold text-slate-500 text-xs uppercase tracking-wide text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="py-16 text-center">
                                        <RefreshCw className="w-6 h-6 text-blue-300 animate-spin mx-auto mb-2" />
                                        <p className="text-sm text-slate-400">Loading transactions…</p>
                                    </td>
                                </tr>
                            ) : (transactions || []).length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-16 text-center">
                                        <ClipboardList className="w-10 h-10 text-slate-100 mx-auto mb-3" />
                                        <p className="text-slate-400 font-medium">No transactions found</p>
                                        <p className="text-slate-300 text-xs mt-1">Try adjusting your filters or date range</p>
                                    </td>
                                </tr>
                            ) : (
                                (transactions || []).map((tx, idx) => (
                                    <tr key={tx.id ?? idx} className="hover:bg-slate-50/60 transition-colors group">
                                        {/* Date */}
                                        <td className="px-5 py-3.5">
                                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                                                {fmtDate(tx.date)}
                                            </span>
                                        </td>

                                        {/* Type badge */}
                                        <td className="px-5 py-3.5">
                                            <TypeBadge type={tx.type} />
                                        </td>

                                        {/* Account */}
                                        <td className="px-5 py-3.5 text-sm font-semibold text-slate-700 max-w-[110px] truncate">
                                            {tx.account?.name || <span className="text-slate-300">—</span>}
                                        </td>

                                        {/* Category */}
                                        <td className="px-5 py-3.5 text-sm text-slate-600 max-w-[110px] truncate">
                                            {tx.debit_sector?.name || tx.credit_sector?.name || <span className="text-slate-300">—</span>}
                                        </td>

                                        {/* Note */}
                                        <td className="px-5 py-3.5 text-sm text-slate-500 max-w-[150px] truncate">
                                            {tx.description || <span className="text-slate-300">—</span>}
                                        </td>

                                        {/* Amount */}
                                        <td className={`px-5 py-3.5 text-right font-mono font-bold text-sm ${tx.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {tx.type === 'Income' ? '+' : ''}৳ {fmt(tx.amount)}
                                        </td>

                                        {/* Actions */}
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-center gap-1.5">
                                                {/* <button
                                                    onClick={() => handleOpenEdit(tx)}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors border border-blue-100"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-3.5 h-3.5" /> Edit
                                                </button> */}
                                                <button
                                                    onClick={() => handleDelete(tx)}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors border border-rose-100"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* ── Pagination ───────────────────────────────────────────── */}
                <div className="bg-slate-50 border-t border-slate-100 px-5 py-3 flex items-center justify-between text-sm">
                    <p className="text-slate-500 text-xs">
                        Page <span className="font-bold text-slate-700">{meta.current_page}</span> of{' '}
                        <span className="font-bold text-slate-700">{meta.last_page}</span>
                        {' '}· <span className="font-bold text-slate-700">{meta.total}</span> total records
                    </p>
                    <div className="flex items-center gap-1.5">
                        <button
                            disabled={meta.current_page <= 1 || loading}
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-3.5 h-3.5" /> Prev
                        </button>
                        <button
                            disabled={meta.current_page >= meta.last_page || loading}
                            onClick={() => setPage(p => p + 1)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            Next <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Edit Modal ───────────────────────────────────────────────── */}
            <TransactionEditModal
                isOpen={isEditOpen}
                onClose={() => { setIsEditOpen(false); setSelectedTx(null); }}
                onSubmit={handleEditSubmit}
                transaction={selectedTx}
                accounts={accounts}
                sectors={sectors}
            />
        </div>
    );
};

export default TransactionsIndex;
