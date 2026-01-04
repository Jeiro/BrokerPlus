import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Clock, CheckCircle, XCircle, DollarSign, Activity, PieChart, ArrowRight } from 'lucide-react';
import Navbar from '../shared/Navbar';
import { DataContext } from '../../context/DataContext';
import { AuthContext } from '../../context/AuthContext';
import { getCryptoPrices, getCryptoChartData } from '../../services/cryptoService';
import LoadingSkeleton from '../shared/LoadingSkeleton';
import PriceChart from '../shared/PriceChart';

const Dashboard = () => {
  const { deposits, withdrawals, trades } = useContext(DataContext);
  const { currentUser } = useContext(AuthContext);
  const [cryptoPrices, setCryptoPrices] = useState(null);
  const [btcHistory, setBtcHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    const fetchData = async () => {
      try {
        const [prices, history] = await Promise.all([
          getCryptoPrices(['bitcoin', 'ethereum', 'tether', 'solana', 'ripple']),
          getCryptoChartData('bitcoin', 7)
        ]);

        setCryptoPrices(prices);
        setBtcHistory(history);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    // Refresh prices every 30 seconds
    const interval = setInterval(() => {
      getCryptoPrices(['bitcoin', 'ethereum', 'tether', 'solana', 'ripple'])
        .then(setCryptoPrices)
        .catch(console.error);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const calculatePortfolioValue = () => {
    if (!currentUser || !cryptoPrices) return 0;

    const balance = currentUser.balance || { USD: 0, BTC: 0, ETH: 0, USDT: 0 };
    
    let total = balance.USD || 0;
    total += (balance.BTC || 0) * (cryptoPrices.BTC?.price || 0);
    total += (balance.ETH || 0) * (cryptoPrices.ETH?.price || 0);
    total += (balance.USDT || 0) * (cryptoPrices.USDT?.price || 1);

    return total;
  };

  const getRecentTransactions = () => {
    const all = [
      ...deposits.map(d => ({ ...d, type: 'deposit', date: new Date(d.created_at) })),
      ...withdrawals.map(w => ({ ...w, type: 'withdrawal', date: new Date(w.created_at) })),
      ...trades.map(t => ({ ...t, type: 'trade', date: new Date(t.created_at) }))
    ];

    return all.sort((a, b) => b.date - a.date).slice(0, 5);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const StatCard = ({ title, value, subValue, icon: Icon, color, trend }) => (
    <div className="card hover-lift relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity`}>
        <Icon className={`w-24 h-24 text-${color}-500`} />
      </div>
      <div className="relative z-10">
        <div className="flex items-center space-x-3 mb-2">
          <div className={`p-2 bg-${color}-50 rounded-lg`}>
            <Icon className={`w-6 h-6 text-${color}-600`} />
          </div>
          <span className="text-gray-500 font-medium">{title}</span>
        </div>
        <div className="mt-2">
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
          {subValue && (
            <p className={`text-sm mt-1 flex items-center ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
              {trend === 'up' ? <ArrowUpRight className="w-4 h-4 mr-1" /> : trend === 'down' ? <ArrowDownRight className="w-4 h-4 mr-1" /> : null}
              {subValue}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">

        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {greeting}, <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-400">{currentUser?.fullName}</span>
            </h1>
            <p className="text-gray-500 mt-1">Here's what's happening with your portfolio today.</p>
          </div>
          <div className="flex space-x-3">
            <Link to="/deposit" className="btn-primary flex items-center shadow-lg shadow-primary-500/30">
              <Wallet className="w-4 h-4 mr-2" />
              Deposit
            </Link>
            <Link to="/trade" className="bg-white text-gray-700 px-6 py-3 rounded-lg font-semibold border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm">
              <TrendingUp className="w-4 h-4 mr-2 inline" />
              Trade
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            <>
              <LoadingSkeleton type="stat" count={1} className="h-40" />
              <LoadingSkeleton type="stat" count={1} className="h-40" />
              <LoadingSkeleton type="stat" count={1} className="h-40" />
              <LoadingSkeleton type="stat" count={1} className="h-40" />
            </>
          ) : (
            <>
              <StatCard
                title="Total Balance"
                value={formatCurrency(calculatePortfolioValue())}
                subValue="+2.5% today"
                icon={DollarSign}
                color="primary"
                trend="up"
              />
              <StatCard
                title="Active Trades"
                value={trades.filter(t => t.status === 'pending').length}
                subValue="In progress"
                icon={Activity}
                color="blue"
              />
              <StatCard
                title="Bitcoin Price"
                value={formatCurrency(cryptoPrices?.BTC?.price || 0)}
                subValue={`${cryptoPrices?.BTC?.change24h?.toFixed(2)}% (24h)`}
                icon={TrendingUp}
                color="orange"
                trend={cryptoPrices?.BTC?.change24h >= 0 ? 'up' : 'down'}
              />
              <StatCard
                title="Ethereum Price"
                value={formatCurrency(cryptoPrices?.ETH?.price || 0)}
                subValue={`${cryptoPrices?.ETH?.change24h?.toFixed(2)}% (24h)`}
                icon={TrendingUp}
                color="purple"
                trend={cryptoPrices?.ETH?.change24h >= 0 ? 'up' : 'down'}
              />
            </>
          )}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Chart Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card h-full">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Market Overview</h2>
                  <p className="text-sm text-gray-500">Bitcoin Price Trend (7 Days)</p>
                </div>
                <select className="bg-gray-50 border border-gray-200 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500">
                  <option>Bitcoin (BTC)</option>
                  <option>Ethereum (ETH)</option>
                </select>
              </div>

              <div className="h-[350px]">
                {isLoading ? (
                  <LoadingSkeleton type="chart" className="h-full" />
                ) : (
                  <PriceChart data={btcHistory} height={350} />
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link to="/deposit" className="p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all text-center group">
                <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <ArrowDownRight className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Deposit</h3>
                <p className="text-xs text-gray-500 mt-1">Add funds</p>
              </Link>

              <Link to="/withdraw" className="p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all text-center group">
                <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <ArrowUpRight className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Withdraw</h3>
                <p className="text-xs text-gray-500 mt-1">Cash out</p>
              </Link>

              <Link to="/trade" className="p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all text-center group">
                <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Trade</h3>
                <p className="text-xs text-gray-500 mt-1">Buy & Sell</p>
              </Link>

              <Link to="/portfolio" className="p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all text-center group">
                <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <PieChart className="w-5 h-5 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Portfolio</h3>
                <p className="text-xs text-gray-500 mt-1">View assets</p>
              </Link>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="lg:col-span-1">
            <div className="card h-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
                <Link to="/history" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                  View All
                </Link>
              </div>

              <div className="space-y-4">
                {isLoading ? (
                  <>
                    <LoadingSkeleton type="text" count={1} className="h-16" />
                    <LoadingSkeleton type="text" count={1} className="h-16" />
                    <LoadingSkeleton type="text" count={1} className="h-16" />
                  </>
                ) : getRecentTransactions().length > 0 ? (
                  getRecentTransactions().map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${tx.type === 'deposit' ? 'bg-green-100 text-green-600' :
                          tx.type === 'withdrawal' ? 'bg-red-100 text-red-600' :
                            'bg-blue-100 text-blue-600'
                          }`}>
                          {tx.type === 'deposit' ? <ArrowDownRight className="w-4 h-4" /> :
                            tx.type === 'withdrawal' ? <ArrowUpRight className="w-4 h-4" /> :
                              <ArrowRightLeft className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 capitalize">{tx.type}</p>
                          <p className="text-xs text-gray-500">{new Date(tx.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${tx.type === 'deposit' ? 'text-green-600' :
                          tx.type === 'withdrawal' ? 'text-red-600' :
                            'text-gray-900'
                          }`}>
                          {tx.type === 'deposit' ? '+' : tx.type === 'withdrawal' ? '-' : ''}
                          ${tx.amount?.toLocaleString()}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${tx.status === 'completed' || tx.status === 'approved' ? 'bg-green-100 text-green-700' :
                          tx.status === 'rejected' ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No recent activity</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;