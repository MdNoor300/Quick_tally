import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const TransactionForm = () => {
    const [sectors, setSectors] = useState([]);
    const [formData, setFormData] = useState({ 
        date: new Date().toISOString().split('T')[0], 
        credit_sector_id: '', 
        debit_sector_id: '', 
        amount: '', 
        description: '' 
    });
    const [status, setStatus] = useState('');

    useEffect(() => {
        api.get('/sectors?limit=100').then(res => {
            if (res.data.status) setSectors(res.data.data.docs);
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('Saving...');
        try {
            const res = await api.post('/transactions', formData);
            if (res.data.status) {
                setStatus('Transaction added successfully!');
                setFormData({ ...formData, amount: '', description: '' });
            } else {
                setStatus('Error: ' + res.data.message);
            }
        } catch (err) {
            setStatus('Server error occurred.');
        }
    };

    return (
        <div className="animate-fade-in-up pb-10">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-500 to-purple-600 mb-6">New Transaction</h2>
            
            <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                         <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Money Comes From (Source)</label>
                         <select 
                            className="w-full bg-slate-50 border border-slate-200 text-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-400 transition-all outline-none"
                            value={formData.credit_sector_id}
                            onChange={(e) => setFormData({...formData, credit_sector_id: e.target.value})}
                         >
                            <option value="">-- Virtual Cash / Equity (Default) --</option>
                            {sectors.map(s => <option key={s.id} value={s.id}>{s.name} ({s.type})</option>)}
                         </select>
                    </div>

                    <div className="flex justify-center -my-2 z-10 relative">
                        <div className="bg-purple-100 text-purple-600 rounded-full p-2 border-4 border-white shadow-sm">
                            <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                        </div>
                    </div>

                    <div>
                         <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Money Goes To (Destination)</label>
                         <select 
                            className="w-full bg-slate-50 border border-slate-200 text-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-400 transition-all outline-none"
                            value={formData.debit_sector_id}
                            onChange={(e) => setFormData({...formData, debit_sector_id: e.target.value})}
                         >
                            <option value="">-- Virtual Cash / Equity (Default) --</option>
                            {sectors.map(s => <option key={s.id} value={s.id}>{s.name} ({s.type})</option>)}
                         </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Amount</label>
                            <input 
                                type="number" step="any" required
                                className="w-full bg-slate-50 border border-slate-200 text-gray-900 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-400 outline-none transition-all font-mono"
                                placeholder="0.00"
                                value={formData.amount}
                                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Date</label>
                            <input 
                                type="date" required
                                className="w-full bg-slate-50 border border-slate-200 text-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-400 outline-none transition-all font-mono text-sm"
                                value={formData.date}
                                onChange={(e) => setFormData({...formData, date: e.target.value})}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Note / Description</label>
                        <textarea 
                            className="w-full bg-slate-50 border border-slate-200 text-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-400 outline-none transition-all resize-none"
                            rows="2" placeholder="e.g. Spent on lunch..."
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                        ></textarea>
                    </div>

                    <button type="submit" className="w-full mt-2 bg-gradient-to-r from-purple-600 to-rose-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-md hover:shadow-lg transform transition hover:-translate-y-0.5 active:translate-y-0 active:shadow-sm">
                        Record Transaction
                    </button>
                    {status && <p className="text-center text-sm font-medium mt-3 text-purple-600">{status}</p>}
                </form>
            </div>
        </div>
    );
};

export default TransactionForm;
