import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './components/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Dashboard from './pages/Dashboard';
import DailyInput from './pages/DailyInput';
import TransactionForm from './pages/TransactionForm';
import Reports from './pages/Reports';
import Login from './pages/Login';
import BottomNavigation from './components/BottomNavigation';

// The Layout that contains the Bottom Navigation
// We only want this to show when the user is authenticated.
const MobileFirstLayout = () => {
  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900 pb-16 font-sans">
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 shadow-md sticky top-0 z-10 flex justify-center items-center relative">
        <h1 className="text-xl font-bold tracking-wide">Daily Ledger</h1>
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
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/daily-input" element={<DailyInput />} />
                <Route path="/transaction" element={<TransactionForm />} />
                <Route path="/reports" element={<Reports />} />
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
