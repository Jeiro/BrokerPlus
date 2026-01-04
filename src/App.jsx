import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

// Auth Components
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ProtectedRoute from './components/auth/ProtectedRoute';

// User Components
import Dashboard from './components/user/Dashboard';
import Deposit from './components/user/Deposit';
import Withdraw from './components/user/Withdraw';
import Trade from './components/user/Trade';
import Portfolio from './components/user/Portfolio';
import TransactionHistory from './components/user/TransactionHistory';

// Admin Components
import AdminDashboard from './components/admin/AdminDashboard';
import PendingDeposits from './components/admin/PendingDeposits';
import PendingWithdrawals from './components/admin/PendingWithdrawals';
import PendingTrades from './components/admin/PendingTrades';
import UserManagement from './components/admin/UserManagement';

// Shared Components
import LiveChat from './components/shared/LiveChat';
import ErrorBoundary from './components/shared/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <DataProvider>
            <div className="min-h-screen bg-gray-50">
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* User Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/deposit"
                  element={
                    <ProtectedRoute>
                      <Deposit />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/withdraw"
                  element={
                    <ProtectedRoute>
                      <Withdraw />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/trade"
                  element={
                    <ProtectedRoute>
                      <Trade />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portfolio"
                  element={
                    <ProtectedRoute>
                      <Portfolio />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/history"
                  element={
                    <ProtectedRoute>
                      <TransactionHistory />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute adminOnly>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/deposits"
                  element={
                    <ProtectedRoute adminOnly>
                      <PendingDeposits />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/withdrawals"
                  element={
                    <ProtectedRoute adminOnly>
                      <PendingWithdrawals />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/trades"
                  element={
                    <ProtectedRoute adminOnly>
                      <PendingTrades />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute adminOnly>
                      <UserManagement />
                    </ProtectedRoute>
                  }
                />

                {/* Default Route */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>

              {/* Live Chat Widget - Available on all pages after login */}
              <LiveChat />
            </div>
          </DataProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;