import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './components/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminLayout from './layouts/AdminLayout';

// Admin Pages
import Dashboard from './pages/Dashboard';
import AccountsIndex from './pages/Accounts/Index';
import CategoriesIndex from './pages/Categories/Index';
import DailyLedger from './pages/DailyLedger';
import TransactionsIndex from './pages/Transactions/Index';
import LedgerReports from './pages/LedgerReports';
import CategoryLedger from './pages/CategoryLedger';
import MasterReport from './pages/MasterReport';
import ProfileSettings from './pages/ProfileSettings';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Logic Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Protected ERP Admin Layout */}
          <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            {/* Fallback routing */}
            <Route path="/worksheet" element={<Navigate to="/dashboard" replace />} />

            {/* Main Sidebar Routes */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/accounts" element={<AccountsIndex />} />
            <Route path="/categories" element={<CategoriesIndex />} />
            <Route path="/daily-ledger" element={<DailyLedger />} />
            <Route path="/transactions" element={<TransactionsIndex />} />
            <Route path="/category-ledger" element={<CategoryLedger />} />
            <Route path="/master-report"   element={<MasterReport />} />
            <Route path="/ledger-reports" element={<LedgerReports />} />
            <Route path="/profile-settings" element={<ProfileSettings />} />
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
