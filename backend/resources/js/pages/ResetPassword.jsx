import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

const ResetPassword = () => {
    const { token } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const emailParam = searchParams.get('email');
        if (emailParam) {
            setEmail(emailParam);
        }
    }, [searchParams]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setStatus('');

        if (password !== passwordConfirmation) {
            setError("Passwords do not match.");
            setLoading(false);
            return;
        }

        try {
            await api.get('/sanctum/csrf-cookie');
            const response = await api.post('/reset-password', {
                token,
                email,
                password,
                password_confirmation: passwordConfirmation,
            });

            setStatus(response.data.message || 'Password has been safely reset.');
            setTimeout(() => {
                navigate('/');
            }, 3000);

        } catch (err) {
            if (err.response?.status === 422) {
                setError(err.response.data.message || 'Validation failed. The reset token might be invalid or expired.');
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
                        Reset Password
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-500 font-medium">
                        Create a new password for your account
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
                                readOnly
                                className="relative block w-full border-0 py-4 px-4 text-gray-500 bg-gray-50 sm:text-sm focus:ring-0 focus:outline-none cursor-not-allowed"
                                placeholder="Email address"
                                value={email}
                            />
                        </div>

                        <div className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white transition-colors focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                            <label htmlFor="password" className="sr-only">New Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="relative block w-full border-0 py-4 px-4 text-gray-900 placeholder-gray-400 bg-transparent sm:text-sm focus:ring-0 focus:outline-none"
                                placeholder="New Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <div className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white transition-colors focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                            <label htmlFor="password-confirm" className="sr-only">Confirm Password</label>
                            <input
                                id="password-confirm"
                                name="password_confirmation"
                                type="password"
                                required
                                className="relative block w-full border-0 py-4 px-4 text-gray-900 placeholder-gray-400 bg-transparent sm:text-sm focus:ring-0 focus:outline-none"
                                placeholder="Confirm Password"
                                value={passwordConfirmation}
                                onChange={(e) => setPasswordConfirmation(e.target.value)}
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
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;
