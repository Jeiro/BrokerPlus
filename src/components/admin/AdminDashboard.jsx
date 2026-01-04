import React, { useContext } from 'react';
import { Users, ArrowDownRight, ArrowUpRight, TrendingUp, Clock } from 'lucide-react';
import Navbar from '../shared/Navbar';
import { DataContext } from '../../context/DataContext';
import { TRANSACTION_STATUS } from '../../utils/constants';
import StatusBadge from '../shared/StatusBadge';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const { deposits, withdrawals, trades, users } = useContext(DataContext);

  // Calculate stats
  const pendingDeposits = deposits.filter(d => d.status === TRANSACTION_STATUS.PENDING).length;
  const pendingWithdrawals = withdrawals.filter(w => w.status === TRANSACTION_STATUS.PENDING).length;
  const pendingTrades = trades.filter(t => t.status === TRANSACTION_STATUS.PENDING).length;
  const totalUsers = users.filter(u => u.role === 'user').length;

  // Recent activity
  const recentActivity = [
    ...deposits.slice(-5).map(d => ({ ...d, type: 'deposit' })),
    ...withdrawals.slice(-5).map(w => ({ ...w, type: 'withdrawal' })),
    ...trades.slice(-5).map(t => ({ ...t, type: 'trade' }))
  ]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 10);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage all user transactions and activities</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Pending Deposits */}
          <Link to="/admin/deposits" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600">Pending Deposits</h3>
              <ArrowDownRight className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{pendingDeposits}</p>
            <p className="text-sm text-green-600 mt-2">
              {deposits.length} total deposits
            </p>
          </Link>

          {/* Pending Withdrawals */}
          <Link to="/admin/withdrawals" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600">Pending Withdrawals</h3>
              <ArrowUpRight className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{pendingWithdrawals}</p>
            <p className="text-sm text-blue-600 mt-2">
              {withdrawals.length} total withdrawals
            </p>
          </Link>

          {/* Pending Trades */}
          <Link to="/admin/trades" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600">Pending Trades</h3>
              <TrendingUp className="w-5 h-5 text-primary-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{pendingTrades}</p>
            <p className="text-sm text-primary-600 mt-2">
              {trades.length} total trades
            </p>
          </Link>

          {/* Total Users */}
          <Link to="/admin/users" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600">Total Users</h3>
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalUsers}</p>
            <p className="text-sm text-purple-600 mt-2">
              Active accounts
            </p>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/admin/deposits"
              className="p-4 border-2 border-green-200 rounded-lg hover:border-green-400 hover:bg-green-50 transition-colors"
            >
              <h3 className="font-semibold text-green-900 mb-2">Review Deposits</h3>
              <p className="text-sm text-green-700">Approve or reject pending deposit requests</p>
            </Link>
            <Link
              to="/admin/withdrawals"
              className="p-4 border-2 border-blue-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors"
            >
              <h3 className="font-semibold text-blue-900 mb-2">Process Withdrawals</h3>
              <p className="text-sm text-blue-700">Approve or reject withdrawal requests</p>
            </Link>
            <Link
              to="/admin/trades"
              className="p-4 border-2 border-primary-200 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition-colors"
            >
              <h3 className="font-semibold text-primary-900 mb-2">Execute Trades</h3>
              <p className="text-sm text-primary-700">Execute or reject pending trades</p>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>

          {recentActivity.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No recent activity</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentActivity.map((activity) => (
                    <tr key={activity.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">{activity.userName}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="capitalize text-sm text-gray-900">{activity.type}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-semibold text-gray-900">
                          {activity.amount} {activity.currency || activity.pair}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={activity.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(activity.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;