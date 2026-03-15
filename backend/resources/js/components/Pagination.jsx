import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({
    meta,
    perPage,
    onPageChange,
    onPerPageChange,
    perPageOptions = [10, 25, 50, 100],
    currentColor = 'blue' // e.g. 'blue', 'emerald', 'rose', 'amber'
}) => {
    if (!meta || typeof meta.total === 'undefined') return null;

    const { current_page, total, from, to } = meta;
    
    // Dynamically calculate total pages based on provided perPage limit to ensure accuracy
    const computedLastPage = Math.max(1, Math.ceil(total / perPage));

    // Helper to generate the exact page numbers to show (e.g., 1, 2, ..., 5, 6, 7, ..., 10)
    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5; // how many pages to display at once near current_page

        if (computedLastPage <= maxVisible + 2) {
            for (let i = 1; i <= computedLastPage; i++) pages.push(i);
        } else {
            if (current_page <= 3) {
                for (let i = 1; i <= Math.max(current_page + 1, 3); i++) pages.push(i);
                pages.push('...');
                pages.push(computedLastPage);
            } else if (current_page >= computedLastPage - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = Math.min(current_page - 1, computedLastPage - 2); i <= computedLastPage; i++) pages.push(i);
            } else {
                pages.push(1);
                pages.push('...');
                pages.push(current_page - 1);
                pages.push(current_page);
                pages.push(current_page + 1);
                pages.push('...');
                pages.push(computedLastPage);
            }
        }
        return pages;
    };

    const handlePageClick = (page) => {
        if (page !== '...' && page !== current_page && page >= 1 && page <= computedLastPage) {
            onPageChange(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handlePerPageSelection = (e) => {
        const newLimit = Number(e.target.value);
        if (newLimit !== perPage) {
            onPerPageChange(newLimit);
            onPageChange(1); // Force reset to page 1 to ensure safe bounds
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const pages = getPageNumbers();

    // Map colors to full Tailwind classes to avoid purge stripping
    const colorMap = {
        blue: { active: 'bg-blue-600 text-white', inactive: 'text-slate-600 bg-white hover:bg-blue-50 hover:text-blue-600' },
        emerald: { active: 'bg-emerald-600 text-white', inactive: 'text-slate-600 bg-white hover:bg-emerald-50 hover:text-emerald-600' },
        rose: { active: 'bg-rose-600 text-white', inactive: 'text-slate-600 bg-white hover:bg-rose-50 hover:text-rose-600' },
        amber: { active: 'bg-amber-600 text-white', inactive: 'text-slate-600 bg-white hover:bg-amber-50 hover:text-amber-600' },
        slate: { active: 'bg-slate-600 text-white', inactive: 'text-slate-600 bg-white hover:bg-slate-50 hover:text-slate-600' },
    };
    
    const theme = colorMap[currentColor] || colorMap.blue;

    // Calculate 'showing from/to' manually if the API doesn't provide it
    const calcFrom = from || (total === 0 ? 0 : (current_page - 1) * perPage + 1);
    const calcTo = to || Math.min(current_page * perPage, total);

    return (
        <div className="bg-slate-50 border-t border-slate-100 px-4 py-3 min-w-0 w-full">
            <div className="flex flex-col xl:flex-row items-center justify-between gap-4 w-full">
                {/* Left Side: Entries Selector & Information */}
                <div className="flex flex-wrap items-center justify-center xl:justify-start gap-4 text-slate-500 text-xs w-full xl:w-auto">
                    <div className="flex items-center gap-2">
                        <span>Show</span>
                        <select
                            value={perPage}
                            onChange={handlePerPageSelection}
                            className="bg-white border border-slate-200 text-slate-700 text-xs rounded px-2 py-1 outline-none focus:ring-1 focus:ring-slate-300 transition-colors"
                        >
                            {perPageOptions.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                        <span>entries</span>
                    </div>
                    {total > 0 && (
                        <div className="shrink-0 text-center text-[11px] sm:text-xs">
                            Showing <span className="font-bold text-slate-700">{calcFrom}</span> to{' '}
                            <span className="font-bold text-slate-700">{calcTo}</span> of{' '}
                            <span className="font-bold text-slate-700">{total}</span> entries
                        </div>
                    )}
                </div>

                {/* Right Side: Navigation Buttons */}
                <div className="flex items-center gap-1 justify-center xl:justify-end w-full xl:w-auto overflow-x-auto pb-1 sm:pb-0 px-1 custom-scrollbar">
                    {/* Prev Button */}
                    <button
                        disabled={current_page <= 1}
                        onClick={() => handlePageClick(current_page - 1)}
                        className="flex flex-col sm:flex-row items-center gap-1 shrink-0 px-2 py-1.5 sm:px-3 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors mr-1 sm:mr-2"
                    >
                        <ChevronLeft className="w-4 h-4" /> <span className="hidden sm:inline">Prev</span>
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden shadow-sm shrink-0">
                        {pages.map((p, idx) => {
                            const isCurrent = p === current_page;
                            const isDots = p === '...';
                            return (
                                <button
                                    key={idx}
                                    disabled={isDots || isCurrent}
                                    onClick={() => handlePageClick(p)}
                                    className={`
                                        min-w-[28px] sm:min-w-[32px] h-[32px] flex items-center justify-center text-xs font-semibold shrink-0
                                        transition-colors border-r border-slate-100 last:border-r-0
                                        ${isDots ? 'text-slate-400 bg-slate-50 cursor-default px-1' : ''}
                                        ${isCurrent ? theme.active : theme.inactive}
                                    `}
                                >
                                    {p}
                                </button>
                            );
                        })}
                    </div>

                    {/* Next Button */}
                    <button
                        disabled={current_page >= computedLastPage}
                        onClick={() => handlePageClick(current_page + 1)}
                        className="flex flex-col sm:flex-row items-center gap-1 shrink-0 px-2 py-1.5 sm:px-3 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors ml-1 sm:ml-2"
                    >
                        <span className="hidden sm:inline">Next</span> <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Pagination;
