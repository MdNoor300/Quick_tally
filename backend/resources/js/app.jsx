import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { AuthProvider } from './components/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import DailyWorksheet from './pages/DailyWorksheet';
import WalletTracker from './pages/WalletTracker';
import CategoryLedger from './pages/CategoryLedger';
import Profile from './pages/Profile';
import Reports from './pages/Reports';
import Login from './pages/Login';
import BottomNavigation from './components/BottomNavigation';
import { Link, useLocation } from 'react-router-dom';

// The Layout that contains the Bottom Navigation
// We only want this to show when the user is authenticated.
const MobileFirstLayout = () => {
  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900 pb-16 font-sans">
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 shadow-md sticky top-0 z-10 flex justify-between items-center relative gap-2">
        <Link to="/profile" className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 backdrop-blur text-sm focus:outline-none transition-transform active:scale-95 shadow-sm text-lg">
          ⚙️
        </Link>
        <h1 className="text-xl font-bold tracking-wide flex-1 text-center pr-8 truncate">Shanon Group Daily Ledger</h1>
      </header>
      
      <main className="flex-1 overflow-y-auto w-full max-w-md mx-auto p-4">
        <Outlet />
      </main>
      
      <BottomNavigation />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
        <Router>
          <Routes>
            {/* Public Login Route */}
            <Route path="/" element={<Login />} />

            {/* Protected Routes wrapped in Mobile Layout */}
            <Route element={<ProtectedRoute><MobileFirstLayout /></ProtectedRoute>}>
                <Route path="/dashboard" element={<Navigate to="/worksheet" replace />} />
                <Route path="/worksheet" element={<DailyWorksheet />} />
                <Route path="/tracker" element={<WalletTracker />} />
                <Route path="/ledger" element={<CategoryLedger />} />
                <Route path="/profile" element={<Profile />} />
            </Route>
          </Routes>
        </Router>
    </AuthProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
