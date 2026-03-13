import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const WalletTracker = () => {
    const [columns, setColumns] = useState([]);
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWalletData = async () => {
            try {
                const res = await api.get('/api/admin/wallet-tracker');
                setColumns(res.data.data.columns); // Assuming the structure remains the same, just applying the prefix
                setRows(res.data.data.rows);       // and not introducing a new `data` state.
            } catch (error) {
                console.error("Failed to fetch wallet tracker data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchWalletData();
    }, []);

    // Helper for distinct header colors
    const getHeaderColor = (index) => {
        const colors = [
            'bg-teal-600 text-white', 
            'bg-blue-600 text-white', 
            'bg-rose-600 text-white', 
            'bg-amber-500 text-white',
            'bg-indigo-600 text-white',
            'bg-emerald-600 text-white',
        ];
        return colors[index % colors.length];
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-400">Loading tracker...</div>;
    }

    return (
        <div className="flex flex-col h-full bg-white animate-fade-in relative pb-16">
            <div className="px-4 py-3 bg-gray-50 border-b flex justify-between items-center sticky top-0 z-10 w-full max-w-full">
                <h2 className="text-lg font-bold text-gray-800 w-full">Wallet Tracker Pivot</h2>
            </div>
            
            {/* Horizontal scroll container optimized for dense table */}
            <div className="flex-1 overflow-auto bg-gray-50 p-2 md:p-4">
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm inline-block min-w-full">
                    <table className="min-w-full border-collapse text-xs whitespace-nowrap">
                        <thead className="sticky top-0 z-10 shadow-sm">
                            <tr>
                                <th className="bg-gray-800 text-white py-2 px-3 border border-gray-700 font-semibold text-left sticky left-0 z-20 shadow-[1px_0_0_gray]">
                                    Date
                                </th>
                                {columns.map((col, idx) => (
                                    <th key={col.id} className={`${getHeaderColor(idx)} py-2 px-3 border border-gray-200 font-semibold text-right`}>
                                        {col.name}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {rows.map((row, idx) => (
                                <tr key={idx} className="hover:bg-indigo-50 transition-colors">
                                    <td className="bg-gray-100 py-2 px-3 border border-gray-200 font-medium text-gray-700 sticky left-0 z-10 shadow-[1px_0_0_lightgray]">
                                        {row.date}
                                    </td>
                                    {columns.map(col => {
                                        const val = row['sector_' + col.id] || 0;
                                        const isPositive = val > 0;
                                        const isNegative = val < 0;
                                        return (
                                            <td key={col.id} className={`py-2 px-3 border border-gray-200 text-right font-mono ${isPositive ? 'text-emerald-600 font-medium' : isNegative ? 'text-rose-600 font-medium' : 'text-gray-400'}`}>
                                                {Number(val).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                            {rows.length === 0 && (
                                <tr>
                                    <td colSpan={columns.length + 1} className="py-8 text-center text-gray-500 italic">
                                        No tracking data available
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default WalletTracker;
