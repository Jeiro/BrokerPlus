import React, { useContext } from 'react';
import { Wallet, TrendingUp, TrendingDown, PieChart, Activity, DollarSign } from 'lucide-react';
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import Navbar from '../shared/Navbar';
import { useAuth } from '../../hooks/useAuth';
import { usePrices } from '../../hooks/usePrices';
import LoadingSkeleton from '../shared/LoadingSkeleton';

const Portfolio = () => {
  const { currentUser } = useAuth();
  const { cryptoPrices, loading } = usePrices();

  const calculateAssetValue = (currency, amount) => {
    if (!cryptoPrices[currency]) return currency === 'USDT' || currency === 'USD' ? amount : 0;
    return amount * cryptoPrices[currency].price;
  };

  const calculateTotalValue = () => {
    if (!currentUser) return 0;

    let total = 0;
    total += calculateAssetValue('BTC', currentUser.balance.BTC || 0);
    total += calculateAssetValue('ETH', currentUser.balance.ETH || 0);
    total += currentUser.balance.USDT || 0;
    total += currentUser.balance.USD || 0;

    return total;
  };

  const totalValue = calculateTotalValue();

  const assets = [
    {
      name: 'Bitcoin',
      symbol: 'BTC',
      balance: currentUser?.balance.BTC || 0,
      value: calculateAssetValue('BTC', currentUser?.balance.BTC || 0),
      color: '#F7931A',
      bgColor: 'bg-orange-100',
      textColor: 'text-orange-600'
    },
    {
      name: 'Ethereum',
      symbol: 'ETH',
      balance: currentUser?.balance.ETH || 0,
      value: calculateAssetValue('ETH', currentUser?.balance.ETH || 0),
      color: '#627EEA',
      bgColor: 'bg-indigo-100',
      textColor: 'text-indigo-600'
    },
    {
      name: 'Tether',
      symbol: 'USDT',
      balance: currentUser?.balance.USDT || 0,
      value: currentUser?.balance.USDT || 0,
      color: '#26A17B',
      bgColor: 'bg-emerald-100',
      textColor: 'text-emerald-600'
    },
    {
      name: 'USD',
      symbol: 'USD',
      balance: currentUser?.balance.USD || 0,
      value: currentUser?.balance.USD || 0,
      color: '#85bb65',
      bgColor: 'bg-green-100',
      textColor: 'text-green-600'
    }
  ].filter(asset => asset.value > 0);

  const getPercentage = (value) => {
    if (totalValue === 0) return 0;
    return ((value / totalValue) * 100).toFixed(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Portfolio</h1>
          <p className="text-gray-600 mt-2">Detailed breakdown of your asset allocation</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main Portfolio Summary */}
          <div className="lg:col-span-2 space-y-6">

            {/* Total Balance Card */}
            <div className="card bg-gradient-to-r from-primary-600 to-primary-800 text-white border-none shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/10 rounded-xl">
                  <Wallet className="w-8 h-8 text-white" />
                </div>
                <div className="px-3 py-1 bg-white/10 rounded-lg text-sm font-medium border border-white/10">
                  Total Balance
                </div>
              </div>
              <div className="mb-6">
                <h2 className="text-5xl font-bold tracking-tight mb-2">
                  ${loading ? '...' : totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
                <div className="flex items-center space-x-2 text-primary-100">
                  <TrendingUp className="w-5 h-5" />
                  <span className="font-medium">All Assets Calculated</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-white/10">
                <div>
                  <p className="text-primary-200 text-xs uppercase tracking-wider mb-1">Today's PNL</p>
                  <p className="text-xl font-bold text-green-300">+$0.00 (0%)</p>
                </div>
                <div>
                  <p className="text-primary-200 text-xs uppercase tracking-wider mb-1">Asset Count</p>
                  <p className="text-xl font-bold">{assets.length}</p>
                </div>
              </div>
            </div>

            {/* Assets List */}
            <div className="card shadow-md bg-white border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Your Assets</h3>
              {loading ? (
                <LoadingSkeleton type="table-row" count={3} />
              ) : assets.length > 0 ? (
                <div className="space-y-4">
                  {assets.map((asset) => (
                    <div key={asset.symbol} className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors border border-gray-100 group">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 ${asset.bgColor} rounded-full flex items-center justify-center text-xl font-bold ${asset.textColor} group-hover:scale-110 transition-transform`}>
                          {asset.symbol[0]}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">{asset.name}</h4>
                          <p className="text-sm text-gray-500">{asset.symbol}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-bold text-gray-900 text-lg">
                          ${asset.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        <div className="flex items-center justify-end space-x-2">
                          <span className="text-sm text-gray-500">
                            {asset.balance.toLocaleString()} {asset.symbol}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-xs font-medium text-gray-600">
                            {getPercentage(asset.value)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-gray-500">You don't hold any assets yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Allocation Chart */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card shadow-md bg-white border border-gray-100 h-full">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Allocation</h3>

              <div className="h-64 w-full">
                {loading ? (
                  <LoadingSkeleton type="circle" className="w-48 h-48 mx-auto" />
                ) : assets.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={assets}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {assets.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => `$${value.toLocaleString()}`}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                    </RechartsPie>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full bg-gray-50 rounded-full w-64 h-64 mx-auto">
                    <PieChart className="w-12 h-12 text-gray-300" />
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-3">
                {assets.map((asset) => (
                  <div key={asset.symbol} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: asset.color }}></div>
                      <span className="text-gray-600">{asset.name}</span>
                    </div>
                    <span className="font-medium text-gray-900">{getPercentage(asset.value)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Portfolio;