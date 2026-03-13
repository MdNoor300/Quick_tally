import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setStatus('');

        try {
            await api.get('/sanctum/csrf-cookie');
            const response = await api.post('/forgot-password', { email });
            setStatus(response.data.message || 'Password reset link sent to your email.');
            setEmail('');
        } catch (err) {
            if (err.response?.status === 422) {
                setError(err.response.data.message || 'Validation failed. Please check the email.');
            } else {
                setError('A server error occurred. Please try again later.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-gray-50 px-4 sm:px-6 lg:px-8 font-sans animate-fade-in pb-16">
            <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
                <div>
                    <div className="mx-auto h-16 w-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl shadow-lg flex items-center justify-center transform rotate-3">
                        <span className="text-3xl font-extrabold text-white transform -rotate-3">SG</span>
                    </div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-gray-900 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-500">
                        Forgot Password
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-500 font-medium">
                        Enter your email to receive a password reset link
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {error && (
                        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-md">
                            <p className="text-sm text-rose-700 font-medium">{error}</p>
                        </div>
                    )}

                    {status && (
                        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-md">
                            <p className="text-sm text-emerald-700 font-medium">{status}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white transition-colors focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                            <label htmlFor="email-address" className="sr-only">Email address</label>
                            <input
                                id="email-address"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                className="relative block w-full border-0 py-4 px-4 text-gray-900 placeholder-gray-400 bg-transparent sm:text-sm focus:ring-0 focus:outline-none"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="text-sm">
                            <Link to="/" className="font-bold text-slate-500 hover:text-indigo-600 transition-colors">
                                &larr; Back to login
                            </Link>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`group relative flex w-full justify-center rounded-xl border border-transparent bg-gradient-to-r from-indigo-600 to-blue-600 py-3.5 px-4 text-sm font-bold text-white hover:from-indigo-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 shadow-md transition-all ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-0.5 active:translate-y-0'}`}
                        >
                            {loading ? 'Sending link...' : 'Send Reset Link'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ForgotPassword;
