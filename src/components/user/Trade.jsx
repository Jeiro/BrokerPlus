import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, AlertCircle, Check, RefreshCw, BarChart2, DollarSign } from 'lucide-react';
import Navbar from '../shared/Navbar';
import { useAuth } from '../../hooks/useAuth';
import { usePrices } from '../../hooks/usePrices';
import { DataContext } from '../../context/DataContext';
import { CRYPTO_PAIRS, FOREX_PAIRS, TRADE_TYPES, MIN_TRADE } from '../../utils/constants';
import { getCryptoPairPrice } from '../../services/cryptoService';
import { getForexPairRate } from '../../services/forexService';
import PriceChart from '../shared/PriceChart';
import { getCryptoChartData } from '../../services/cryptoService';
import LoadingSkeleton from '../shared/LoadingSkeleton';

const Trade = () => {
  const { currentUser } = useAuth();
  const { cryptoPrices, forexRates, loading: pricesLoading, refresh } = usePrices();
  const { createTrade } = useContext(DataContext);
  const navigate = useNavigate();

  const [tradeType, setTradeType] = useState('crypto');
  const [formData, setFormData] = useState({
    type: TRADE_TYPES.BUY,
    pair: 'BTC/USDT',
    amount: '',
    price: 0,
    total: 0
  });

  const [chartData, setChartData] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [balance, setBalance] = useState(0);

  // Update price when pair changes
  useEffect(() => {
    if (tradeType === 'crypto' && cryptoPrices.BTC) {
      const price = getCryptoPairPrice(formData.pair, cryptoPrices);
      setFormData(prev => ({ ...prev, price }));
    } else if (tradeType === 'forex' && forexRates) {
      const rate = getForexPairRate(formData.pair, forexRates);
      setFormData(prev => ({ ...prev, price: rate }));
    }
  }, [formData.pair, cryptoPrices, forexRates, tradeType]);

  // Fetch chart data when pair changes
  useEffect(() => {
    if (tradeType === 'crypto') {
      setChartLoading(true);
      const [base] = formData.pair.split('/');
      const coinId = base === 'BTC' ? 'bitcoin' : base === 'ETH' ? 'ethereum' : 'bitcoin';

      getCryptoChartData(coinId, 7).then(data => {
        setChartData(data);
        setChartLoading(false);
      });
    }
  }, [formData.pair, tradeType]);

  // Calculate total immediately when amount changes
  useEffect(() => {
    if (formData.amount && formData.price) {
      const total = parseFloat(formData.amount) * formData.price;
      setFormData(prev => ({ ...prev, total }));
    }
  }, [formData.amount, formData.price]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const calculateMax = () => {
    // Determine which currency to check balance for
    // If Buying BTC/USDT, we need USDT balance
    // If Selling BTC/USDT, we need BTC balance
    if (formData.type === TRADE_TYPES.BUY) {
      // Need Quote Currency (USDT in BTC/USDT)
      const quoteCurrency = formData.pair.split('/')[1];
      const bal = currentUser?.balance?.[quoteCurrency] || 0;
      // Calculate amount: balance / price
      if (formData.price > 0) {
        setFormData(prev => ({
          ...prev,
          amount: (bal / prev.price).toFixed(8)
        }));
      }
    } else {
      // Need Base Currency (BTC in BTC/USDT)
      const baseCurrency = formData.pair.split('/')[0];
      const bal = currentUser?.balance?.[baseCurrency] || 0;
      setFormData(prev => ({
        ...prev,
        amount: bal
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Enter a valid amount';
    }

    const minTrade = tradeType === 'crypto' ? MIN_TRADE.CRYPTO : MIN_TRADE.FOREX;
    if (formData.total < minTrade) {
      newErrors.amount = `Min trade is $${minTrade}`;
    }

    // Balance Check
    const quoteCurrency = formData.pair.split('/')[1];
    const baseCurrency = formData.pair.split('/')[0];

    if (formData.type === TRADE_TYPES.BUY) {
      // Buying requires Quote Currency (e.g. USDT)
      const bal = currentUser?.balance?.[quoteCurrency] || 0;
      if (formData.total > bal) {
        newErrors.amount = `Insufficient ${quoteCurrency} balance`;
      }
    } else {
      // Selling requires Base Currency (e.g. BTC)
      const bal = currentUser?.balance?.[baseCurrency] || 0;
      if (parseFloat(formData.amount) > bal) {
        newErrors.amount = `Insufficient ${baseCurrency} balance`;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const result = createTrade(formData);
      if (result.success) {
        setSuccess(true);
        setTimeout(() => navigate('/dashboard'), 1500);
      } else {
        setErrors({ general: result.message });
      }
      setIsSubmitting(false);
    }, 1000);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-sm w-full animate-fadeIn">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Trade Executed!</h2>
          <p className="text-gray-600 text-sm">Redirecting...</p>
        </div>
      </div>
    );
  }

  const availablePairs = tradeType === 'crypto' ? CRYPTO_PAIRS : FOREX_PAIRS;
  const [base, quote] = formData.pair.split('/');

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Trading Terminal</h1>
            <p className="text-gray-600 mt-1">Real-time market data and execution</p>
          </div>

          <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-200 inline-flex">
            <button
              onClick={() => {
                setTradeType('crypto');
                setFormData(p => ({ ...p, pair: 'BTC/USDT', amount: '', total: 0 }));
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tradeType === 'crypto' ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Crypto
            </button>
            <button
              onClick={() => {
                setTradeType('forex');
                setFormData(p => ({ ...p, pair: 'EUR/USD', amount: '', total: 0 }));
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tradeType === 'forex' ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Forex
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card shadow-lg border border-gray-100 h-[500px] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    {tradeType === 'crypto' ? <TrendingUp className="w-6 h-6 text-primary-600" /> : <DollarSign className="w-6 h-6 text-green-600" />}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">{formData.pair}</h2>
                    <p className="text-xs text-gray-500">{tradeType === 'crypto' ? 'Cryptocurrency' : 'Forex Market'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">
                    ${formData.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-green-600 flex items-center justify-end">
                    +1.24% <TrendingUp className="w-3 h-3 ml-1" />
                  </p>
                </div>
              </div>

              <div className="flex-1 w-full min-h-0 bg-gray-50 rounded-xl overflow-hidden relative">
                {tradeType === 'crypto' ? (
                  chartLoading ? (
                    <LoadingSkeleton type="chart" className="h-full w-full" />
                  ) : (
                    <div className="absolute inset-0 pt-4">
                      <PriceChart data={chartData} height="100%" />
                    </div>
                  )
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <BarChart2 className="w-16 h-16 mb-4 opacity-50" />
                    <p>Forex charts are currently unavailable</p>
                  </div>
                )}
              </div>
            </div>

            {/* Asset Selector */}
            <div className="card shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Available Markets</h3>
              <div className="flex flex-wrap gap-2">
                {availablePairs.map(pair => (
                  <button
                    key={pair}
                    onClick={() => setFormData(p => ({ ...p, pair, amount: '', total: 0 }))}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${formData.pair === pair
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                  >
                    {pair}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Order Panel */}
          <div className="card shadow-lg border border-gray-100 h-fit">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Entry</h2>

            {errors.general && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {errors.general}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-3 bg-gray-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setFormData(p => ({ ...p, type: TRADE_TYPES.BUY }))}
                  className={`py-2 rounded-lg text-sm font-semibold transition-all ${formData.type === TRADE_TYPES.BUY
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(p => ({ ...p, type: TRADE_TYPES.SELL }))}
                  className={`py-2 rounded-lg text-sm font-semibold transition-all ${formData.type === TRADE_TYPES.SELL
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  Sell
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Price</label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex justify-between items-center">
                  <span className="font-mono text-gray-900">${formData.price.toLocaleString()}</span>
                  <span className="text-xs text-gray-400">Market</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase">Amount</label>
                  <label className="block text-xs text-gray-500">
                    <span className="mr-1">Available:</span>
                    <span className="font-mono font-medium text-gray-900">
                      {(currentUser?.balance?.[formData.type === 'buy' ? quote : base] || 0).toFixed(4)} {formData.type === 'buy' ? quote : base}
                    </span>
                  </label>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    className={`input pr-16 font-mono ${errors.amount ? 'input-error' : ''}`}
                    placeholder="0.00"
                    step="0.00000001"
                  />
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={calculateMax}
                      className="text-xs font-semibold text-primary-600 hover:bg-primary-50 px-2 py-1 rounded"
                    >
                      MAX
                    </button>
                    <span className="text-xs text-gray-400 font-medium">{base}</span>
                  </div>
                </div>
                {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount}</p>}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-500">Fee (0.5%)</span>
                  <span className="text-sm font-mono text-gray-900">
                    ${(formData.total * 0.005).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-base font-bold text-gray-900">Total</span>
                  <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-700 font-mono">
                    ${formData.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !formData.amount}
                className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-transform active:scale-[0.98] ${formData.type === TRADE_TYPES.BUY
                    ? 'bg-green-600 hover:bg-green-700 shadow-green-200 text-white'
                    : 'bg-red-600 hover:bg-red-700 shadow-red-200 text-white'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                    Processing...
                  </span>
                ) : (
                  `${formData.type === 'buy' ? 'Buy' : 'Sell'} ${base}`
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Trade;