import React, { useState } from 'react';
import { useAuth } from '../components/AuthContext';
import { UserCog, Lock, Save, ShieldCheck, Eye, EyeOff, LogOut } from 'lucide-react';
import api from '../api/axios';

const ProfileSettings = () => {
    const { user, logout } = useAuth();
    
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ text: '', type: '' });

        try {
            const data = { name };
            if (password) {
                if (password !== passwordConfirmation) {
                    setMessage({ text: "Passwords do not match.", type: 'error' });
                    setLoading(false);
                    return;
                }
                data.password = password;
                data.password_confirmation = passwordConfirmation;
            }

            await api.patch('/api/admin/profile', data);
            
            setMessage({ text: "Profile updated successfully.", type: 'success' });
            setPassword('');
            setPasswordConfirmation('');
        } catch (error) {
            setMessage({ text: error.response?.data?.message || "Failed to update profile.", type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Profile Settings</h2>
                        <p className="text-sm text-slate-500 mt-1">Manage your administrative details and security credentials.</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 overflow-hidden">
                <div className="p-6 sm:p-8">
                    {message.text && (
                        <div className={`p-4 rounded-lg mb-6 text-sm font-semibold flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                            {message.type === 'success' ? <ShieldCheck className="w-5 h-5" /> : null}
                            {message.text}
                        </div>
                    )}
                    
                    <form onSubmit={handleUpdate} className="space-y-6">
                        <div className="space-y-4 pb-6 border-b border-slate-100">
                            <h3 className="font-bold text-slate-700 text-sm flex items-center gap-2">
                                <UserCog className="w-4 h-4 text-blue-500" />
                                Personal Information
                            </h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Full Name</label>
                                    <input 
                                        type="text" 
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Email Address</label>
                                    <input 
                                        type="email" 
                                        value={email}
                                        disabled
                                        readOnly
                                        className="w-full bg-slate-100 border border-slate-200 text-slate-500 text-sm rounded-lg cursor-not-allowed px-4 py-2.5 outline-none transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 pb-2">
                            <h3 className="font-bold text-slate-700 text-sm flex items-center gap-2">
                                <Lock className="w-4 h-4 text-rose-500" />
                                Update Password
                            </h3>
                            <p className="text-xs text-slate-500 mb-2">Leave these fields blank if you do not wish to change your password.</p>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5 focus-within:relative z-10">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">New Password</label>
                                    <div className="relative">
                                        <input 
                                            type={showNewPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 pr-10 outline-none transition-colors"
                                        />
                                        <button 
                                            type="button" 
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                                        >
                                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-1.5 focus-within:relative z-10">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Confirm Password</label>
                                    <div className="relative">
                                        <input 
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={passwordConfirmation}
                                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 pr-10 outline-none transition-colors"
                                        />
                                        <button 
                                            type="button" 
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                                        >
                                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100 flex justify-end">
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md flex items-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4" />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProfileSettings;
