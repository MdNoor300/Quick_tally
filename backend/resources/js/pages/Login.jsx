import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../components/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const from = location.state?.from?.pathname || '/dashboard';

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // 1. Fetch CSRF Cookie first
            await api.get('/sanctum/csrf-cookie');

            // 2. Attempt Login
            const response = await api.post('/login', {
                email,
                password,
            });

            // 3. Fetch user details to set context
            const userResponse = await api.get('/api/user');
            login(userResponse.data);

            // 4. Redirect
            navigate(from, { replace: true });

        } catch (err) {
            if (err.response?.status === 422) {
                setError('Invalid credentials or validation failed.');
            } else {
                setError('A server error occurred. Please try again.');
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
                       Shanon Group Daily Ledger
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-500 font-medium">
                        Login to access your wallets
                    </p>
                </div>
                
                <form className="mt-8 space-y-6" onSubmit={handleLogin}>
                    {error && (
                        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-md">
                            <p className="text-sm text-rose-700 font-medium">{error}</p>
                        </div>
                    )}
                    
                    <div className="-space-y-px rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
                        <div>
                            <label htmlFor="email-address" className="sr-only">Email address</label>
                            <input
                                id="email-address"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                className="relative block w-full border-0 py-4 px-4 text-gray-900 placeholder-gray-400 focus:z-10 focus:ring-2 focus:ring-indigo-500 sm:text-sm bg-transparent"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="border-t border-gray-200">
                            <label htmlFor="password" className="sr-only">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                className="relative block w-full border-0 py-4 px-4 text-gray-900 placeholder-gray-400 focus:z-10 focus:ring-2 focus:ring-indigo-500 sm:text-sm bg-transparent"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`group relative flex w-full justify-center rounded-xl border border-transparent bg-gradient-to-r from-indigo-600 to-blue-600 py-3.5 px-4 text-sm font-bold text-white hover:from-indigo-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 shadow-md transition-all ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-0.5 active:translate-y-0'}`}
                        >
                            {loading ? 'Signing in...' : 'Login'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
