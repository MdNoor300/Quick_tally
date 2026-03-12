import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';

const DailyWorksheet = () => {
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

    // Refs for keyboard nav
    const descRef = useRef(null);
    const amountRef = useRef(null);
    const addBtnRef = useRef(null);

    const fetchData = async () => {
        try {
            const res = await api.get(`/admin/daily-worksheet?date=${date}`);
            setData(res.data.data);
            if (!categoryId && res.data.data.expense_sectors.length > 0) {
                setCategoryId(res.data.data.expense_sectors[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch worksheet data', error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [date]);

    const handleAddExpense = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/transactions', {
                date: date,
                debit_sector_id: categoryId,
                amount: amount,
                description: description || 'Daily Expense'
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
            alert('Balance Saved!');
        } catch (error) {
            console.error('Failed to save balance', error);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white animate-fade-in relative pb-16">
            <div className="px-4 py-3 bg-gray-50 border-b flex justify-between items-center sticky top-0 z-10">
                <h2 className="text-lg font-bold text-gray-800">Daily Cashbook</h2>
                <input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)}
                    className="border-gray-300 rounded-md shadow-sm text-sm p-1.5 focus:ring-indigo-500 focus:border-indigo-500"
                />
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:grid md:grid-cols-2 md:gap-6 space-y-6 md:space-y-0 text-sm">
                
                {/* LEFT COLUMN: INCOME / WALLETS */}
                <div className="bg-white border rounded-xl overflow-hidden shadow-sm h-fit">
                    <div className="bg-emerald-50 px-4 py-2 border-b">
                        <h3 className="font-semibold text-emerald-800 tracking-tight">Income & Wallets</h3>
                    </div>
                    <div className="divide-y">
                        {(data?.asset_sectors || []).map(sector => (
                            <div key={sector.id} className="p-3 flex items-center justify-between hover:bg-gray-50">
                                <span className="font-medium text-gray-700 w-1/3 truncate" title={sector.name}>{sector.name}</span>
                                <div className="flex items-center space-x-2 w-2/3">
                                    <input 
                                        type="number" 
                                        placeholder="Amount" 
                                        value={balances[sector.id] || ''}
                                        onChange={(e) => handleBalanceChange(sector.id, e.target.value)}
                                        className="w-full text-right border-gray-300 rounded text-sm py-1 px-2 focus:ring-emerald-500 focus:border-emerald-500"
                                    />
                                    <button 
                                        onClick={() => saveBalance(sector.id)}
                                        className="bg-emerald-100 hover:bg-emerald-200 text-emerald-700 px-2 py-1 rounded font-medium text-xs transition-colors"
                                    >
                                        Save
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* RIGHT COLUMN: EXPENSES & RAPID ENTRY */}
                <div className="bg-white border rounded-xl overflow-hidden shadow-sm flex flex-col h-[500px]">
                    <div className="bg-rose-50 px-4 py-2 border-b">
                        <h3 className="font-semibold text-rose-800 tracking-tight">Rapid Expense Entry</h3>
                    </div>
                    <div className="p-3 bg-gray-50 border-b">
                        <form onSubmit={handleAddExpense} className="flex space-x-2">
                            <select 
                                value={categoryId} 
                                onChange={(e) => setCategoryId(e.target.value)}
                                className="w-1/3 border-gray-300 rounded text-xs py-1.5 focus:ring-rose-500 focus:border-rose-500"
                            >
                                {(data?.expense_sectors || []).map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                            <input 
                                ref={descRef}
                                type="text" 
                                placeholder="Desc" 
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e, amountRef)}
                                className="w-1/3 border-gray-300 rounded text-xs py-1.5 px-2 focus:ring-rose-500 focus:border-rose-500"
                            />
                            <input 
                                ref={amountRef}
                                type="number" 
                                placeholder="Amt" 
                                required
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e, addBtnRef)}
                                className="w-1/4 text-right border-gray-300 rounded text-xs py-1.5 px-2 focus:ring-rose-500 focus:border-rose-500"
                            />
                            <button 
                                ref={addBtnRef}
                                type="submit" 
                                className="bg-rose-600 hover:bg-rose-700 text-white rounded px-3 py-1.5 text-xs font-bold shadow-sm transition-colors"
                            >
                                Add
                            </button>
                        </form>
                    </div>
                    
                    {/* EXPENSES TABLE */}
                    <div className="flex-1 overflow-y-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead className="bg-gray-100 sticky top-0 text-gray-600">
                                <tr>
                                    <th className="py-2 px-3 font-semibold border-b">Category</th>
                                    <th className="py-2 px-3 font-semibold border-b">Description</th>
                                    <th className="py-2 px-3 font-semibold border-b text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {(data?.today_expenses || []).map((exp, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50">
                                        <td className="py-2 px-3 text-gray-800 truncate max-w-[100px]">{exp.debit_sector?.name || 'Unknown'}</td>
                                        <td className="py-2 px-3 text-gray-500 truncate max-w-[120px]">{exp.description}</td>
                                        <td className="py-2 px-3 text-rose-600 font-medium text-right font-mono">
                                            {Number(exp.amount).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </td>
                                    </tr>
                                ))}
                                {(!data?.today_expenses || data.today_expenses.length === 0) && (
                                    <tr>
                                        <td colSpan="3" className="py-6 text-center text-gray-400 italic">No expenses recorded today</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>

            {/* STICKY FOOTER SUMMARY */}
            <div className="fixed bottom-16 left-0 right-0 max-w-md mx-auto bg-gray-900 text-white py-3 px-4 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.1)] flex justify-between items-center text-sm font-medium z-40 border-t-4 border-indigo-500">
                <div className="flex flex-col">
                    <span className="text-gray-400 text-xs uppercase tracking-wider">In</span>
                    <span className="text-emerald-400 font-mono">{Number(data?.summary?.total_income || 0).toLocaleString(undefined, {minimumFractionDigits:2})}</span>
                </div>
                <div className="flex flex-col text-center">
                    <span className="text-gray-400 text-xs uppercase tracking-wider">Out</span>
                    <span className="text-rose-400 font-mono">{Number(data?.summary?.total_expense || 0).toLocaleString(undefined, {minimumFractionDigits:2})}</span>
                </div>
                <div className="flex flex-col text-right">
                    <span className="text-gray-400 text-xs uppercase tracking-wider">Net</span>
                    <span className={`font-mono font-bold ${(data?.summary?.net_balance || 0) >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {Number(data?.summary?.net_balance || 0).toLocaleString(undefined, {minimumFractionDigits:2})}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default DailyWorksheet;
