import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Download, Send, RefreshCw, CheckCircle2, ReceiptText } from 'lucide-react';
import api from '../api/axios';

const DailyLedger = () => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [data, setData] = useState({
        asset_sectors: [],
        expense_sectors: [],
        today_expenses: [],
        summary: { total_income: 0, total_expense: 0, net_balance: 0 }
    });
    
    // Quick Add Form State
    const [categoryId, setCategoryId] = useState('');
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [balances, setBalances] = useState({});
    const [loading, setLoading] = useState(false);
    const [savedStatus, setSavedStatus] = useState({});

    // Refs for keyboard nav
    const descRef = useRef(null);
    const amountRef = useRef(null);
    const addBtnRef = useRef(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/admin/daily-worksheet?date=${date}`);
            setData(res.data.data);
            if (!categoryId && res.data.data?.expense_sectors?.length > 0) {
                setCategoryId(res.data.data.expense_sectors[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch worksheet data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // Reset saved statuses on date change
        setSavedStatus({});
    }, [date]);

    const handleAddExpense = async (e) => {
        e.preventDefault();
        if (!amount || isNaN(amount)) return;
        
        try {
            await api.post('/admin/transactions', {
                date: date,
                debit_sector_id: categoryId,
                amount: amount,
                description: description || 'Generated Expense'
            });
            // Reset fields
            setDescription('');
            setAmount('');
            // Focus back to first field
            descRef.current?.focus();
            fetchData();
        } catch (error) {
            console.error('Failed to add expense', error);
        }
    };

    const handleKeyDown = (e, nextRef) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            nextRef.current?.focus();
        }
    };

    const handleBalanceChange = (id, val) => {
        setBalances(prev => ({ ...prev, [id]: val }));
        // Clear saved status if user edits again
        if (savedStatus[id]) {
            setSavedStatus(prev => ({ ...prev, [id]: false }));
        }
    };

    const saveBalance = async (sectorId) => {
        const val = balances[sectorId];
        if (!val) return;
        try {
            await api.post('/admin/daily-balances', {
                date: date,
                sector_id: sectorId,
                amount: val
            });
            setSavedStatus(prev => ({ ...prev, [sectorId]: true }));
            fetchData(); // Refresh summary metrics
        } catch (error) {
            console.error('Failed to save balance', error);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Daily Worksheet</h2>
                    <p className="text-sm text-slate-500 mt-1">Record today's income balances and rapid-entry expenses.</p>
                </div>
                
                <div className="flex items-center gap-3 bg-white px-4 py-2 border border-slate-200 rounded-lg shadow-sm">
                    <Calendar className="w-5 h-5 text-slate-400" />
                    <input 
                        type="date" 
                        value={date} 
                        onChange={(e) => setDate(e.target.value)}
                        className="bg-transparent text-sm font-semibold text-slate-700 outline-none w-32 cursor-pointer"
                    />
                    {loading && <RefreshCw className="w-4 h-4 text-blue-500 animate-spin ml-2" />}
                </div>
            </div>

            {/* Top Summary Widget */}
            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                <div className="flex-1 px-4 py-2 sm:py-0 text-center sm:text-left">
                    <p className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-1">Total Input (Assets)</p>
                    <p className="text-2xl font-black text-emerald-600 font-mono tracking-tight">৳ {Number(data?.summary?.total_income || 0).toLocaleString(undefined, {minimumFractionDigits:2})}</p>
                </div>
                <div className="flex-1 px-4 py-2 sm:py-0 text-center sm:text-left">
                    <p className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-1">Total Output (Expenses)</p>
                    <p className="text-2xl font-black text-rose-600 font-mono tracking-tight">৳ {Number(data?.summary?.total_expense || 0).toLocaleString(undefined, {minimumFractionDigits:2})}</p>
                </div>
                <div className="flex-1 px-4 py-2 sm:py-0 text-center sm:text-left bg-blue-50/50 rounded-lg sm:rounded-none sm:bg-transparent -mx-6 sm:mx-0 px-6 sm:px-4">
                    <p className="text-xs uppercase tracking-wider font-bold text-blue-400 mb-1">Estimated Net Balance</p>
                    <p className={`text-2xl font-black font-mono tracking-tight ${(data?.summary?.net_balance || 0) >= 0 ? 'text-blue-700' : 'text-rose-600'}`}>
                        ৳ {Number(data?.summary?.net_balance || 0).toLocaleString(undefined, {minimumFractionDigits:2})}
                    </p>
                </div>
            </div>

            {/* Main 2-Column Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                
                {/* LEFT: Asset/Income Sectors */}
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden">
                    <div className="border-b border-slate-100 p-4 bg-slate-50/50 flex justify-between items-center">
                        <h3 className="font-bold text-slate-800 text-sm tracking-wide">ASSET & WALLET BALANCES</h3>
                    </div>
                    
                    <div className="p-0">
                        <table className="w-full text-left text-sm">
                            <tbody className="divide-y divide-slate-100">
                                {(data?.asset_sectors || []).map(sector => (
                                    <tr key={sector.id} className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="p-4 w-1/2">
                                            <div className="font-medium text-slate-700 truncate" title={sector.name}>{sector.name}</div>
                                            <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">Starting Balance</div>
                                        </td>
                                        <td className="p-4 w-1/2 text-right relative">
                                            <div className="flex items-center justify-end gap-2 group-focus-within:ring-2 ring-blue-100 rounded">
                                                <span className="text-slate-400 font-mono text-xs">৳</span>
                                                <input 
                                                    type="number" 
                                                    placeholder="0.00" 
                                                    value={balances[sector.id] || ''}
                                                    onChange={(e) => handleBalanceChange(sector.id, e.target.value)}
                                                    onBlur={() => balances[sector.id] && saveBalance(sector.id)}
                                                    className="w-28 text-right bg-transparent border-b border-slate-200 focus:border-blue-500 font-mono font-medium text-slate-800 outline-none pb-1 transition-colors"
                                                />
                                                {savedStatus[sector.id] ? (
                                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                                ) : (
                                                    <button 
                                                        onClick={() => saveBalance(sector.id)}
                                                        className="p-1 rounded bg-slate-100 text-slate-400 hover:bg-blue-600 hover:text-white transition-colors"
                                                        title="Save Balance"
                                                    >
                                                        <Send className="w-3 h-3" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {(!data?.asset_sectors || data.asset_sectors.length === 0) && (
                                    <tr>
                                        <td colSpan="2" className="p-8 text-center text-slate-400">No active asset/wallet sectors found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* RIGHT: Rapid Expense Entry */}
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden flex flex-col h-[600px]">
                    <div className="border-b border-slate-100 p-4 bg-slate-50/50 flex justify-between items-center">
                        <h3 className="font-bold text-slate-800 text-sm tracking-wide">RAPID EXPENSE ENTRY</h3>
                    </div>
                    
                    {/* The Entry Form */}
                    <div className="p-4 border-b border-slate-100 bg-white">
                        <form onSubmit={handleAddExpense} className="flex gap-3">
                            <div className="w-1/3">
                                <select 
                                    value={categoryId} 
                                    onChange={(e) => setCategoryId(e.target.value)}
                                    className="w-full bg-slate-50 border-b border-slate-200 focus:bg-white focus:border-blue-500 outline-none text-xs font-medium py-2 px-2 text-slate-700 rounded-t transition-colors"
                                >
                                    {(data?.expense_sectors || []).map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="w-1/3 group">
                                <input 
                                    ref={descRef}
                                    type="text" 
                                    placeholder="Description" 
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(e, amountRef)}
                                    className="w-full bg-transparent border-b border-slate-200 focus:border-blue-500 outline-none text-xs py-2 px-1 text-slate-800 transition-colors placeholder:text-slate-400"
                                />
                            </div>
                            
                            <div className="w-1/4 group relative">
                                <span className="absolute left-0 top-2 text-slate-400 text-xs font-mono">৳</span>
                                <input 
                                    ref={amountRef}
                                    type="number" 
                                    placeholder="Amount" 
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(e, addBtnRef)}
                                    className="w-full bg-transparent border-b border-slate-200 focus:border-blue-500 outline-none text-xs py-2 pl-4 pr-1 text-right font-mono font-bold text-slate-800 transition-colors placeholder:text-slate-300 placeholder:font-sans placeholder:font-normal"
                                />
                            </div>
                            
                            <button 
                                ref={addBtnRef}
                                type="submit" 
                                className="flex-shrink-0 bg-slate-800 hover:bg-blue-600 text-white rounded-lg px-3 py-2 flex justify-center items-center h-9 transition-colors shadow-sm"
                                title="Add Row (Enter)"
                            >
                                <Download className="w-4 h-4" />
                            </button>
                        </form>
                    </div>

                    {/* Today's Expenses Table */}
                    <div className="flex-1 overflow-y-auto bg-slate-50/30">
                        <table className="w-full text-left text-xs whitespace-nowrap">
                            <thead className="bg-white border-b border-slate-100 sticky top-0 shadow-sm z-10">
                                <tr>
                                    <th className="py-3 px-4 font-bold text-slate-500 tracking-wide uppercase">Category</th>
                                    <th className="py-3 px-4 font-bold text-slate-500 tracking-wide uppercase">Desc</th>
                                    <th className="py-3 px-4 font-bold text-slate-500 tracking-wide uppercase text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading && data.today_expenses.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="py-8 text-center"><RefreshCw className="w-5 h-5 text-slate-300 animate-spin mx-auto" /></td>
                                    </tr>
                                ) : (!data?.today_expenses || data.today_expenses.length === 0) ? (
                                    <tr>
                                        <td colSpan="3" className="py-12 text-center">
                                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 mb-3">
                                                <ReceiptText className="w-5 h-5 text-slate-400" />
                                            </div>
                                            <p className="text-slate-500 font-medium text-sm">No expenses recorded yet</p>
                                            <p className="text-slate-400 text-xs mt-1">Use the rapid-entry row above</p>
                                        </td>
                                    </tr>
                                ) : (
                                    (data?.today_expenses || []).map((exp, idx) => (
                                        <tr key={idx} className="hover:bg-white transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="font-semibold text-slate-700 truncate max-w-[120px]" title={exp.debit_sector?.name}>
                                                    {exp.debit_sector?.name || 'Unknown'}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="text-slate-500 truncate max-w-[140px]" title={exp.description}>
                                                    {exp.description}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <span className="font-mono font-bold text-rose-600">
                                                    {Number(exp.amount).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DailyLedger;
