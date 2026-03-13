import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Send, RefreshCw, TrendingUp, TrendingDown, ReceiptText, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import api from '../api/axios';

const DailyLedger = () => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [sectors, setSectors] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [todayIncomes, setTodayIncomes] = useState([]);
    const [todayExpenses, setTodayExpenses] = useState([]);
    const [summary, setSummary] = useState({ total_income: 0, total_expense: 0, net_balance: 0 });
    const [loading, setLoading] = useState(false);

    // Income form state
    const [incCategoryId, setIncCategoryId] = useState('');
    const [incDescription, setIncDescription] = useState('');
    const [incAmount, setIncAmount] = useState('');
    const [incSubmitting, setIncSubmitting] = useState(false);

    // Expense form state
    const [expAccountId, setExpAccountId] = useState('');
    const [expCategoryId, setExpCategoryId] = useState('');
    const [expDescription, setExpDescription] = useState('');
    const [expAmount, setExpAmount] = useState('');
    const [expSubmitting, setExpSubmitting] = useState(false);

    // Refs for keyboard nav
    const incDescRef = useRef(null);
    const incAmtRef  = useRef(null);
    const expDescRef = useRef(null);
    const expAmtRef  = useRef(null);

    // ── Fetch worksheet data ─────────────────────────────────────────────────
    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/api/admin/daily-worksheet?date=${date}`);
            const d = res.data?.data;
            setSectors(Array.isArray(d?.sectors)   ? d.sectors  : []);
            setAccounts(Array.isArray(d?.accounts)  ? d.accounts : []);
            setTodayIncomes(d?.today_incomes  ? [...d.today_incomes]  : []);
            setTodayExpenses(d?.today_expenses ? [...d.today_expenses] : []);
            setSummary(d?.summary || { total_income: 0, total_expense: 0, net_balance: 0 });

            // Seed default selects on first load
            if (d?.sectors?.length > 0) {
                if (!incCategoryId) setIncCategoryId(d.sectors[0].id);
                if (!expCategoryId) setExpCategoryId(d.sectors[0].id);
            }
            if (d?.accounts?.length > 0) {
                if (!expAccountId) setExpAccountId(d.accounts[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch worksheet data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, [date]);

    const handleKeyDown = (e, nextRef) => {
        if (e.key === 'Enter') { e.preventDefault(); nextRef?.current?.focus(); }
    };

    // ── Add Transaction (with SweetAlert confirm) ────────────────────────────
    const handleAddIncome = async (e) => {
        e.preventDefault();
        if (!incAmount || isNaN(incAmount)) return;

        const result = await Swal.fire({
            title: 'Confirm Entry',
            text: 'Are you sure you want to add this income transaction?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#059669',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Yes, add it!',
        });

        if (!result.isConfirmed) return;

        setIncSubmitting(true);
        try {
            await api.post('/api/admin/transactions', {
                date,
                type: 'Income',
                debit_sector_id: incCategoryId,
                amount: incAmount,
                description: incDescription || 'Income',
            });
            setIncDescription('');
            setIncAmount('');
            incDescRef.current?.focus();
            await fetchData();
            Swal.fire({
                toast: true, position: 'top-end', icon: 'success',
                title: 'Income added!', showConfirmButton: false, timer: 1800, timerProgressBar: true,
            });
        } catch (error) {
            console.error('Failed to add income', error);
            Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not add income. Please try again.' });
        } finally {
            setIncSubmitting(false);
        }
    };

    const handleAddExpense = async (e) => {
        e.preventDefault();
        if (!expAmount || isNaN(expAmount)) return;

        const result = await Swal.fire({
            title: 'Confirm Entry',
            text: 'Are you sure you want to add this expense transaction?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Yes, add it!',
        });

        if (!result.isConfirmed) return;

        setExpSubmitting(true);
        try {
            await api.post('/api/admin/transactions', {
                date,
                type: 'Expense',
                account_id: expAccountId,
                debit_sector_id: expCategoryId,
                amount: expAmount,
                description: expDescription || 'Expense',
            });
            setExpDescription('');
            setExpAmount('');
            expDescRef.current?.focus();
            await fetchData();
            Swal.fire({
                toast: true, position: 'top-end', icon: 'success',
                title: 'Expense added!', showConfirmButton: false, timer: 1800, timerProgressBar: true,
            });
        } catch (error) {
            console.error('Failed to add expense', error);
            Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not add expense. Please try again.' });
        } finally {
            setExpSubmitting(false);
        }
    };

    // ── Delete Transaction ───────────────────────────────────────────────────
    const handleDeleteTransaction = async (transactionId) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e11d48',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Yes, delete it!',
        });

        if (!result.isConfirmed) return;

        try {
            await api.delete('/api/admin/transactions/delete', {
                data: { id: transactionId }
            });
            await fetchData();
            Swal.fire({
                toast: true, position: 'top-end', icon: 'success',
                title: 'Transaction deleted!', showConfirmButton: false, timer: 1800, timerProgressBar: true,
            });
        } catch (error) {
            console.error('Failed to delete transaction', error);
            Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete the transaction.' });
        }
    };

    const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

    return (
        <div className="space-y-6">
            {/* ── Page Header ─────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Daily Ledger</h2>
                    <p className="text-sm text-slate-500 mt-1">Record today's income and expense transactions side-by-side.</p>
                </div>
                <div className="flex items-center gap-3 bg-white px-4 py-2 border border-slate-200 rounded-lg shadow-sm">
                    <Calendar className="w-5 h-5 text-slate-400" />
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="bg-transparent text-sm font-semibold text-slate-700 outline-none w-32 cursor-pointer"
                    />
                    {loading && <RefreshCw className="w-4 h-4 text-blue-500 animate-spin ml-1" />}
                </div>
            </div>

            {/* ── Summary Bar ─────────────────────────────────────────────── */}
            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-5 grid grid-cols-3 divide-x divide-slate-100">
                <div className="px-4 text-center">
                    <p className="text-xs uppercase tracking-wider font-bold text-emerald-500 mb-1">Total Income</p>
                    <p className="text-2xl font-black text-emerald-600 font-mono">৳ {fmt(summary.total_income)}</p>
                </div>
                <div className="px-4 text-center">
                    <p className="text-xs uppercase tracking-wider font-bold text-rose-500 mb-1">Total Expense</p>
                    <p className="text-2xl font-black text-rose-600 font-mono">৳ {fmt(summary.total_expense)}</p>
                </div>
                <div className="px-4 text-center">
                    <p className="text-xs uppercase tracking-wider font-bold text-blue-400 mb-1">Net Balance</p>
                    <p className={`text-2xl font-black font-mono ${summary.net_balance >= 0 ? 'text-blue-700' : 'text-rose-600'}`}>
                        ৳ {fmt(summary.net_balance)}
                    </p>
                </div>
            </div>

            {/* ── Split Screen ────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* ═══════════════════════════════════════════════════════════
                    LEFT: INCOME ENTRY
                ═══════════════════════════════════════════════════════════ */}
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden flex flex-col" style={{ minHeight: '520px' }}>
                    {/* Card Header */}
                    <div className="border-b border-emerald-100 p-4 bg-emerald-50/60 flex items-center gap-2">
                        <div className="h-7 w-7 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-emerald-800 text-sm tracking-wide uppercase leading-none">Income Entry</h3>
                            <p className="text-[10px] text-emerald-600 mt-0.5">Money In</p>
                        </div>
                    </div>

                    {/* Entry Form */}
                    <div className="p-4 border-b border-slate-100 bg-white">
                        <form onSubmit={handleAddIncome} className="flex gap-2 items-end">
                            {/* Category */}
                            <div className="flex-1 min-w-0">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Category</label>
                                <select
                                    value={incCategoryId}
                                    onChange={(e) => setIncCategoryId(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-400 outline-none text-xs font-medium py-2 px-2 text-slate-700 rounded-lg transition-colors"
                                >
                                    {sectors.length === 0
                                        ? <option value="">No categories</option>
                                        : sectors.map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                                    }
                                </select>
                            </div>

                            {/* Description */}
                            <div className="flex-1 min-w-0">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Note</label>
                                <input
                                    ref={incDescRef}
                                    type="text"
                                    placeholder="Optional note..."
                                    value={incDescription}
                                    onChange={(e) => setIncDescription(e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(e, incAmtRef)}
                                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-400 outline-none text-xs py-2 px-2 text-slate-800 rounded-lg transition-colors placeholder:text-slate-300"
                                />
                            </div>

                            {/* Amount */}
                            <div className="w-24 shrink-0">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Amount</label>
                                <input
                                    ref={incAmtRef}
                                    type="number"
                                    placeholder="0.00"
                                    required
                                    min="0.01"
                                    step="any"
                                    value={incAmount}
                                    onChange={(e) => setIncAmount(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-400 outline-none text-xs py-2 px-2 text-right font-mono font-bold text-slate-800 rounded-lg transition-colors"
                                />
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={incSubmitting}
                                className="shrink-0 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-lg px-3 py-2 flex items-center justify-center h-[34px] transition-all shadow-sm disabled:opacity-50"
                                title="Add Income"
                            >
                                {incSubmitting
                                    ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                    : <Send className="w-3.5 h-3.5" />
                                }
                            </button>
                        </form>
                    </div>

                    {/* Income Table */}
                    <div className="flex-1 overflow-y-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-100 sticky top-0 z-10">
                                <tr>
                                    <th className="py-3 px-4 font-bold text-slate-500 uppercase tracking-wide">Category</th>
                                    <th className="py-3 px-4 font-bold text-slate-500 uppercase tracking-wide">Note</th>
                                    <th className="py-3 px-4 font-bold text-slate-500 uppercase tracking-wide text-right">Amount</th>
                                    <th className="py-3 px-2 w-8"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading && todayIncomes.length === 0 ? (
                                    <tr><td colSpan="4" className="py-10 text-center">
                                        <RefreshCw className="w-5 h-5 text-slate-200 animate-spin mx-auto" />
                                    </td></tr>
                                ) : todayIncomes.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="py-14 text-center">
                                            <TrendingUp className="w-8 h-8 text-slate-100 mx-auto mb-2" />
                                            <p className="text-slate-400 text-sm font-medium">No income recorded yet</p>
                                            <p className="text-slate-300 text-xs mt-1">Use the form above to add income</p>
                                        </td>
                                    </tr>
                                ) : (
                                    todayIncomes.map((t, idx) => (
                                        <tr key={t.id ?? idx} className="hover:bg-emerald-50/30 transition-colors group">
                                            <td className="py-3 px-4 font-semibold text-slate-700 truncate max-w-[90px]">
                                                {t.debit_sector?.name || t.credit_sector?.name || '—'}
                                            </td>
                                            <td className="py-3 px-4 text-slate-500 truncate max-w-[110px]">
                                                {t.description || '—'}
                                            </td>
                                            <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">
                                                +{fmt(t.amount)}
                                            </td>
                                            <td className="py-3 px-2 text-center">
                                                <button
                                                    onClick={() => handleDeleteTransaction(t.id)}
                                                    className="p-1 rounded text-slate-200 hover:text-rose-500 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Income Footer */}
                    <div className="border-t border-slate-100 px-4 py-3 bg-emerald-50/50 flex justify-between items-center">
                        <span className="text-xs font-semibold text-slate-500">{todayIncomes.length} transaction{todayIncomes.length !== 1 ? 's' : ''}</span>
                        <span className="font-black text-emerald-600 font-mono text-sm">৳ {fmt(summary.total_income)}</span>
                    </div>
                </div>

                {/* ═══════════════════════════════════════════════════════════
                    RIGHT: EXPENSE ENTRY
                ═══════════════════════════════════════════════════════════ */}
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden flex flex-col" style={{ minHeight: '520px' }}>
                    {/* Card Header */}
                    <div className="border-b border-rose-100 p-4 bg-rose-50/60 flex items-center gap-2">
                        <div className="h-7 w-7 bg-rose-100 rounded-lg flex items-center justify-center">
                            <TrendingDown className="w-4 h-4 text-rose-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-rose-800 text-sm tracking-wide uppercase leading-none">Expense Entry</h3>
                            <p className="text-[10px] text-rose-500 mt-0.5">Money Out</p>
                        </div>
                    </div>

                    {/* Entry Form */}
                    <div className="p-4 border-b border-slate-100 bg-white">
                        <form onSubmit={handleAddExpense} className="flex gap-2 items-end flex-wrap">
                            {/* Account */}
                            <div className="w-[22%] min-w-[70px]">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Account</label>
                                <select
                                    value={expAccountId}
                                    onChange={(e) => setExpAccountId(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-rose-400 outline-none text-xs font-medium py-2 px-2 text-slate-700 rounded-lg transition-colors"
                                >
                                    {accounts.length === 0
                                        ? <option value="">No accounts</option>
                                        : accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)
                                    }
                                </select>
                            </div>

                            {/* Category */}
                            <div className="w-[22%] min-w-[70px]">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Category</label>
                                <select
                                    value={expCategoryId}
                                    onChange={(e) => setExpCategoryId(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-rose-400 outline-none text-xs font-medium py-2 px-2 text-slate-700 rounded-lg transition-colors"
                                >
                                    {sectors.length === 0
                                        ? <option value="">No categories</option>
                                        : sectors.map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                                    }
                                </select>
                            </div>

                            {/* Description */}
                            <div className="flex-1 min-w-[70px]">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Note</label>
                                <input
                                    ref={expDescRef}
                                    type="text"
                                    placeholder="Optional note..."
                                    value={expDescription}
                                    onChange={(e) => setExpDescription(e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(e, expAmtRef)}
                                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-rose-400 outline-none text-xs py-2 px-2 text-slate-800 rounded-lg transition-colors placeholder:text-slate-300"
                                />
                            </div>

                            {/* Amount */}
                            <div className="w-20 shrink-0">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Amount</label>
                                <input
                                    ref={expAmtRef}
                                    type="number"
                                    placeholder="0.00"
                                    required
                                    min="0.01"
                                    step="any"
                                    value={expAmount}
                                    onChange={(e) => setExpAmount(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-rose-400 outline-none text-xs py-2 px-2 text-right font-mono font-bold text-slate-800 rounded-lg transition-colors"
                                />
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={expSubmitting}
                                className="shrink-0 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-lg px-3 py-2 flex items-center justify-center h-[34px] transition-all shadow-sm disabled:opacity-50"
                                title="Add Expense"
                            >
                                {expSubmitting
                                    ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                    : <Send className="w-3.5 h-3.5" />
                                }
                            </button>
                        </form>
                    </div>

                    {/* Expense Table */}
                    <div className="flex-1 overflow-y-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-100 sticky top-0 z-10">
                                <tr>
                                    <th className="py-3 px-4 font-bold text-slate-500 uppercase tracking-wide">Account</th>
                                    <th className="py-3 px-4 font-bold text-slate-500 uppercase tracking-wide">Category</th>
                                    <th className="py-3 px-4 font-bold text-slate-500 uppercase tracking-wide">Note</th>
                                    <th className="py-3 px-4 font-bold text-slate-500 uppercase tracking-wide text-right">Amount</th>
                                    <th className="py-3 px-2 w-8"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading && todayExpenses.length === 0 ? (
                                    <tr><td colSpan="5" className="py-10 text-center">
                                        <RefreshCw className="w-5 h-5 text-slate-200 animate-spin mx-auto" />
                                    </td></tr>
                                ) : todayExpenses.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="py-14 text-center">
                                            <ReceiptText className="w-8 h-8 text-slate-100 mx-auto mb-2" />
                                            <p className="text-slate-400 text-sm font-medium">No expenses recorded yet</p>
                                            <p className="text-slate-300 text-xs mt-1">Use the form above to add an expense</p>
                                        </td>
                                    </tr>
                                ) : (
                                    todayExpenses.map((t, idx) => (
                                        <tr key={t.id ?? idx} className="hover:bg-rose-50/30 transition-colors group">
                                            <td className="py-3 px-4 font-semibold text-slate-600 truncate max-w-[75px]">
                                                {t.account?.name || '—'}
                                            </td>
                                            <td className="py-3 px-4 font-semibold text-slate-700 truncate max-w-[75px]">
                                                {t.debit_sector?.name || t.credit_sector?.name || '—'}
                                            </td>
                                            <td className="py-3 px-4 text-slate-500 truncate max-w-[90px]">
                                                {t.description || '—'}
                                            </td>
                                            <td className="py-3 px-4 text-right font-mono font-bold text-rose-600">
                                                {fmt(t.amount)}
                                            </td>
                                            <td className="py-3 px-2 text-center">
                                                <button
                                                    onClick={() => handleDeleteTransaction(t.id)}
                                                    className="p-1 rounded text-slate-200 hover:text-rose-500 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Expense Footer */}
                    <div className="border-t border-slate-100 px-4 py-3 bg-rose-50/50 flex justify-between items-center">
                        <span className="text-xs font-semibold text-slate-500">{todayExpenses.length} transaction{todayExpenses.length !== 1 ? 's' : ''}</span>
                        <span className="font-black text-rose-600 font-mono text-sm">৳ {fmt(summary.total_expense)}</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DailyLedger;
