import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import DailyInput from './pages/DailyInput';
import TransactionForm from './pages/TransactionForm';
import Reports from './pages/Reports';
import BottomNavigation from './components/BottomNavigation';

function App() {
  return (
    <Router>
      <div className="flex flex-col h-screen bg-gray-50 text-gray-900 pb-16 font-sans">
        <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 shadow-md sticky top-0 z-10">
          <h1 className="text-xl font-bold text-center tracking-wide">Daily Ledger</h1>
        </header>
        
        <main className="flex-1 overflow-y-auto w-full max-w-md mx-auto p-4">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/daily-input" element={<DailyInput />} />
            <Route path="/transaction" element={<TransactionForm />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </main>
        
        <BottomNavigation />
      </div>
    </Router>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
