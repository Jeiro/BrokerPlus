import React, { useContext, useState } from 'react';
import { TrendingUp, Check, X, Eye, Activity } from 'lucide-react';
import Navbar from '../shared/Navbar';
import { DataContext } from '../../context/DataContext';
import { TRANSACTION_STATUS } from '../../utils/constants';
import StatusBadge from '../shared/StatusBadge';

const PendingTrades = () => {
  const { trades, executeTrade, rejectTrade } = useContext(DataContext);
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [adminNote, setAdminNote] = useState('');
  const [processing, setProcessing] = useState(false);

  const pendingTrades = trades.filter(t => t.status === TRANSACTION_STATUS.PENDING);

  const handleExecute = async (tradeId) => {
    setProcessing(true);
    setTimeout(() => {
      const result = executeTrade(tradeId, adminNote);
      if (result.success) {
        setSelectedTrade(null);
        setAdminNote('');
      } else {
        alert(result.message);
      }
      setProcessing(false);
    }, 500);
  };

  const handleReject = async (tradeId) => {
    if (!adminNote.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    setProcessing(true);
    setTimeout(() => {
      const result = rejectTrade(tradeId, adminNote);
      if (result.success) {
        setSelectedTrade(null);
        setAdminNote('');
      } else {
        alert(result.message);
      }
      setProcessing(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <TrendingUp className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Pending Trades</h1>
          </div>
          <p className="text-gray-600">Execute or reject user trade requests</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List */}
          <div className="lg:col-span-2 space-y-4">
            {pendingTrades.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
                <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No pending trades found</p>
              </div>
            ) : (
              pendingTrades.map((trade) => (
                <div
                  key={trade.id}
                  className={`bg-white rounded-xl shadow-sm p-6 cursor-pointer border transition-all ${selectedTrade?.id === trade.id
                      ? 'border-primary-500 ring-2 ring-primary-100'
                      : 'border-gray-100 hover:border-primary-200 hover:shadow-md'
                    }`}
                  onClick={() => setSelectedTrade(trade)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{trade.userName}</h3>
                        <StatusBadge status={trade.status} />
                      </div>
                      <div className="flex items-center space-x-2 text-sm mb-3">
                        <span className={`font-bold px-2 py-0.5 rounded ${trade.type === 'buy' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {trade.type.toUpperCase()}
                        </span>
                        <span className="font-medium text-gray-700">{trade.pair}</span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>Amount: <span className="font-medium text-gray-900">{trade.amount}</span></span>
                        <span>Total: <span className="font-medium text-gray-900">${trade.total}</span></span>
                      </div>
                    </div>
                    <div className={`p-2 rounded-full ${selectedTrade?.id === trade.id ? 'bg-primary-50 text-primary-600' : 'bg-gray-50 text-gray-400'}`}>
                      <Eye className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 sticky top-24">
              {selectedTrade ? (
                <div className="animate-fadeIn">
                  <h2 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">
                    Trade Execution
                  </h2>

                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase">User</label>
                      <p className="font-medium text-gray-900">{selectedTrade.userName}</p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-500">Action</span>
                        <span className={`font-bold ${selectedTrade.type === 'buy' ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedTrade.type.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-500">Pair</span>
                        <span className="font-bold text-gray-900">{selectedTrade.pair}</span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-500">Entry Price</span>
                        <span className="font-bold text-gray-900">${selectedTrade.price}</span>
                      </div>
                      <div className="flex justify-between items-center border-t border-gray-200 pt-2 mt-2">
                        <span className="text-sm font-semibold text-gray-700">Total Value</span>
                        <span className="font-bold text-primary-700">${selectedTrade.total}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase">Request Date</label>
                      <p className="text-sm text-gray-700">
                        {new Date(selectedTrade.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Admin Note
                    </label>
                    <textarea
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      rows="3"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                      placeholder="Execution details..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleExecute(selectedTrade.id)}
                      disabled={processing}
                      className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 font-medium"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Execute
                    </button>

                    <button
                      onClick={() => handleReject(selectedTrade.id)}
                      disabled={processing}
                      className="flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 font-medium"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Reject
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Eye className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-gray-500 font-medium">Select a trade to execute</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PendingTrades;
