import React, { useState, useEffect } from 'react';
import { PlusCircle, Search, Edit2, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import api from '../../api/axios';
import Pagination from '../../components/Pagination';

// ─── Edit Modal ───────────────────────────────────────────────────────────────
const EditCategoryModal = ({ isOpen, onClose, onSubmit, category }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isActive, setIsActive] = useState(true);

    useEffect(() => {
        if (category) {
            setName(category.name || '');
            setDescription(category.description || '');
            setIsActive(!!category.status);
        }
    }, [category]);

    if (!isOpen || !category) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ name, description, active: isActive });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] border border-slate-200">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 tracking-tight">Edit Category</h3>
                    <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">✕</button>
                </div>
                <div className="p-6 overflow-y-auto">
                    <form id="editCategoryForm" onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Category Name <span className="text-rose-500">*</span></label>
                            <input
                                type="text" required value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Description</label>
                            <textarea
                                rows="3" value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors resize-none"
                            />
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl cursor-pointer" onClick={() => setIsActive(!isActive)}>
                            <div>
                                <p className="text-sm font-bold text-slate-800">Active Status</p>
                                <p className="text-xs text-slate-500 mt-0.5">Toggle whether this category is active</p>
                            </div>
                            <button type="button" className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ${isActive ? 'bg-blue-600' : 'bg-slate-300'}`}>
                                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                    </form>
                </div>
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg shadow-sm transition-colors">Cancel</button>
                    <button type="submit" form="editCategoryForm" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors">Save Changes</button>
                </div>
            </div>
        </div>
    );
};

// ─── Create Modal ─────────────────────────────────────────────────────────────
const CreateCategoryModal = ({ isOpen, onClose, onSubmit }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isActive, setIsActive] = useState(true);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ name, description, active: isActive });
        setName(''); setDescription(''); setIsActive(true);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] border border-slate-200">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 tracking-tight">Add New Category</h3>
                    <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">✕</button>
                </div>
                <div className="p-6 overflow-y-auto">
                    <form id="createCategoryForm" onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Category Name <span className="text-rose-500">*</span></label>
                            <input
                                type="text" required value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Office Supplies"
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Description</label>
                            <textarea
                                rows="3" value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Brief description of this category..."
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors resize-none"
                            />
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl cursor-pointer" onClick={() => setIsActive(!isActive)}>
                            <div>
                                <p className="text-sm font-bold text-slate-800">Active Status</p>
                                <p className="text-xs text-slate-500 mt-0.5">Toggle whether this category is actively used</p>
                            </div>
                            <button type="button" className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ${isActive ? 'bg-blue-600' : 'bg-slate-300'}`}>
                                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                    </form>
                </div>
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg shadow-sm transition-colors">Cancel</button>
                    <button type="submit" form="createCategoryForm" className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors">Submit Category</button>
                </div>
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const CategoriesIndex = () => {
    const [sectors, setSectors] = useState([]);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchSectors = async (query = '', p = page, limit = perPage) => {
        setLoading(true);
        try {
            const res = await api.get('/api/admin/sectors', {
                params: {
                    search: query,
                    page: p,
                    per_page: limit
                }
            });
            const d = res.data?.data;
            const items = d?.docs || d?.collection || d?.data || d || [];
            setSectors(Array.isArray(items) ? items : []);
            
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
            console.error('Failed to fetch sectors', error);
            setSectors([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchSectors(searchTerm, page, perPage);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, page, perPage]);

    // ── Create ───────────────────────────────────────────────────────────────
    const handleCreateCategory = async (data) => {
        try {
            await api.post('/api/admin/sectors', {
                name: data.name,
                description: data.description,
                status: data.active ? 1 : 0,
            });
            setIsCreateModalOpen(false);
            fetchSectors(searchTerm);
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Category created!', showConfirmButton: false, timer: 1800, timerProgressBar: true });
        } catch (error) {
            console.error('Failed to create category', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to create category.' });
        }
    };

    // ── Edit (open modal) ────────────────────────────────────────────────────
    const handleOpenEdit = (sector) => {
        setEditingCategory(sector);
        setIsEditModalOpen(true);
    };

    // ── Update (save) ────────────────────────────────────────────────────────
    const handleUpdateCategory = async (data) => {
        try {
            await api.patch(`/api/admin/sectors/${editingCategory.id}`, {
                name: data.name,
                description: data.description,
                status: data.active ? 1 : 0,
            });
            setIsEditModalOpen(false);
            setEditingCategory(null);
            fetchSectors(searchTerm);
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Category updated!', showConfirmButton: false, timer: 1800, timerProgressBar: true });
        } catch (error) {
            console.error('Failed to update category', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to update category.' });
        }
    };

    // ── Delete ───────────────────────────────────────────────────────────────
    const handleDeleteCategory = async (sector) => {
        const result = await Swal.fire({
            title: 'Delete Category?',
            text: `"${sector.name}" will be permanently deleted.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e11d48',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Yes, delete it!',
        });

        if (!result.isConfirmed) return;

        try {
            await api.delete('/api/admin/sectors/delete', { data: { id: sector.id } });
            fetchSectors(searchTerm);
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Category deleted!', showConfirmButton: false, timer: 1800, timerProgressBar: true });
        } catch (error) {
            console.error('Failed to delete category', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete category.' });
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Category Management</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage all your income and expense categories.</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm flex items-center gap-2 transition-colors"
                >
                    <PlusCircle className="w-4 h-4" />
                    Create New Category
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
                            placeholder="Search categories..."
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
                                <th className="px-6 py-4 font-semibold text-slate-600">Category Name</th>
                                <th className="px-6 py-4 font-semibold text-slate-600">Description</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 text-center">Status</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">Loading categories...</td></tr>
                            ) : sectors.length === 0 ? (
                                <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">No categories found. Create your first one.</td></tr>
                            ) : (
                                sectors.map(sector => (
                                    <tr key={sector.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs shrink-0">
                                                    {sector.name?.charAt(0)?.toUpperCase() || '?'}
                                                </div>
                                                <span className="font-medium text-slate-800">{sector.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500 max-w-[200px] truncate">
                                            {sector.description || '—'}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {sector.status ? (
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
                                                {/* Edit */}
                                                <button
                                                    onClick={() => handleOpenEdit(sector)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors border border-blue-100"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-3.5 h-3.5" /> Edit
                                                </button>
                                                {/* Delete */}
                                                <button
                                                    onClick={() => handleDeleteCategory(sector)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors border border-rose-100"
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

                {/* Footer */}
                <Pagination
                    meta={meta}
                    perPage={perPage}
                    onPageChange={setPage}
                    onPerPageChange={setPerPage}
                    currentColor="blue"
                />
            </div>

            <CreateCategoryModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateCategory}
            />
            <EditCategoryModal
                isOpen={isEditModalOpen}
                onClose={() => { setIsEditModalOpen(false); setEditingCategory(null); }}
                onSubmit={handleUpdateCategory}
                category={editingCategory}
            />
        </div>
    );
};

export default CategoriesIndex;
