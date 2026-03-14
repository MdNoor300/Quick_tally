import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { LayoutDashboard, LogOut, ReceiptText, ListTree, UserCog, LineChart, Menu, X, Landmark, ClipboardList, BookOpen } from 'lucide-react';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [currentTime, setCurrentTime] = useState(new Date());
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Daily Ledger', path: '/daily-ledger', icon: ReceiptText },
        { name: 'Transaction History', path: '/transactions', icon: ClipboardList },
        { name: 'Accounts', path: '/accounts', icon: Landmark },
        { name: 'Category Management', path: '/categories', icon: ListTree },
        { name: 'Category Ledger', path: '/category-ledger', icon: BookOpen },
        { name: 'Master Report', path: '/master-report', icon: LineChart },

        { name: 'Ledger Reports', path: '/ledger-reports', icon: ClipboardList },
        { name: 'Profile Settings', path: '/profile-settings', icon: UserCog },
    ];

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

    const SidebarContent = () => (
        <>
            <div className="p-6 flex items-center justify-between">
                <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-3">
                    <div className="h-9 w-9 bg-blue-600 rounded-lg shadow-lg flex items-center justify-center text-white font-black text-sm">
                        SG
                    </div>
                    Shanon Group
                </h1>
                <button className="md:hidden text-slate-500 hover:text-slate-800" onClick={toggleMobileMenu}>
                    <X className="w-6 h-6" />
                </button>
            </div>

            <nav className="flex-1 px-4 space-y-1.5 mt-2 overflow-y-auto">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${isActive
                                    ? 'bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                                }`
                            }
                        >
                            <Icon className={`w-5 h-5 ${location.pathname === item.path ? 'text-blue-600' : 'text-slate-400'}`} />
                            {item.name}
                        </NavLink>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-100 mt-auto">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors duration-200"
                >
                    <LogOut className="w-5 h-5 text-slate-400" />
                    Secure Logout
                </button>
            </div>
        </>
    );

    return (
        <div className="flex flex-col md:flex-row h-screen print:h-auto w-full bg-slate-50 overflow-hidden print:overflow-visible font-sans">
            {/* Desktop Sidebar */}
            <aside className="no-print hidden md:flex flex-col w-64 bg-white border-r border-slate-200 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] z-20 shrink-0">
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm" onClick={toggleMobileMenu}>
                    <aside className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl flex flex-col z-50 transform transition-transform" onClick={e => e.stopPropagation()}>
                        <SidebarContent />
                    </aside>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex flex-col flex-1 h-full print:h-auto min-w-0 print:overflow-visible">
                {/* Top Header */}
                <header className="no-print h-16 bg-white shadow-[0_1px_2px_0_rgba(0,0,0,0.03)] border-b border-slate-100 flex items-center justify-between px-4 md:px-6 shrink-0 z-10">
                    <div className="flex items-center gap-4">
                        <button className="md:hidden text-slate-500 hover:text-slate-800 p-1" onClick={toggleMobileMenu}>
                            <Menu className="w-6 h-6" />
                        </button>
                        <h2 className="hidden sm:block text-slate-500 font-medium text-sm">
                            {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </h2>
                    </div>

                    <div className="flex items-center gap-4 border-l border-slate-100 pl-4 md:pl-6">
                        <div className="flex items-center gap-3">
                            <div className="hidden md:block text-right">
                                <p className="text-sm font-bold text-slate-700">{user?.name || 'Administrator'}</p>
                                <p className="text-xs text-slate-400">{user?.email || 'admin@example.com'}</p>
                            </div>
                            <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shadow-inner overflow-hidden cursor-pointer hover:bg-slate-200 transition-colors">
                                <UserCog className="w-5 h-5" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Independently Scrolling Content */}
                <main className="flex-1 overflow-y-auto print:overflow-visible p-4 md:p-6 lg:p-8 bg-slate-50 print:bg-white print:p-0">
                    <div className="mx-auto max-w-7xl animate-fade-in pb-12">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
