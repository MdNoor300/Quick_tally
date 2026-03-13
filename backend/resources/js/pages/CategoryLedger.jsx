import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const CategoryLedger = () => {
    const [sectors, setSectors] = useState([]);
    const [selectedSectorId, setSelectedSectorId] = useState('');
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({ total_sum: 0 });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchSectors = async () => {
            try {
                const res = await api.get('/api/admin/sectors');
                const responseData = res.data?.data;
                const items = responseData?.docs || responseData?.collection || responseData?.data || responseData || [];
                const finalItems = Array.isArray(items) ? items : [];
                setSectors(finalItems);
                if (finalItems.length > 0) {
                    setSelectedSectorId(finalItems[0].id);
                }
            } catch (error) {
                console.error("Failed to fetch sectors", error);
            }
        };
        fetchSectors();
    }, []);

    useEffect(() => {
        if (!selectedSectorId) return;

        const fetchLedger = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/api/admin/category-ledger?sector_id=${selectedSectorId}`);
                setTransactions(res.data.data.transactions.collection || []);
                setSummary({ total_sum: res.data.data.total_sum });
            } catch (error) {
                console.error("Failed to fetch ledger data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchLedger();
    }, [selectedSectorId]);

    const formatAmount = (tx, sectorId) => {
        // If it was a debit TO this sector, this sector received money.
        // If it was a credit FROM this sector, this sector lost money.
        const isDebit = String(tx.debit_sector_id) === String(sectorId);
        const amt = Number(tx.amount);
        
        return isDebit ? amt : -amt;
    };

    return (
        <div className="flex flex-col h-full bg-white animate-fade-in pb-16">
            <div className="px-4 py-3 bg-indigo-50 border-b flex flex-col sm:flex-row justify-between sm:items-center sticky top-0 z-10 gap-2">
                <h2 className="text-lg font-bold text-indigo-900">Category Ledger</h2>
                <select 
                    value={selectedSectorId} 
                    onChange={(e) => setSelectedSectorId(e.target.value)}
                    className="border-indigo-300 rounded-md text-sm py-1.5 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                >
                    <option value="" disabled>Select a Category...</option>
                    {sectors.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.type})</option>
                    ))}
                </select>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden min-w-full">
                    <table className="min-w-full border-collapse text-sm">
                        <thead className="bg-gray-100 border-b">
                            <tr>
                                <th className="py-3 px-4 text-left font-semibold text-gray-700 w-1/4">Date</th>
                                <th className="py-3 px-4 text-left font-semibold text-gray-700 w-1/2">Description</th>
                                <th className="py-3 px-4 text-right font-semibold text-gray-700 w-1/4">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="3" className="py-8 text-center text-gray-400">Loading ledger data...</td>
                                </tr>
                            ) : (
                                <>
                                    {transactions.map(tx => {
                                        const netAmt = formatAmount(tx, selectedSectorId);
                                        const isPositive = netAmt >= 0;
                                        return (
                                            <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="py-3 px-4 text-gray-600 whitespace-nowrap">{tx.date}</td>
                                                <td className="py-3 px-4 text-gray-800">{tx.description || '-'}</td>
                                                <td className={`py-3 px-4 text-right font-mono font-medium ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                    {isPositive ? '+' : ''}{Number(netAmt).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                    {transactions.length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="py-8 text-center text-gray-500 italic">No tracking data found for this category.</td>
                                        </tr>
                                    )}
                                </>
                            )}
                        </tbody>
                        <tfoot className="bg-indigo-50 border-t-2 border-indigo-100">
                            <tr>
                                <td colSpan="2" className="py-4 px-4 font-bold text-gray-800 text-right uppercase tracking-wider text-xs">
                                    Total Transaction Volume
                                </td>
                                <td className="py-4 px-4 font-bold text-indigo-900 text-right font-mono text-base">
                                    {Number(summary.total_sum || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default CategoryLedger;
