import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const Reports = () => {
    const [sectors, setSectors] = useState([]);
    const [filters, setFilters] = useState({ sector_id: '', filter_date: 'month' });
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/sectors?limit=100').then(res => {
            if (res.data.status) setSectors(res.data.data.docs);
        });
    }, []);

    const fetchReport = async () => {
        if (!filters.sector_id) return;
        setLoading(true);
        try {
            const res = await api.get('/transactions/report', { params: filters });
            if (res.data.status) {
                setReport(res.data.data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, [filters]);

    return (
        <div className="animate-fade-in pb-10">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">P&L Report</h2>
            
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-6">
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Select Account/Sector</label>
                        <select 
                            className="w-full bg-gray-50 border border-gray-200 text-gray-700 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={filters.sector_id}
                            onChange={(e) => setFilters({...filters, sector_id: e.target.value})}
                        >
                            <option value="">-- Choose one --</option>
                            {sectors.map(s => <option key={s.id} value={s.id}>{s.name} ({s.type})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Time Period</label>
                        <div className="flex bg-gray-100 p-1 rounded-xl">
                            {['today', 'week', 'month'].map(period => (
                                <button 
                                    key={period}
                                    onClick={() => setFilters({...filters, filter_date: period})}
                                    className={`flex-1 text-sm font-medium py-1.5 rounded-lg capitalize transition-all ${filters.filter_date === period ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    {period}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center mt-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
            ) : report ? (
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-200">
                        <p className="text-emerald-100 text-xs font-bold uppercase tracking-wider mb-1">Total Cash In</p>
                        <p className="text-2xl font-bold font-mono">${parseFloat(report.cash_in).toFixed(2)}</p>
                    </div>
                    <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl p-5 text-white shadow-lg shadow-rose-200">
                        <p className="text-rose-100 text-xs font-bold uppercase tracking-wider mb-1">Total Cash Out</p>
                        <p className="text-2xl font-bold font-mono">${parseFloat(report.cash_out).toFixed(2)}</p>
                    </div>
                    <div className={`col-span-2 rounded-2xl p-6 text-white shadow-xl ${report.net_profit >= 0 ? 'bg-gradient-to-r from-blue-600 to-indigo-700' : 'bg-gradient-to-r from-orange-500 to-red-600'}`}>
                        <p className="text-white/80 text-sm font-bold uppercase tracking-wider mb-1">
                            Net {report.net_profit >= 0 ? 'Profit' : 'Loss'}
                        </p>
                        <p className="text-4xl font-extrabold font-mono">${Math.abs(report.net_profit).toFixed(2)}</p>
                    </div>
                </div>
            ) : (
                <div className="text-center text-gray-400 text-sm mt-10 border border-dashed border-gray-300 rounded-2xl p-8">
                    Select an account to view P&L report.
                </div>
            )}
        </div>
    );
};

export default Reports;
