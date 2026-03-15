import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    BookOpen, Calendar, ChevronDown, Printer, RefreshCw,
    TrendingUp, TrendingDown, ClipboardList, AlertCircle,
} from 'lucide-react';
import api from '../api/axios';
import Pagination from '../components/Pagination';

// ── Helpers ────────────────────────────────────────────────────────────────────
const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const FILTER_OPTIONS = [
    { value: 'today', label: 'Today' },
    { value: 'this_week', label: 'This Week' },
    { value: 'last_week', label: 'Last Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'this_year', label: 'This Year' },
    { value: 'custom', label: 'Custom Range' },
];

const TypeBadge = ({ type }) =>
    type === 'Income' ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
            <TrendingUp className="w-2.5 h-2.5" /> Income
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
            <TrendingDown className="w-2.5 h-2.5" /> Expense
        </span>
    );

// ── Print Styles (injected once into <head>) ───────────────────────────────────
const PRINT_STYLES = `
@media print {
    .no-print { display: none !important; }
    body { background: #fff !important; }
    .print-area {
        padding: 24px !important;
        box-shadow: none !important;
        border: none !important;
    }
    .print-header { display: block !important; }
    @page { margin: 18mm 14mm; }
}
`;

// ── Main Component ─────────────────────────────────────────────────────────────
const CategoryLedger = () => {
    const [sectors, setSectors] = useState([]);
    const [sectorId, setSectorId] = useState('');
    const [filterType, setFilterType] = useState('this_month');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    
    // Pagination states
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(15);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    
    // Full export state
    const [isDownloadingFullExport, setIsDownloadingFullExport] = useState(false);
    const [fullExportData, setFullExportData] = useState(null);
    
    const styleInjected = useRef(false);

    // Inject print CSS once
    useEffect(() => {
        if (styleInjected.current) return;
        const style = document.createElement('style');
        style.textContent = PRINT_STYLES;
        document.head.appendChild(style);
        styleInjected.current = true;
    }, []);

    // Load sectors on mount
    useEffect(() => {
        const fetchSectors = async () => {
            try {
                const res = await api.get('/api/admin/sectors?limit=200');
                const raw = res.data?.data;
                const list = raw?.docs || raw?.data || raw?.collection || (Array.isArray(raw) ? raw : []);
                setSectors(list);
                if (list.length > 0) setSectorId(String(list[0].id));
            } catch (err) {
                console.error('Failed to fetch sectors', err);
            }
        };
        fetchSectors();
    }, []);

    // Fetch report whenever sector or filter changes
    const fetchReport = useCallback(async () => {
        if (!sectorId) return;
        if (filterType === 'custom' && (!startDate || !endDate)) return;

        setLoading(true);
        setError(null);
        try {
            const res = await api.get('/api/admin/category-report', {
                params: {
                    sector_id: sectorId,
                    filter_type: filterType,
                    page,
                    per_page: perPage,
                    ...(filterType === 'custom' ? { start_date: startDate, end_date: endDate } : {}),
                },
            });
            const responseData = res.data?.data;
            setData(responseData ?? null);
            
            // Extract pagination meta if available
            if (responseData?.transactions?.current_page !== undefined || responseData?.transactions?.page !== undefined) {
                const nav = responseData.transactions;
                setMeta({
                    current_page: nav.current_page ?? nav.currentPage ?? nav.page ?? 1,
                    last_page:    nav.last_page    ?? nav.lastPage    ?? nav.totalPages ?? 1,
                    total:        nav.total        ?? nav.totalDocs   ?? (Array.isArray(nav.data) ? nav.data.length : (Array.isArray(nav.docs) ? nav.docs.length : 0)),
                    from:         nav.from,
                    to:           nav.to,
                });
            }
        } catch (err) {
            console.error('Category report fetch failed', err);
            setError('Failed to load report. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [sectorId, filterType, startDate, endDate, page, perPage]);

    useEffect(() => { fetchReport(); }, [fetchReport]);

    useEffect(() => {
        setPage(1);
    }, [sectorId, filterType, startDate, endDate]);

    // ── Full Report Export ────────────────────────────────────────────────────────
    const handleDownloadFullReport = async () => {
        if (isDownloadingFullExport || !sectorId) return;
        setIsDownloadingFullExport(true);
        try {
            const res = await api.get('/api/admin/category-report', {
                params: {
                    sector_id: sectorId,
                    filter_type: filterType,
                    export: true,
                    ...(filterType === 'custom' ? { start_date: startDate, end_date: endDate } : {}),
                },
            });
            const d = res.data?.data;
            if (d) {
                setFullExportData(d);
            } else {
                setIsDownloadingFullExport(false);
            }
        } catch (err) {
            console.error('Full export failed', err);
            setError('Failed to download full ledger document.');
            setIsDownloadingFullExport(false);
        }
    };

    // Trigger Print after React renders the hidden DOM elements
    useEffect(() => {
        if (fullExportData) {
            const timer = setTimeout(() => {
                window.print();
                
                // Once the browser releases control after print dialog closure:
                setIsDownloadingFullExport(false);
                setFullExportData(null); // Clear massive array from memory
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [fullExportData]);

    const transactions = Array.isArray(data?.transactions?.data) ? data.transactions.data 
                       : (Array.isArray(data?.transactions?.docs) ? data.transactions.docs 
                       : (Array.isArray(data?.transactions) ? data.transactions : []));
    const totalIncome = data?.total_income ?? 0;
    const totalExpense = data?.total_expense ?? 0;
    const net = data?.net ?? 0;
    const period = data?.period ?? null;
    const sectorName = data?.sector?.name ?? sectors.find(s => String(s.id) === String(sectorId))?.name ?? '—';
    const filterLabel = FILTER_OPTIONS.find(f => f.value === filterType)?.label ?? '';

    const periodLabel = period
        ? `${fmtDate(period.start)} – ${fmtDate(period.end)}`
        : filterLabel;

    return (
        <div className="space-y-6 print-area">

            {/* ── Print-only Report Header ─────────────────────────────────── */}
            <div className="print-header hidden">
                <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
                    <h1 className="text-2xl font-black text-blue-700 tracking-tight">SHANON GROUP</h1>
                    <p className="text-sm font-semibold text-slate-600 mt-1">Category Statement — {sectorName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{periodLabel}</p>
                </div>
                <div className="flex justify-between text-sm mb-6">
                    <div>
                        <p className="text-slate-500 text-xs font-semibold uppercase">Category</p>
                        <p className="font-bold text-slate-800">{sectorName}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-slate-500 text-xs font-semibold uppercase">Period</p>
                        <p className="font-bold text-slate-800">{periodLabel}</p>
                    </div>
                </div>
            </div>

            {/* ── Screen Page header ────────────────────────────────────────── */}
            <div className="no-print flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-200">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                        <BookOpen className="w-6 h-6 text-blue-500" />
                        Category Ledger
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">Sector-level transaction report with period filtering.</p>
                </div>
                <div className="flex items-center gap-2">
                    {loading && <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />}
                    <button
                        onClick={handleDownloadFullReport}
                        disabled={isDownloadingFullExport}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
                    >
                        {isDownloadingFullExport ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                            <Printer className="w-4 h-4" />
                        )}
                        Download Full Ledger
                    </button>
                </div>
            </div>

            {/* ── Filter Bar ───────────────────────────────────────────────── */}
            <div className="no-print bg-white rounded-xl border border-slate-200 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.08)] p-4">
                <div className="flex flex-wrap items-end gap-3">

                    {/* Category Select */}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                            Category / Sector
                        </label>
                        <div className="relative">
                            <select
                                value={sectorId}
                                onChange={(e) => setSectorId(e.target.value)}
                                className="w-full pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            >
                                <option value="" disabled>Select a category…</option>
                                {sectors.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Period Select */}
                    <div className="min-w-[150px]">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Period</label>
                        <div className="relative">
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                className="w-full pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 appearance-none focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            >
                                {FILTER_OPTIONS.map(f => (
                                    <option key={f.value} value={f.value}>{f.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Custom Date Pickers — shown only for 'custom' */}
                    {filterType === 'custom' && (
                        <div className="flex flex-col sm:flex-row items-end gap-3 flex-1">
                            {/* Start Date */}
                            <div className="flex-1 w-full sm:min-w-[160px]">
                                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">START DATE</label>
                                <div className="relative">
                                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="date" 
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>

                            {/* End Date */}
                            <div className="flex-1 w-full sm:min-w-[160px]">
                                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">END DATE</label>
                                <div className="relative">
                                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="date" 
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Error ────────────────────────────────────────────────────── */}
            {error && (
                <div className="no-print flex items-center gap-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />{error}
                </div>
            )}

            {/* ── Stat Cards ───────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.07)] px-5 py-4 flex items-center gap-3 relative overflow-hidden">
                    <div className="h-10 w-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                        <TrendingUp className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Category Income</p>
                        <p className="text-xl font-black text-emerald-700 font-mono">৳ {fmt(totalIncome)}</p>
                    </div>
                    <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-emerald-50 rounded-full blur-2xl opacity-60 pointer-events-none" />
                </div>
                <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.07)] px-5 py-4 flex items-center gap-3 relative overflow-hidden">
                    <div className="h-10 w-10 bg-rose-100 rounded-xl flex items-center justify-center shrink-0">
                        <TrendingDown className="w-5 h-5 text-rose-600" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Category Expense</p>
                        <p className="text-xl font-black text-rose-600 font-mono">৳ {fmt(totalExpense)}</p>
                    </div>
                    <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-rose-50 rounded-full blur-2xl opacity-60 pointer-events-none" />
                </div>
                <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.07)] px-5 py-4 flex items-center gap-3 relative overflow-hidden">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${net >= 0 ? 'bg-blue-100' : 'bg-amber-100'}`}>
                        <BookOpen className={`w-5 h-5 ${net >= 0 ? 'text-blue-600' : 'text-amber-600'}`} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Net Balance</p>
                        <p className={`text-xl font-black font-mono ${net >= 0 ? 'text-blue-700' : 'text-amber-600'}`}>
                            {net < 0 ? '−' : ''}৳ {fmt(Math.abs(net))}
                        </p>
                    </div>
                    <div className={`absolute -bottom-4 -right-4 w-20 h-20 rounded-full blur-2xl opacity-60 pointer-events-none ${net >= 0 ? 'bg-blue-50' : 'bg-amber-50'}`} />
                </div>
            </div>

            {/* ── Data Table (Screen View) ───────────────────────────────────────────────── */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.08)] overflow-hidden print:hidden">

                {/* Table header strip */}
                <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-700">
                        {sectorName}
                        {period && <span className="font-normal text-slate-400 ml-2 text-xs">· {periodLabel}</span>}
                    </p>
                    <span className="text-xs text-slate-400 font-medium">
                        {transactions.length} record{transactions.length !== 1 ? 's' : ''}
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold text-slate-500 text-xs uppercase tracking-wide">Date</th>
                                <th className="px-5 py-3.5 font-semibold text-slate-500 text-xs uppercase tracking-wide">Type</th>
                                <th className="px-5 py-3.5 font-semibold text-slate-500 text-xs uppercase tracking-wide">Account</th>
                                <th className="px-5 py-3.5 font-semibold text-slate-500 text-xs uppercase tracking-wide">Note</th>
                                <th className="px-5 py-3.5 font-semibold text-slate-500 text-xs uppercase tracking-wide text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-14 text-center">
                                        <RefreshCw className="w-6 h-6 text-blue-300 animate-spin mx-auto mb-2" />
                                        <p className="text-sm text-slate-400">Loading report…</p>
                                    </td>
                                </tr>
                            ) : transactions.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-14 text-center">
                                        <ClipboardList className="w-10 h-10 text-slate-100 mx-auto mb-3" />
                                        <p className="text-slate-400 font-medium">No transactions found</p>
                                        <p className="text-slate-300 text-xs mt-1">Try selecting a different category or period</p>
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((tx, idx) => (
                                    <tr key={tx.id ?? idx} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="px-5 py-3.5">
                                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                                                {fmtDate(tx.date)}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5"><TypeBadge type={tx.type} /></td>
                                        <td className="px-5 py-3.5 text-sm font-semibold text-slate-700 max-w-[120px] truncate">
                                            {tx.account?.name ?? <span className="text-slate-300">—</span>}
                                        </td>
                                        <td className="px-5 py-3.5 text-sm text-slate-500 max-w-[180px] truncate">
                                            {tx.description || <span className="text-slate-300">—</span>}
                                        </td>
                                        <td className={`px-5 py-3.5 text-right font-mono font-bold text-sm ${tx.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {tx.type === 'Income' ? '+' : '−'}৳ {fmt(tx.amount)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        {!loading && transactions.length > 0 && (
                            <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                                <tr>
                                    <td colSpan="4" className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">
                                        Period Totals
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        <div className="flex flex-col items-end gap-0.5">
                                            <span className="text-xs font-bold text-emerald-600 font-mono">+৳ {fmt(totalIncome)}</span>
                                            <span className="text-xs font-bold text-rose-600 font-mono">−৳ {fmt(totalExpense)}</span>
                                            <span className={`text-sm font-black font-mono border-t border-slate-200 pt-0.5 mt-0.5 ${net >= 0 ? 'text-blue-700' : 'text-amber-600'}`}>
                                                ৳ {fmt(Math.abs(net))}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
                
                {/* ── Pagination ───────────────────────────────────────────── */}
                {!loading && transactions.length > 0 && (
                    <Pagination
                        meta={meta}
                        perPage={perPage}
                        onPageChange={setPage}
                        onPerPageChange={(newLimit) => {
                            setPerPage(newLimit);
                            setPage(1);
                        }}
                        currentColor="blue"
                    />
                )}
            </div>
            {/* ── Full Export Print Buffer View ──────────────────────────────────────── */}
            {fullExportData && (
                <div className="hidden print:block w-full pt-8">
                    <h3 className="font-black text-slate-800 uppercase tracking-wider text-sm mb-4">CATEGORY PERIOD LEDGER (FULL VIEW)</h3>
                    <table className="w-full text-left text-sm border-collapse border border-slate-300">
                        <thead>
                            <tr className="bg-slate-100 border-b-2 border-slate-400 text-xs uppercase tracking-wider font-bold">
                                <th className="px-2 py-2.5 border border-slate-300">Date</th>
                                <th className="px-2 py-2.5 border border-slate-300">Type</th>
                                <th className="px-2 py-2.5 border border-slate-300">Account</th>
                                <th className="px-2 py-2.5 border border-slate-300">Description</th>
                                <th className="px-2 py-2.5 border border-slate-300 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(Array.isArray(fullExportData.transactions) ? fullExportData.transactions : []).map((tx, idx) => (
                                <tr key={idx} className="border-b border-slate-200">
                                    <td className="px-2 py-1.5 border border-slate-300 font-mono text-[11px] whitespace-nowrap">{fmtDate(tx.date)}</td>
                                    <td className={`px-2 py-1.5 border border-slate-300 font-bold ${tx.type === 'Income' ? 'text-emerald-700' : 'text-rose-700'}`}>{tx.type}</td>
                                    <td className="px-2 py-1.5 border border-slate-300 font-bold">{tx.account?.name || '—'}</td>
                                    <td className="px-2 py-1.5 border border-slate-300 text-xs italic text-slate-600">{tx.description || '—'}</td>
                                    <td className={`px-2 py-1.5 border border-slate-300 text-right font-black font-mono whitespace-nowrap ${tx.type === 'Income' ? 'text-emerald-700' : 'text-rose-700'}`}>
                                        {tx.type === 'Income' ? '+' : '−'}৳ {fmt(tx.amount)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-slate-50 border-t-2 border-slate-400">
                            <tr>
                                <td colSpan="4" className="px-2 py-2 text-xs font-bold uppercase tracking-wider text-slate-800 text-right">
                                    Period Totals
                                </td>
                                <td className="px-2 py-2 border border-slate-300 text-right">
                                    <div className="flex flex-col items-end gap-0.5">
                                        <span className="text-xs font-bold text-emerald-700 font-mono">+৳ {fmt(fullExportData.total_income)}</span>
                                        <span className="text-xs font-bold text-rose-700 font-mono">−৳ {fmt(fullExportData.total_expense)}</span>
                                        <span className={`text-sm font-black font-mono border-t border-slate-400 pt-0.5 mt-0.5 ${fullExportData.net >= 0 ? 'text-blue-800' : 'text-amber-800'}`}>
                                            ৳ {fmt(Math.abs(fullExportData.net))}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                    
                    <footer className="pt-12 text-center mt-8">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-t border-slate-200 pt-4">Statement Generated by SG Financial System · {new Date().toLocaleString()}</p>
                    </footer>
                </div>
            )}

            {/* ── Progress Overlay Block ──────────────────────────────────────────────── */}
            {isDownloadingFullExport && (
                <div className="print:hidden fixed inset-0 z-[9999] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center">
                    <div className="bg-white rounded-2xl p-8 flex flex-col items-center shadow-2xl max-w-sm mx-4 transform transition-all border border-slate-200">
                        <div className="relative mb-6">
                            <div className="w-16 h-16 border-4 border-blue-50 rounded-full"></div>
                            <div className="w-16 h-16 border-4 border-blue-600 rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
                        </div>
                        <h3 className="text-xl font-black text-slate-800 tracking-tight text-center">Generating Document</h3>
                        <p className="text-sm font-medium text-slate-500 text-center mt-3 leading-relaxed">
                            Compiling complete financial ledger. Please hold while the PDF format is assembled.
                        </p>
                    </div>
                </div>
            )}
            
        </div>
    );
};

export default CategoryLedger;
