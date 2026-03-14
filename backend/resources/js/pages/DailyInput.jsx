import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const DailyInput = () => {
    const [sectors, setSectors] = useState([]);
    const [formData, setFormData] = useState({ sector_id: '', date: new Date().toISOString().split('T')[0], amount: '' });
    const [status, setStatus] = useState('');

    useEffect(() => {
        api.get('/api/admin/sectors?limit=100').then(res => {
            if (res.data.status) setSectors(res.data.data.docs.filter(s => s.type === 'asset'));
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('Saving...');
        try {
            const res = await api.post('/api/admin/daily-balances', formData);
            if (res.data.status) {
                setStatus('Success: ' + res.data.message);
                setFormData({ ...formData, amount: '' });
            } else {
                setStatus('Error: ' + res.data.message);
            }
        } catch (err) {
            setStatus('Error occurred while communicating with server.');
        }
    };

    return (
        <div className="animate-fade-in-up">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 mb-6">Daily Input Check</h2>
            <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-50/50">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Select Wallet / Asset</label>
                        <select 
                            className="w-full bg-gray-50 border border-gray-200 text-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
                            value={formData.sector_id}
                            onChange={(e) => setFormData({...formData, sector_id: e.target.value})}
                            required
                        >
                            <option value="">-- Select --</option>
                            {sectors.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Current Physical Balance</label>
                        <div className="relative">
                            <span className="absolute left-4 top-3 text-gray-400 font-bold">$</span>
                            <input 
                                type="number" 
                                step="any"
                                className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl pl-9 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                                placeholder="0.00"
                                value={formData.amount}
                                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                                required 
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Date</label>
                        <input 
                            type="date" 
                            className="w-full bg-gray-50 border border-gray-200 text-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                            value={formData.date}
                            onChange={(e) => setFormData({...formData, date: e.target.value})}
                            required 
                        />
                    </div>
                    <button type="submit" className="w-full mt-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold py-3.5 px-4 rounded-xl shadow-md hover:shadow-lg transform transition hover:-translate-y-0.5 active:translate-y-0 active:shadow-sm">
                        Synchronize Balance
                    </button>
                    {status && <p className={`text-center text-sm font-medium mt-3 ${status.startsWith('Error') ? 'text-rose-500' : 'text-emerald-500'}`}>{status}</p>}
                </form>
            </div>
            <p className="text-xs text-gray-400 text-center mt-6 tracking-wide">Enter the actual cash/balance you have in the morning to auto-reconcile with the Database.</p>
        </div>
    );
};

export default DailyInput;
