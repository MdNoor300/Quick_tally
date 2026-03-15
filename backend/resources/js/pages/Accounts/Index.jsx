import React, { useState, useEffect } from 'react';
import { PlusCircle, Search, Edit2, Trash2, Landmark, CheckCircle2, XCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import api from '../../api/axios';
import Pagination from '../../components/Pagination';

// ─── Shared Modal (Create & Edit) ─────────────────────────────────────────────
const AccountModal = ({ isOpen, onClose, onSubmit, initialData, title, submitLabel }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [openingBalance, setOpeningBalance] = useState('');
    const [isActive, setIsActive] = useState(true);

    useEffect(() => {
        if (initialData) {
            setName(initialData.name || '');
            setDescription(initialData.description || '');
            setOpeningBalance(initialData.opening_balance ?? '');
            setIsActive(!!initialData.status);
        } else {
            setName(''); setDescription(''); setOpeningBalance(''); setIsActive(true);
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ name, description, opening_balance: openingBalance !== '' ? openingBalance : 0, active: isActive });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] border border-slate-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                        <Landmark className="w-5 h-5 text-blue-500" />
                        {title}
                    </h3>
                    <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">✕</button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto">
                    <form id="accountModalForm" onSubmit={handleSubmit} className="space-y-5">
                        {/* Account Name */}
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                                Account Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text" required value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. bKash, Bank Asia, Cash"
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors"
                            />
                        </div>

                        {/* Opening Balance */}
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                                Opening Balance <span className="text-slate-300 font-normal normal-case">(optional)</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm select-none">৳</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={openingBalance}
                                    onChange={(e) => setOpeningBalance(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 pl-8 pr-4 py-2.5 outline-none transition-colors font-mono"
                                />
                            </div>
                            <p className="text-[11px] text-slate-400">Enter the starting balance for this account. Defaults to 0 if left blank.</p>
                        </div>

                        {/* Description */}
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Description</label>
                            <textarea
                                rows="2" value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Brief description of this account..."
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors resize-none"
                            />
                        </div>

                        {/* Status Toggle */}
                        <div
                            className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl cursor-pointer hover:border-slate-200 transition-colors"
                            onClick={() => setIsActive(!isActive)}
                        >
                            <div>
                                <p className="text-sm font-bold text-slate-800">Active Status</p>
                                <p className="text-xs text-slate-500 mt-0.5">Toggle whether this account is actively used</p>
                            </div>
                            <button type="button" className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ${isActive ? 'bg-blue-600' : 'bg-slate-300'}`}>
                                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg shadow-sm transition-colors">Cancel</button>
                    <button type="submit" form="accountModalForm" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors">{submitLabel}</button>
                </div>
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const AccountsIndex = () => {
    const [accounts, setAccounts] = useState([]);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [loading, setLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchAccounts = async (query = '', p = page, limit = perPage) => {
        setLoading(true);
        try {
            const res = await api.get('/api/admin/accounts', {
                params: {
                    search: query,
                    page: p,
                    per_page: limit
                }
            });
            const d = res.data?.data;
            const items = d?.docs || d?.collection || d?.data || d || [];
            setAccounts(Array.isArray(items) ? items : []);
            
            if (d?.current_page !== undefined || d?.page !== undefined) {
                setMeta({
                    current_page: d.current_page ?? d.currentPage ?? d.page ?? 1,
                    last_page:    d.last_page    ?? d.lastPage    ?? d.totalPages ?? 1,
                    total:        d.total        ?? d.totalDocs   ?? items.length,
                    from:         d.from,
                    to:           d.to,
                });
            }
        } catch (error) {
            console.error('Failed to fetch accounts', error);
            setAccounts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAccounts(searchTerm, page, perPage);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, page, perPage]);

    const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

    // ── Create ───────────────────────────────────────────────────────────────
    const handleCreate = async (data) => {
        try {
            await api.post('/api/admin/accounts', {
                name: data.name,
                description: data.description,
                opening_balance: data.opening_balance,
                status: data.active ? 1 : 0,
            });
            setIsCreateOpen(false);
            fetchAccounts(searchTerm);
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Account created!', showConfirmButton: false, timer: 1800, timerProgressBar: true });
        } catch (error) {
            console.error('Failed to create account', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to create account.' });
        }
    };

    // ── Edit ─────────────────────────────────────────────────────────────────
    const handleOpenEdit = (account) => {
        setEditingAccount(account);
        setIsEditOpen(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.patch(`/api/admin/accounts/${editingAccount.id}`, {
                name: data.name,
                description: data.description,
                opening_balance: data.opening_balance,
                status: data.active ? 1 : 0,
            });
            setIsEditOpen(false);
            setEditingAccount(null);
            fetchAccounts(searchTerm);
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Account updated!', showConfirmButton: false, timer: 1800, timerProgressBar: true });
        } catch (error) {
            console.error('Failed to update account', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to update account.' });
        }
    };

    // ── Delete ───────────────────────────────────────────────────────────────
    const handleDelete = async (account) => {
        const result = await Swal.fire({
            title: 'Delete Account?',
            text: `"${account.name}" will be permanently deleted.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e11d48',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Yes, delete it!',
        });
        if (!result.isConfirmed) return;
        try {
            await api.delete('/api/admin/accounts/delete', { data: { id: account.id } });
            fetchAccounts(searchTerm);
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Account deleted!', showConfirmButton: false, timer: 1800, timerProgressBar: true });
        } catch (error) {
            console.error('Failed to delete account', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete account.' });
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Accounts Management</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage your bank accounts, mobile wallets, and cash reserves.</p>
                </div>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm flex items-center gap-2 transition-colors"
                >
                    <PlusCircle className="w-4 h-4" />
                    Create New Account
                </button>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden">
                {/* Toolbar */}
                <div className="p-4 border-b border-slate-100 flex items-center bg-slate-50/50">
                    <div className="relative w-full max-w-sm">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search accounts..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setPage(1);
                            }}
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        />
                    </div>
                </div>

                {/* Data Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-slate-600">Account Name</th>
                                <th className="px-6 py-4 font-semibold text-slate-600">Description</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 text-right">Balance</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 text-center">Status</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="5" className="px-6 py-10 text-center text-slate-400">Loading accounts...</td></tr>
                            ) : accounts.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-10 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <Landmark className="w-8 h-8 text-slate-200" />
                                            <p className="text-slate-400">No accounts found. Create your first account.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                accounts.map(account => (
                                    <tr key={account.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                                                    <Landmark className="w-4 h-4" />
                                                </div>
                                                <span className="font-medium text-slate-800">{account.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500 max-w-[160px] truncate">
                                            {account.description || '—'}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="font-mono font-semibold text-slate-700">৳ {fmt(account.opening_balance)}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {account.status ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">
                                                    <CheckCircle2 className="w-3 h-3" /> Active
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-500">
                                                    <XCircle className="w-3 h-3" /> Inactive
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleOpenEdit(account)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors border border-blue-100"
                                                >
                                                    <Edit2 className="w-3.5 h-3.5" /> Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(account)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors border border-rose-100"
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

                {/* Footer */}
                <Pagination
                    meta={meta}
                    perPage={perPage}
                    onPageChange={setPage}
                    onPerPageChange={setPerPage}
                    currentColor="blue"
                />
            </div>

            {/* Modals */}
            <AccountModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSubmit={handleCreate} initialData={null} title="Add New Account" submitLabel="Create Account" />
            <AccountModal isOpen={isEditOpen} onClose={() => { setIsEditOpen(false); setEditingAccount(null); }} onSubmit={handleUpdate} initialData={editingAccount} title="Edit Account" submitLabel="Save Changes" />
        </div>
    );
};

export default AccountsIndex;
