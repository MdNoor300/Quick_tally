import React, { useState, useEffect } from 'react';
import { PlusCircle, Search, Edit2, History, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import CategoryFormModal from '../../components/CategoryFormModal';

const CategoriesIndex = () => {
    const [sectors, setSectors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchSectors = async (query = '') => {
        try {
            const res = await api.get(`/api/admin/sectors?search=${query}`);
            // Safely dig into the response to find the array
            const responseData = res.data?.data;
            const items = responseData?.docs || responseData?.collection || responseData?.data || responseData || [];

            // Guarantee we are setting an array, never undefined
            setSectors(Array.isArray(items) ? items : []);
        } catch (error) {
            console.error("Failed to fetch sectors", error);
            setSectors([]); // Fallback to empty array on error
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchSectors(searchTerm);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const handleCreateCategory = async (data) => {
        try {
            const payload = {
                name: data.name,
                description: data.description,
                status: data.active ? 1 : 0
            };
            await api.post('/api/admin/sectors', payload);
            setIsModalOpen(false);
            fetchSectors();
        } catch (error) {
            console.error('Failed to create category', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Category Management</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage all your asset and expense sectors here.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm flex items-center gap-2 transition-colors"
                >
                    <PlusCircle className="w-4 h-4" />
                    Create New Category
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden">
                {/* Toolbar */}
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="relative w-full max-w-sm">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search categories..."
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
                                <th className="px-6 py-4 font-semibold text-slate-600 w-1/2">Category Name</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 w-1/4">Description</th>
                                <th className="px-6 py-4 font-semibold text-slate-600 text-right w-1/4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="3" className="px-6 py-8 text-center text-slate-400">Loading categories...</td>
                                </tr>
                            ) : (!sectors || sectors.length === 0) ? (
                                <tr>
                                    <td colSpan="3" className="px-6 py-8 text-center text-slate-400">No categories found.</td>
                                </tr>
                            ) : (
                                (sectors || []).map(sector => (
                                    <tr key={sector.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs bg-slate-50 text-slate-600">
                                                    Cat
                                                </div>
                                                <span className="font-medium text-slate-800">{sector.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-slate-600">
                                                {sector.description || '-'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right flex items-center gap-3 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors tooltip relative" title="Edit">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors tooltip relative" title="View History">
                                                <History className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors tooltip relative" title="Delete">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer (Placeholder) */}
                <div className="bg-slate-50 border-t border-slate-100 p-4 flex items-center justify-between text-sm text-slate-500">
                    <div>Showing {sectors.length} results</div>
                    <div className="flex gap-1">
                        <button className="px-3 py-1 bg-white border border-slate-200 rounded text-slate-400 hover:bg-slate-50" disabled>Previous</button>
                        <button className="px-3 py-1 bg-white border border-slate-200 rounded text-slate-600 hover:bg-slate-50">Next</button>
                    </div>
                </div>
            </div>

            <CategoryFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreateCategory}
            />
        </div>
    );
};

export default CategoriesIndex;
