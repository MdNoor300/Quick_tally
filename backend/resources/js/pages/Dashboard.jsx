import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, BarChart3 } from 'lucide-react';
import api from '../api/axios';

const Dashboard = () => {
    const [summary, setSummary] = useState({ total_income: 0, total_expense: 0, net_balance: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetching from worksheet endpoint for today's summary as a dashboard overview
                const res = await api.get(`/admin/daily-worksheet?date=${new Date().toISOString().split('T')[0]}`);
                if (res.data?.data?.summary) {
                    setSummary(res.data.data.summary);
                }
            } catch (error) {
                console.error("Error fetching dashboard overview:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const formatCurrency = (val) => Number(val).toLocaleString(undefined, { minimumFractionDigits: 2 });

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading Dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Financial Overview</h2>
                    <p className="text-sm text-slate-500 mt-1">Here's what's happening with your accounts today.</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Total Income (Today)</span>
                        <div className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <ArrowUpRight className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="relative z-10">
                        <span className="text-3xl font-bold text-slate-800">৳ {formatCurrency(summary.total_income)}</span>
                        <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 mt-2">
                            <TrendingUp className="w-3 h-3" />
                            <span>Income recorded today</span>
                        </div>
                    </div>
                    {/* Decorative accent */}
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-emerald-50 rounded-full blur-2xl opacity-50 pointer-events-none"></div>
                </div>

                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Total Expenses (Today)</span>
                        <div className="h-10 w-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                            <ArrowDownRight className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="relative z-10">
                        <span className="text-3xl font-bold text-slate-800">৳ {formatCurrency(summary.total_expense)}</span>
                        <div className="flex items-center gap-1 text-xs font-semibold text-rose-600 mt-2">
                            <TrendingUp className="w-3 h-3 transform rotate-180" />
                            <span>Expenses recorded today</span>
                        </div>
                    </div>
                    {/* Decorative accent */}
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-rose-50 rounded-full blur-2xl opacity-50 pointer-events-none"></div>
                </div>

                <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Net Balance (Today)</span>
                        <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Wallet className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="relative z-10">
                        <span className="text-3xl font-bold text-slate-800">৳ {formatCurrency(summary.net_balance)}</span>
                        <div className="flex items-center gap-1 text-xs font-semibold text-blue-600 mt-2">
                            <span>Available daily surplus</span>
                        </div>
                    </div>
                    {/* Decorative accent */}
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-50 pointer-events-none"></div>
                </div>
            </div>

            {/* Placeholder Bar Chart */}
            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 mt-6 min-h-[400px] flex flex-col">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-slate-400" />
                        Income vs Expense this Month
                    </h3>
                    <select className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 px-3 py-1.5 outline-none">
                        <option>This Month</option>
                        <option>Last Month</option>
                        <option>This Year</option>
                    </select>
                </div>
                
                {/* Visual Placeholder for Chart */}
                <div className="flex-1 flex items-end justify-between gap-4 px-4 pt-4 border-b border-t border-slate-100 relative">
                    <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                        <BarChart3 className="w-48 h-48 text-slate-900" />
                    </div>
                    {/* Fake Bars representing days of current month */}
                    {[80, 45, 60, 90, 30, 75, 55, 100, 40, 85, 30, 60].map((val, i) => (
                        <div key={i} className="w-full flex gap-1 items-end h-[300px] group relative">
                            {/* Income Bar */}
                            <div 
                                className="w-1/2 bg-emerald-400 rounded-t-sm opacity-80 group-hover:opacity-100 transition-opacity" 
                                style={{ height: `${val}%` }}
                            ></div>
                            {/* Expense Bar */}
                            <div 
                                className="w-1/2 bg-rose-400 rounded-t-sm opacity-80 group-hover:opacity-100 transition-opacity" 
                                style={{ height: `${val * 0.7}%` }}
                            ></div>
                            
                            {/* Fake Tooltip */}
                            <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-lg transition-opacity z-10">
                                Day {i+1}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex justify-between text-xs text-slate-400 pt-4 px-4">
                    <span>1st</span>
                    <span>15th</span>
                    <span>30th</span>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
