import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    FileText, Printer, Calendar, ChevronDown, RefreshCw,
    TrendingUp, TrendingDown, ClipboardList, Wallet, BarChart3,
    AlertCircle, Landmark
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

// ── Hard Fix: Print Styles ──────────────────────────────────────────────────────
const PRINT_STYLES = `
@media print {
  @page {
    size: A4;
    margin: 20mm;
  }
  body {
    -webkit-print-color-adjust: exact;
    background: #fff !important;
  }
  
  /* Force sidebar and navbar to stay hidden */
  .sidebar, .navbar, .no-print {
    display: none !important;
  }

  /* Force the main containers to behave like standard blocks */
  .report-container, 
  .report-content,
  section {
    display: block !important;
    overflow: visible !important;
    height: auto !important;
    width: 100% !important;
    padding: 0 !important;
    margin: 0 !important;
  }
  
  /* Prevent sections from being split in an ugly way */
  section, table, .card {
    break-inside: auto;
    page-break-inside: auto;
  }
  
  tr {
    break-inside: avoid !important;
    page-break-inside: avoid !important;
    break-after: auto;
  }

  /* Ensure the table can expand across pages */
  table {
    table-layout: auto !important;
    width: 100% !important;
    border-collapse: collapse !important;
  }

  thead {
    display: table-header-group !important;
  }

  .grid {
    display: block !important;
  }
  .grid > div {
    margin-bottom: 20px !important;
    break-inside: avoid !important;
  }
}
`;

