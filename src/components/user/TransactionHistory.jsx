import React, { useContext, useState } from 'react';
import { Clock, Filter, Search, ArrowDownRight, ArrowUpRight, Check, ArrowRightLeft } from 'lucide-react';
import Navbar from '../shared/Navbar';
import { DataContext } from '../../context/DataContext';
import StatusBadge from '../shared/StatusBadge';

const TransactionHistory = () => {
  const { deposits, withdrawals, trades } = useContext(DataContext);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const allTransactions = [
    ...deposits.map(d => ({ ...d, type: 'deposit', date: new Date(d.created_at) })),
    ...withdrawals.map(w => ({ ...w, type: 'withdrawal', date: new Date(w.created_at) })),
    ...trades.map(t => ({ ...t, type: 'trade', date: new Date(t.created_at) }))
  ].sort((a, b) => b.date - a.date);

  const filteredTransactions = allTransactions.filter(t => {
    const matchesFilter = filter === 'all' || t.type === filter;
    const matchesSearch =
      t.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.currency?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.pair?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Transaction History</h1>
          <p className="text-gray-600 mt-2">View and track all your financial activities</p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col md:flex-row justify-between items-center gap-4">

          {/* Filter Tabs */}
          <div className="flex bg-gray-100 p-1 rounded-lg">
            {['all', 'deposit', 'withdrawal', 'trade'].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${filter === type
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                  }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}s
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No transactions found</h3>
              <p className="text-gray-500">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Asset/Pair</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${tx.type === 'deposit' ? 'bg-green-100 text-green-600' :
                            tx.type === 'withdrawal' ? 'bg-red-100 text-red-600' :
                              'bg-blue-100 text-blue-600'
                            }`}>
                            {tx.type === 'deposit' ? <ArrowDownRight className="w-4 h-4" /> :
                              tx.type === 'withdrawal' ? <ArrowUpRight className="w-4 h-4" /> :
                                <ArrowRightLeft className="w-4 h-4" />}
                          </div>
                          <span className="font-medium text-gray-900 capitalize">{tx.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded">
                          {tx.currency || tx.pair || '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-bold ${tx.type === 'deposit' ? 'text-green-600' :
                          tx.type === 'withdrawal' ? 'text-red-600' : 'text-gray-900'
                          }`}>
                          {tx.type === 'deposit' ? '+' : tx.type === 'withdrawal' ? '-' : ''}
                          {tx.amount}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {tx.date.toLocaleDateString()} <span className="text-gray-400">{tx.date.toLocaleTimeString()}</span>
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

export default TransactionHistory;