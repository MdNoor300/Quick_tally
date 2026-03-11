import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const Dashboard = () => {
    const [sectors, setSectors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSectors();
    }, []);

    const fetchSectors = async () => {
        try {
            const res = await api.get('/sectors?limit=100');
            if (res.data.status) {
                setSectors(res.data.data.docs);
            }
        } catch (error) {
            console.error("Error fetching sectors", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );

    const assets = sectors.filter(s => s.type === 'asset');
    const expenses = sectors.filter(s => s.type === 'expense');

    return (
        <div className="space-y-8 animate-fade-in">
            <section>
                <div className="flex justify-between items-end mb-4">
                    <h2 className="text-xl font-extrabold text-gray-800 tracking-tight">Active Wallets</h2>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    {assets.map(asset => (
                        <div key={asset.id} className="bg-white p-5 rounded-2xl shadow-sm border border-indigo-50/50 flex flex-col items-center justify-center transform transition duration-200 hover:scale-105 hover:shadow-md cursor-pointer">
                            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mb-3">
                                <span className="text-indigo-600 text-lg">💰</span>
                            </div>
                            <span className="text-gray-600 text-sm font-medium">{asset.name}</span>
                        </div>
                    ))}
                    {assets.length === 0 && (
                        <div className="col-span-2 text-center p-6 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <p className="text-gray-400 text-sm">No assets found. Configure via API.</p>
                        </div>
                    )}
                </div>
            </section>
            
            <section>
                <h2 className="text-lg font-bold text-gray-700 mb-3">Quick Categories</h2>
                <div className="flex flex-wrap gap-2">
                    {expenses.map(exp => (
                        <span key={exp.id} className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-sm">
                            {exp.name}
                        </span>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Dashboard;
