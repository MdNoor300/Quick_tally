import React, { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../components/AuthContext';

const Profile = () => {
    const { user } = useAuth();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError('');

        if (newPassword !== confirmPassword) {
            setError('New password and confirmation do not match.');
            setLoading(false);
            return;
        }

        try {
            const response = await api.post('/profile/change-password', {
                current_password: currentPassword,
                new_password: newPassword,
                new_password_confirmation: confirmPassword
            });

            setMessage(response.data.message || 'Password changed successfully!');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to change password. Please check your current password.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in-up">
            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 mb-6">Profile Settings</h2>
            
            <div className="mb-6 bg-gray-50 border border-gray-100 rounded-xl p-4 flex items-center shadow-inner">
                <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-500 flex items-center justify-center text-white text-lg font-bold shadow-md">
                    {user?.name?.charAt(0) || 'A'}
                </div>
                <div className="ml-4">
                    <p className="font-semibold text-gray-800">{user?.name || 'Admin User'}</p>
                    <p className="text-sm text-gray-500">{user?.email || 'admin@gmail.com'}</p>
                </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Change Password</h3>

                {message && <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm border border-emerald-100">{message}</div>}
                {error && <div className="p-3 bg-rose-50 text-rose-700 rounded-lg text-sm border border-rose-100">{error}</div>}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                    <input
                        type="password"
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50 text-sm"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                    <input
                        type="password"
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50 text-sm"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={6}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                    <input
                        type="password"
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-gray-50 text-sm"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={6}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-2.5 px-4 rounded-xl text-white font-medium bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md ${loading ? 'opacity-70' : 'hover:scale-[1.02]'} transition-all`}
                >
                    {loading ? 'Changing...' : 'Update Password'}
                </button>
            </form>
        </div>
    );
};

export default Profile;
