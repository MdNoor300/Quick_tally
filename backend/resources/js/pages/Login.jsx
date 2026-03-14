import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../components/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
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

                    <div className="space-y-4">
                        {/* Email Field */}
                        <div className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white transition-colors focus-within:border-green-500 focus-within:ring-1 focus-within:ring-green-500">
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

                        {/* Password Field - FIXED: Now has its own container and green focus logic */}
                        <div className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white transition-colors focus-within:border-green-500 focus-within:ring-1 focus-within:ring-green-500 relative">
                            <label htmlFor="password" className="sr-only">Password</label>
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                required
                                className="relative block w-full border-0 py-4 px-4 pr-12 text-gray-900 placeholder-gray-400 bg-transparent sm:text-sm focus:ring-0 focus:outline-none"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button 
                                type="button" 
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-end">
                        <div className="text-sm">
                            <Link to="/forgot-password" className="font-bold text-indigo-600 hover:text-indigo-500 transition-colors">
                                Forgot your password?
                            </Link>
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
