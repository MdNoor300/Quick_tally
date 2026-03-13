import React, { useState, useEffect } from 'react';
import { PlusCircle, Search, Edit2, Trash2, Landmark } from 'lucide-react';
import api from '../../api/axios';

// ─── Inline Account Modal ──────────────────────────────────────────────────────
const AccountFormModal = ({ isOpen, onClose, onSubmit }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isActive, setIsActive] = useState(true);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ name, description, active: isActive });
        setName('');
        setDescription('');
        setIsActive(true);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] border border-slate-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                        <Landmark className="w-5 h-5 text-blue-500" />
                        Add New Account
                    </h3>
                    <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto">
                    <form id="accountForm" onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                                Account Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. bKash, Bank Asia, Cash"
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Description</label>
                            <textarea
                                rows="3"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Brief description of this account..."
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors resize-none"
                            />
                        </div>

                        <div
                            className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl cursor-pointer"
                            onClick={() => setIsActive(!isActive)}
                        >
                            <div>
                                <p className="text-sm font-bold text-slate-800">Active Status</p>
                                <p className="text-xs text-slate-500 mt-0.5">Toggle whether this account is actively used</p>
                            </div>
                            <button
                                type="button"
                                className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ${isActive ? 'bg-blue-600' : 'bg-slate-300'}`}
                            >
                                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg shadow-sm transition-colors">
                        Cancel
                    </button>
                    <button type="submit" form="accountForm" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors">
                        Create Account
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const AccountsIndex = () => {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchAccounts = async (query = '') => {
        try {
            const res = await api.get(`/api/admin/accounts?search=${query}`);
            const responseData = res.data?.data;
            const items = responseData?.docs || responseData?.collection || responseData?.data || responseData || [];
            setAccounts(Array.isArray(items) ? items : []);
        } catch (error) {
            console.error('Failed to fetch accounts', error);
            setAccounts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAccounts(searchTerm);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const handleCreateAccount = async (data) => {
        try {
            await api.post('/api/admin/accounts', {
                name: data.name,
                description: data.description,
                status: data.active ? 1 : 0,
            });
            setIsModalOpen(false);
            fetchAccounts(searchTerm);
        } catch (error) {
            console.error('Failed to create account', error);
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Account Management</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage your payment accounts (bKash, Bank, Cash, etc.).</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm flex items-center gap-2 transition-colors"
                >
                    <PlusCircle className="w-4 h-4" />
                    Create New Account
                </button>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden">
                {/* Toolbar */}
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="relative w-full max-w-sm">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search accounts..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        />
                    </div>
                </div>

                {/* Data Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-slate-600 w-1/2">Account Name</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 w-1/4">Description</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 w-1/8">Status</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 text-right w-1/8">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-slate-400">Loading accounts...</td>
                                </tr>
                            ) : accounts.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-slate-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <Landmark className="w-8 h-8 text-slate-200" />
                                            <p>No accounts found. Create your first account.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                accounts.map(account => (
                                    <tr key={account.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs bg-blue-50 text-blue-600">
                                                    <Landmark className="w-4 h-4" />
                                                </div>
                                                <span className="font-medium text-slate-800">{account.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-slate-500">{account.description || '—'}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${account.status ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                                                {account.status ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right flex items-center gap-3 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                <div className="bg-slate-50 border-t border-slate-100 p-4 flex items-center justify-between text-sm text-slate-500">
                    <div>Showing {accounts.length} results</div>
                    <div className="flex gap-1">
                        <button className="px-3 py-1 bg-white border border-slate-200 rounded text-slate-400 hover:bg-slate-50" disabled>Previous</button>
                        <button className="px-3 py-1 bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50">Next</button>
                    </div>
                </div>
            </div>

            <AccountFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreateAccount}
            />
        </div>
    );
};

export default AccountsIndex;
