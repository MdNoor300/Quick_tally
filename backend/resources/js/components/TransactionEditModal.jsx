import React, { useState, useEffect } from 'react';
import { Edit2 } from 'lucide-react';
import Swal from 'sweetalert2';

/**
 * TransactionEditModal
 *
 * Props:
 *   isOpen            – boolean
 *   onClose           – () => void
 *   onSubmit          – (updatedData) => void   (called only after Swal confirm)
 *   transaction       – the row object from today_incomes / today_expenses
 *   accounts          – array of account objects { id, name }
 *   sectors           – array of sector objects  { id, name }
 */
const TransactionEditModal = ({ isOpen, onClose, onSubmit, transaction, accounts = [], sectors = [] }) => {
    const [accountId,    setAccountId]    = useState('');
    const [categoryId,   setCategoryId]   = useState('');
    const [description,  setDescription]  = useState('');
    const [amount,       setAmount]       = useState('');
    const [type,         setType]         = useState('Expense');

    // Pre-fill whenever the transaction prop changes
    useEffect(() => {
        if (transaction) {
            setAccountId(String(transaction.account_id   || transaction.account?.id  || ''));
            setCategoryId(String(transaction.debit_sector?.id || transaction.credit_sector?.id  || ''));
            setDescription(transaction.description || '');
            setAmount(transaction.amount || '');
            setType(transaction.type || 'Expense');
        }
    }, [transaction]);

    if (!isOpen || !transaction) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        const result = await Swal.fire({
            title: 'Update Transaction?',
            text: 'This will adjust your account balances.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#f59e0b',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Yes, update it!',
        });

        if (!result.isConfirmed) return;

        onSubmit({
            id:              transaction.id,
            account_id:      accountId      || null,
            debit_sector_id: categoryId     || null,
            description,
            amount,
            type,
        });
    };

    const isIncome = type === 'Income';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">

                {/* Header */}
                <div className={`flex items-center justify-between px-6 py-4 border-b ${isIncome ? 'border-emerald-100 bg-emerald-50/60' : 'border-rose-100 bg-rose-50/60'}`}>
                    <h3 className={`text-base font-bold tracking-tight flex items-center gap-2 ${isIncome ? 'text-emerald-800' : 'text-rose-800'}`}>
                        <Edit2 className="w-4 h-4" />
                        Edit {isIncome ? 'Income' : 'Expense'} Transaction
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white/70 rounded-full transition-colors text-sm"
                    >
                        ✕
                    </button>
                </div>

                {/* Body */}
                <form id="transactionEditForm" onSubmit={handleSubmit} className="p-6 space-y-4">

                    {/* Type indicator (read-only pill) */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Type:</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${isIncome ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                            {type}
                        </span>
                    </div>

                    {/* Account */}
                    <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Account</label>
                        <select
                            value={accountId}
                            onChange={(e) => setAccountId(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-3 py-2.5 outline-none transition-colors"
                        >
                            <option value="">— Select account —</option>
                            {accounts.map(a => (
                                <option key={a.id} value={String(a.id)}>{a.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Category */}
                    <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Category</label>
                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-3 py-2.5 outline-none transition-colors"
                        >
                            <option value="">— Select category —</option>
                            {sectors.map(s => (
                                <option key={s.id} value={String(s.id)}>{s.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Description / Note</label>
                        <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Optional note..."
                            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-3 py-2.5 outline-none transition-colors"
                        />
                    </div>

                    {/* Amount */}
                    <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                            Amount <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm select-none">৳</span>
                            <input
                                type="number"
                                required
                                min="0.01"
                                step="any"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 pl-7 pr-4 py-2.5 outline-none transition-colors font-mono font-bold"
                            />
                        </div>
                    </div>
                </form>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg shadow-sm transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="transactionEditForm"
                        className="px-5 py-2.5 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-lg shadow-sm transition-colors"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TransactionEditModal;
