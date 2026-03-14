import React, { useState, useEffect } from 'react';
import { Filter, Download, FileText, ChevronDown, Calendar, RefreshCw } from 'lucide-react';
import api from '../api/axios';

const FILTER_OPTIONS = [
    { value: 'today', label: 'Today' },
    { value: 'this_week', label: 'This Week' },
    { value: 'last_week', label: 'Last Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'this_year', label: 'This Year' },
    { value: 'custom', label: 'Custom Range' },
];

const LedgerReports = () => {
    const [sectors, setSectors] = useState([]);
    const [selectedSectorId, setSelectedSectorId] = useState('');
    const [filterType, setFilterType] = useState('this_month');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({ total_sum: 0 });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchSectors = async () => {
            try {
                const res = await api.get('/api/admin/sectors');
                setSectors(res.data.data.collection || res.data.data);
                if (res.data.data.length > 0) {
                    setSelectedSectorId(res.data.data[0].id);
                } else if (res.data.data.collection?.length > 0) {
                    setSelectedSectorId(res.data.data.collection[0].id);
                }
            } catch (error) {
                console.error("Failed to fetch sectors", error);
            }
        };
        fetchSectors();
    }, []);

    useEffect(() => {
        if (!selectedSectorId) return;
        if (filterType === 'custom' && (!startDate || !endDate)) return;

        const fetchLedger = async () => {
            setLoading(true);
            try {
                const params = { 
                    sector_id: selectedSectorId,
                    filter_type: filterType,
                    ...(filterType === 'custom' ? { start_date: startDate, end_date: endDate } : {})
                };
                const res = await api.get('/api/admin/category-ledger', { params });
                setTransactions(res.data.data.transactions.collection || []);
                setSummary({ total_sum: res.data.data.total_sum });
            } catch (error) {
                console.error("Failed to fetch ledger data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchLedger();
    }, [selectedSectorId, filterType, startDate, endDate]);

    const formatAmount = (tx, sectorId) => {
        const isDebit = String(tx.debit_sector_id) === String(sectorId);
        const amt = Number(tx.amount);
        return isDebit ? amt : -amt;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Ledger Reports</h2>
                    <p className="text-sm text-slate-500 mt-1">Generate deep-dive reports on specific categories.</p>
                </div>
                <button className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold shadow-sm flex items-center gap-2 transition-colors">
                    <Download className="w-4 h-4 text-slate-400" />
                    Export CSV
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden flex flex-col">
                {/* Filtration Toolbar */}
                <div className="p-4 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                            <Filter className="w-5 h-5" />
                        </div>
                        <div className="relative w-full sm:w-64">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 absolute left-3 top-1.5 z-10">Select Category</label>
                            <select 
                                value={selectedSectorId} 
                                onChange={(e) => setSelectedSectorId(e.target.value)}
                                className="w-full bg-white border border-slate-200 text-slate-800 text-sm font-semibold rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 pb-1.5 pt-5 pl-3 pr-8 appearance-none shadow-sm relative z-0"
                            >
                                <option value="" disabled>Select a Category...</option>
                                {sectors.map(s => (
                                    <option key={s.id} value={s.id}>{s.name} ({s.type})</option>
                                ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-4 pointer-events-none" />
                        </div>

                        {/* Period Select */}
                        <div className="relative w-full sm:w-48">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 absolute left-3 top-1.5 z-10">Period</label>
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                className="w-full bg-white border border-slate-200 text-slate-800 text-sm font-semibold rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 pb-1.5 pt-5 pl-3 pr-8 appearance-none shadow-sm relative z-0"
                            >
                                {FILTER_OPTIONS.map(f => (
                                    <option key={f.value} value={f.value}>{f.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-4 pointer-events-none" />
                        </div>

                        {filterType === 'custom' && (
                            <div className="flex flex-col sm:flex-row items-end gap-3 flex-1">
                                <div className="relative w-full sm:min-w-[160px] flex-1">
                                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 absolute left-3 -top-5 z-10">START DATE</label>
                                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="date" value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 py-2 pl-9 pr-3 shadow-sm"
                                    />
                                </div>
                                <div className="relative w-full sm:min-w-[160px] flex-1">
                                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 absolute left-3 -top-5 z-10">END DATE</label>
                                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="date" value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 py-2 pl-9 pr-3 shadow-sm"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <div className="bg-white border border-slate-200 rounded-lg px-4 py-2 shadow-sm flex flex-col items-end w-full sm:w-auto">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Volume</span>
                        <span className="text-lg font-black font-mono text-blue-700">
                            ৳ {Number(summary.total_sum || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </span>
                    </div>
                </div>

                {/* Data Table */}
                <div className="flex-1 overflow-x-auto min-h-[400px]">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-white border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs w-1/4">Date</th>
                                <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs w-1/2">Description</th>
                                <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs text-right w-1/4">Net Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="3" className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center justify-center space-y-3">
                                            <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin"></div>
                                            <span className="text-slate-400 text-sm font-medium">Generating Report...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                <>
                                    {transactions.map(tx => {
                                        const netAmt = formatAmount(tx, selectedSectorId);
                                        const isPositive = netAmt >= 0;
                                        return (
                                            <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 text-slate-500 font-medium">{tx.date}</td>
                                                <td className="px-6 py-4 text-slate-800">
                                                    <div className="flex items-center gap-2">
                                                        <FileText className="w-4 h-4 text-slate-300" />
                                                        {tx.description || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <span className={`inline-flex items-center gap-1 font-mono font-bold px-3 py-1 rounded-full text-xs ${isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                        {isPositive ? '+' : ''}{Number(netAmt).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                    {transactions.length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="px-6 py-16 text-center">
                                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 border border-slate-100 mb-4">
                                                    <FileText className="w-6 h-6 text-slate-300" />
                                                </div>
                                                <p className="text-slate-500 font-medium">No ledger data found.</p>
                                                <p className="text-slate-400 text-sm mt-1">Select a different category to view records.</p>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default LedgerReports;