const MasterReport = () => {
    const [filterType, setFilterType] = useState('this_month');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(25);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });

    const [isDownloadingFullExport, setIsDownloadingFullExport] = useState(false);
    const [fullExportData, setFullExportData] = useState(null);

    const [catPage, setCatPage] = useState(1);
    const [catPerPage, setCatPerPage] = useState(10);

    const [accPage, setAccPage] = useState(1);
    const [accPerPage, setAccPerPage] = useState(10);

    const styleInjected = useRef(false);

    // Inject print CSS
    useEffect(() => {
        if (styleInjected.current) return;
        const style = document.createElement('style');
        style.textContent = PRINT_STYLES;
        document.head.appendChild(style);
        styleInjected.current = true;
    }, []);

    const fetchReport = useCallback(async () => {
        if (filterType === 'custom' && (!startDate || !endDate)) return;
        setLoading(true);
        setError(null);
        try {
            const res = await api.get('/api/admin/general-ledger', {
                params: {
                    filter_type: filterType,
                    page,
                    per_page: perPage,
                    ...(filterType === 'custom' ? { start_date: startDate, end_date: endDate } : {}),
                },
            });
            const d = res.data?.data;
            setData(d ?? null);

            if (d?.transactions?.current_page !== undefined || d?.transactions?.page !== undefined) {
                const nav = d.transactions;
                setMeta({
                    current_page: nav.current_page ?? nav.currentPage ?? nav.page ?? 1,
                    last_page:    nav.last_page    ?? nav.lastPage    ?? nav.totalPages ?? 1,
                    total:        nav.total        ?? nav.totalDocs   ?? (Array.isArray(nav.data) ? nav.data.length : (Array.isArray(nav.docs) ? nav.docs.length : 0)),
                    from:         nav.from,
                    to:           nav.to,
                });
            }
        } catch (err) {
            console.error('Master report fetch failed', err);
            setError('Failed to load report data.');
        } finally {
            setLoading(false);
        }
    }, [filterType, startDate, endDate, page, perPage]);

    useEffect(() => { fetchReport(); }, [fetchReport]);

    useEffect(() => { 
        setPage(1);
        setCatPage(1);
        setAccPage(1);
    }, [filterType, startDate, endDate]);

    // ── Full Report Export ────────────────────────────────────────────────────────
    const handleDownloadFullReport = async () => {
        if (isDownloadingFullExport) return;
        setIsDownloadingFullExport(true);
        try {
            const res = await api.get('/api/admin/general-ledger', {
                params: {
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
            setError('Failed to download full report.');
            setIsDownloadingFullExport(false);
        }
    };

    // Trigger Print after React renders the hidden DOM elements
    useEffect(() => {
        if (fullExportData) {
            // Buffer time to prevent browser panic on 5,000+ elements
            const timer = setTimeout(() => {
                window.print();
                
                // Once the browser releases control after print dialog closure:
                setIsDownloadingFullExport(false);
                setFullExportData(null); // Clear massive array from memory
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [fullExportData]);

    const totals = data?.totals ?? { total_income: 0, total_expense: 0, net_balance: 0 };
    const categorySummary = Array.isArray(data?.category_summary) ? data.category_summary : [];
    const accountSnapshots = Array.isArray(data?.account_snapshots) ? data.account_snapshots : [];
    
    // --- Frontend Pagination ---
    const paginatedCategories = categorySummary.slice((catPage - 1) * catPerPage, catPage * catPerPage);
    const paginatedAccounts = accountSnapshots.slice((accPage - 1) * accPerPage, accPage * accPerPage);

    const catMeta = {
        current_page: catPage,
        last_page: Math.ceil(categorySummary.length / catPerPage) || 1,
        total: categorySummary.length,
        from: categorySummary.length ? (catPage - 1) * catPerPage + 1 : 0,
        to: Math.min(catPage * catPerPage, categorySummary.length),
    };

    const accMeta = {
        current_page: accPage,
        last_page: Math.ceil(accountSnapshots.length / accPerPage) || 1,
        total: accountSnapshots.length,
        from: accountSnapshots.length ? (accPage - 1) * accPerPage + 1 : 0,
        to: Math.min(accPage * accPerPage, accountSnapshots.length),
    };
    const transactions = Array.isArray(data?.transactions?.data) ? data.transactions.data 
                       : (Array.isArray(data?.transactions?.docs) ? data.transactions.docs 
                       : (Array.isArray(data?.transactions) ? data.transactions : []));
    const period = data?.period ?? null;

    const periodLabel = period
        ? `${fmtDate(period.start)} – ${fmtDate(period.end)}`
        : FILTER_OPTIONS.find(f => f.value === filterType)?.label;

    return (
        <div className="bg-white min-h-screen h-auto overflow-visible print:p-0 space-y-8 report-container">
            {/* ── Page Header ────────────────────────────────────────────── */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-200">
                <div className="print-header">
                    <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2 uppercase">
                        <FileText className="no-print w-7 h-7 text-blue-600" />
                        Shanon Group - Financial Statement
                    </h1>
                    <p className="text-sm font-semibold text-slate-500 mt-1 uppercase tracking-widest no-print">Master Financial Report</p>
                    <p className="text-sm font-bold text-blue-600 mt-0.5 tracking-tight">{periodLabel}</p>
                </div>
                <div className="no-print flex items-center gap-3">
                    {loading && <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />}
                    <button
                        onClick={handleDownloadFullReport}
                        disabled={isDownloadingFullExport}
                        className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-lg shadow-lg transition-all"
                    >
                        {isDownloadingFullExport ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                            <Printer className="w-4 h-4" />
                        )}
                        Download Full Report
                    </button>
                </div>
            </header>

            {/* ── Filters Bar ──────────────────────────────────────────────── */}
            <div className="no-print bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                <div className="flex flex-wrap items-end gap-4">
                    <div className="min-w-[150px]">
                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">Period Option</label>
                        <div className="relative">
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                className="w-full pl-3 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                            >
                                {FILTER_OPTIONS.map(f => (
                                    <option key={f.value} value={f.value}>{f.label}</option>
                                ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {filterType === 'custom' && (
                        <div className="flex flex-col sm:flex-row items-end gap-3 flex-1">
                            {/* Start Date */}
                            <div className="flex-1 w-full sm:min-w-[160px]">
                                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">START DATE</label>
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
                                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">END DATE</label>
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

            {error && (
                <div className="flex items-center gap-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0" />{error}
                </div>
            )}

            {/* ── Section 1: Executive Summary ─────────────────────────────── */}
            <section className="report-content">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl border-2 border-emerald-50 p-4 md:p-5 flex items-center gap-4 shadow-sm relative overflow-hidden ring-1 ring-emerald-100/50 card">
                        <div className="h-11 w-11 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                            <TrendingUp className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.1em] text-slate-400">Total Revenue</p>
                            <p className="text-lg md:text-xl font-black text-emerald-700 font-mono mt-0.5">৳ {fmt(totals.total_income)}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border-2 border-rose-50 p-4 md:p-5 flex items-center gap-4 shadow-sm relative overflow-hidden ring-1 ring-rose-100/50 card">
                        <div className="h-11 w-11 bg-rose-100 rounded-xl flex items-center justify-center shrink-0">
                            <TrendingDown className="w-5 h-5 text-rose-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.1em] text-slate-400">Total Expenses</p>
                            <p className="text-lg md:text-xl font-black text-rose-600 font-mono mt-0.5">৳ {fmt(totals.total_expense)}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border-2 border-blue-50 p-4 md:p-5 flex items-center gap-4 shadow-sm relative overflow-hidden ring-1 ring-blue-100/50 card">
                        <div className="h-11 w-11 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                            <BarChart3 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.1em] text-slate-400">Net Profit/Loss</p>
                            <p className={`text-lg md:text-xl font-black font-mono mt-0.5 ${totals.net_balance >= 0 ? 'text-blue-700' : 'text-amber-600'}`}>
                                {totals.net_balance < 0 ? '−' : ''}৳ {fmt(Math.abs(totals.net_balance))}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="report-content">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* ── Section 2: Category Analysis ───────────────────────────── */}
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm card flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <ClipboardList className="w-4 h-4 text-slate-500" />
                                <h3 className="font-black text-slate-800 uppercase tracking-wider text-xs">Category Breakdown</h3>
                            </div>
                            <span className="text-[10px] font-black text-slate-400 uppercase bg-slate-100 px-2 py-1 rounded">
                                {categorySummary.length} Categories
                            </span>
                        </div>
                        <div className="p-6 flex-1">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                                {paginatedCategories.length > 0 ? (
                                    paginatedCategories.map((cat, i) => (
                                        <div key={i} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0 hover:bg-slate-50 px-2 transition-colors rounded-lg">
                                            <span className="text-sm font-bold text-slate-600 truncate mr-4">{cat.name}</span>
                                            <span className={`text-sm font-black font-mono ${cat.income > cat.expense ? 'text-emerald-600' : 'text-rose-500'}`}>
                                                ৳ {fmt(cat.total)}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-slate-400 italic">No category data for this period.</p>
                                )}
                            </div>
                        </div>
                        {categorySummary.length > 0 && (
                            <div className="no-print mt-auto border-t border-slate-100">
                                <Pagination
                                    meta={catMeta}
                                    perPage={catPerPage}
                                    onPageChange={setCatPage}
                                    onPerPageChange={(val) => { setCatPerPage(val); setCatPage(1); }}
                                    currentColor="slate"
                                />
                            </div>
                        )}
                    </div>

                    {/* ── Section 3: Account Balances ───────────────────────────── */}
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm card flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <Landmark className="w-4 h-4 text-slate-500" />
                                <h3 className="font-black text-slate-800 uppercase tracking-wider text-xs">Ending Account Balances</h3>
                            </div>
                            <span className="text-[10px] font-black text-slate-400 uppercase bg-slate-100 px-2 py-1 rounded">
                                {accountSnapshots.length} Accounts
                            </span>
                        </div>
                        <div className="p-0 table-container flex-1">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-3">Account Name</th>
                                        <th className="px-6 py-3 text-right">Live Balance</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {paginatedAccounts.length > 0 ? (
                                        paginatedAccounts.map((acc, i) => (
                                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-6 py-3.5 text-sm font-bold text-slate-700">{acc.name}</td>
                                                <td className="px-6 py-3.5 text-right font-black font-mono text-slate-800 tracking-tighter">৳ {fmt(acc.balance)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="2" className="px-6 py-8 text-center text-slate-400 italic">No active accounts found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {accountSnapshots.length > 0 && (
                            <div className="no-print border-t border-slate-100 mt-auto">
                                <Pagination
                                    meta={accMeta}
                                    perPage={accPerPage}
                                    onPageChange={setAccPage}
                                    onPerPageChange={(val) => { setAccPerPage(val); setAccPage(1); }}
                                    currentColor="slate"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Section 4: Transaction Detail (Screen View) ────────────────────────────── */}
            <section className="report-content print:hidden">
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm card">
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Wallet className="w-4 h-4 text-slate-500" />
                            <h3 className="font-black text-slate-800 uppercase tracking-wider text-xs">Detailed Period Ledger</h3>
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase bg-slate-100 px-2 py-1 rounded">
                            {transactions.length} Transactions
                        </span>
                    </div>
                    <div className="overflow-x-auto table-container">
                        <table className="w-full text-left whitespace-nowrap">
                            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Account</th>
                                    <th className="px-6 py-4">Memo / Description</th>
                                    <th className="px-6 py-4 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-400">Loading period data...</td>
                                    </tr>
                                ) : transactions.length > 0 ? (
                                    transactions.map((tx, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-3.5">
                                                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                                                    {fmtDate(tx.date)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5"><TypeBadge type={tx.type} /></td>
                                            <td className="px-6 py-3.5 text-xs font-bold text-slate-700">{tx.account?.name || '—'}</td>
                                            <td className="px-6 py-3.5 text-xs text-slate-500 max-w-xs truncate italic">{tx.description || 'No description'}</td>
                                            <td className={`px-6 py-3.5 text-right font-black font-mono text-sm ${tx.type === 'Income' ? 'text-emerald-600' : 'text-rose-500'}`}>
                                                {tx.type === 'Income' ? '+' : '−'}৳ {fmt(tx.amount)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-400 italic">No transactions recorded in this period.</td>
                                    </tr>
                                )}
                            </tbody>
                            {!loading && transactions.length > 0 && (
                                <tfoot className="border-t-2 border-slate-200 font-bold bg-slate-50">
                                    <tr>
                                        <td colSpan="4" className="px-6 py-3 text-right text-[10px] font-black uppercase text-slate-400">Period Summary</td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-xs text-emerald-600 font-mono">+৳ {fmt(totals.total_income)}</span>
                                                <span className="text-xs text-rose-500 font-mono">−৳ {fmt(totals.total_expense)}</span>
                                                <div className="h-0.5 w-full bg-slate-200 my-0.5"></div>
                                                <span className={`text-sm font-black font-mono ${totals.net_balance >= 0 ? 'text-blue-700' : 'text-amber-600'}`}>
                                                    ৳ {fmt(Math.abs(totals.net_balance))}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                    {/* Pagination */}
                    {!loading && transactions.length > 0 && (
                        <div className="no-print">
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
                        </div>
                    )}
                </div>
            </section>

            {/* ── Full Export Print Buffer View ──────────────────────────────────────── */}
            {fullExportData && (
                <div className="hidden print:block w-full pt-8">
                    <h3 className="font-black text-slate-800 uppercase tracking-wider text-sm mb-4">Detailed Period Ledger (Full View)</h3>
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
                    </table>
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

            {/* ── Footer ─────────────────────────────────────────────────── */}
            <footer className="footer-print hidden print:block pt-12 text-center mt-8">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-t border-slate-200 pt-4">Statement Generated by SG Financial System · {new Date().toLocaleString()}</p>
            </footer>
        </div>
    );
};

export default MasterReport;
