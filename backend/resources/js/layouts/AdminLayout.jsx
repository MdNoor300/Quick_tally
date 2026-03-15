import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { LayoutDashboard, LogOut, ReceiptText, ListTree, UserCog, LineChart, Menu, X, Landmark, ClipboardList, BookOpen, Home, CreditCard, History, PieChart, Settings } from 'lucide-react';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [currentTime, setCurrentTime] = useState(new Date());
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    // Close profile dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isProfileOpen && !event.target.closest('.profile-dropdown-trigger')) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isProfileOpen]);

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Daily Ledger', path: '/daily-ledger', icon: ReceiptText },
        { name: 'Transaction History', path: '/transactions', icon: ClipboardList },
        { name: 'Accounts', path: '/accounts', icon: Landmark },
        { name: 'Category Management', path: '/categories', icon: ListTree },
        { name: 'Category Ledger', path: '/category-ledger', icon: BookOpen },
        { name: 'Master Report', path: '/master-report', icon: LineChart },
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
                        <div className="relative profile-dropdown-trigger">
                            <button 
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-3 p-1 rounded-full hover:bg-slate-50 transition-colors"
                            >
                                <div className="hidden md:block text-right">
                                    <p className="text-sm font-bold text-slate-700">{user?.name || 'Administrator'}</p>
                                </div>
                                <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shadow-inner overflow-hidden cursor-pointer hover:bg-slate-200 transition-colors">
                                    <UserCog className="w-5 h-5" />
                                </div>
                            </button>

                            {/* Profile Dropdown Menu */}
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-rose-600 hover:bg-rose-50 transition-colors w-full text-left"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Independently Scrolling Content */}
                <main className="flex-1 overflow-y-auto print:overflow-visible p-4 md:p-6 lg:p-8 bg-slate-50 print:bg-white print:p-0 pb-24 md:pb-0">
                    <div className="mx-auto max-w-7xl animate-fade-in pb-12">
                        <Outlet />
                    </div>
                </main>

                {/* Floating 3D Mobile Navigation Bar */}
                <nav className="print:hidden flex md:hidden fixed bottom-4 left-4 right-4 h-20 bg-white/95 backdrop-blur-lg border border-slate-200 z-[60] justify-around items-center px-2 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)]">
                    <NavLink to="/dashboard" className={({isActive}) => `flex flex-col items-center justify-center w-full h-14 gap-1 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) rounded-xl ${isActive ? 'bg-blue-50/80 translate-y-[-2px]' : ''}`}>
                        {({isActive}) => (
                            <>
                                <Home className={`w-6 h-6 transition-all duration-500 ${isActive ? 'text-blue-600 drop-shadow-[0_0_8px_rgba(37,99,235,0.5)] scale-110' : 'text-slate-400'}`} />
                                <span className={`${isActive ? 'text-blue-700 font-black' : 'text-slate-400 font-bold'} text-[9px] uppercase tracking-[0.05em] transition-colors`}>Home</span>
                            </>
                        )}
                    </NavLink>
                    
                    <NavLink to="/daily-ledger" className={({isActive}) => `flex flex-col items-center justify-center w-full h-14 gap-1 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) rounded-xl ${isActive ? 'bg-blue-50/80 translate-y-[-2px]' : ''}`}>
                        {({isActive}) => (
                            <>
                                <CreditCard className={`w-6 h-6 transition-all duration-500 ${isActive ? 'text-blue-600 drop-shadow-[0_0_8px_rgba(37,99,235,0.5)] scale-110' : 'text-slate-400'}`} />
                                <span className={`${isActive ? 'text-blue-700 font-black' : 'text-slate-400 font-bold'} text-[9px] uppercase tracking-[0.05em] transition-colors`}>Ledger</span>
                            </>
                        )}
                    </NavLink>
                    
                    <NavLink to="/transactions" className={({isActive}) => `flex flex-col items-center justify-center w-full h-14 gap-1 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) rounded-xl ${isActive ? 'bg-blue-50/80 translate-y-[-2px]' : ''}`}>
                        {({isActive}) => (
                            <>
                                <History className={`w-6 h-6 transition-all duration-500 ${isActive ? 'text-blue-600 drop-shadow-[0_0_8px_rgba(37,99,235,0.5)] scale-110' : 'text-slate-400'}`} />
                                <span className={`${isActive ? 'text-blue-700 font-black' : 'text-slate-400 font-bold'} text-[9px] uppercase tracking-[0.05em] transition-colors`}>History</span>
                            </>
                        )}
                    </NavLink>
                    
                    <NavLink to="/master-report" className={({isActive}) => `flex flex-col items-center justify-center w-full h-14 gap-1 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) rounded-xl ${isActive ? 'bg-blue-50/80 translate-y-[-2px]' : ''}`}>
                        {({isActive}) => (
                            <>
                                <PieChart className={`w-6 h-6 transition-all duration-500 ${isActive ? 'text-blue-600 drop-shadow-[0_0_8px_rgba(37,99,235,0.5)] scale-110' : 'text-slate-400'}`} />
                                <span className={`${isActive ? 'text-blue-700 font-black' : 'text-slate-400 font-bold'} text-[9px] uppercase tracking-[0.05em] transition-colors`}>Reports</span>
                            </>
                        )}
                    </NavLink>
                    
                    <NavLink to="/profile-settings" className={({isActive}) => `flex flex-col items-center justify-center w-full h-14 gap-1 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) rounded-xl ${isActive ? 'bg-blue-50/80 translate-y-[-2px]' : ''}`}>
                        {({isActive}) => (
                            <>
                                <Settings className={`w-6 h-6 transition-all duration-500 ${isActive ? 'text-blue-600 drop-shadow-[0_0_8px_rgba(37,99,235,0.5)] scale-110' : 'text-slate-400'}`} />
                                <span className={`${isActive ? 'text-blue-700 font-black' : 'text-slate-400 font-bold'} text-[9px] uppercase tracking-[0.05em] transition-colors`}>Profile</span>
                            </>
                        )}
                    </NavLink>
                </nav>
            </div>
        </div>
    );
};

export default AdminLayout;
