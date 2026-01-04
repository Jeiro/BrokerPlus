import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Wallet, AlertCircle, Check, Info, Shield } from 'lucide-react';
import Navbar from '../shared/Navbar';
import { useAuth } from '../../hooks/useAuth';
import { DataContext } from '../../context/DataContext';
import { MIN_WITHDRAWAL, FEES } from '../../utils/constants';
import { validateAmount, validateWalletAddress } from '../../utils/validation';

const Withdraw = () => {
  const { currentUser } = useAuth();
  const { createWithdrawal } = useContext(DataContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currency: 'BTC',
    amount: '',
    walletAddress: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const calculateFee = () => {
    if (!formData.amount) return 0;
    return parseFloat(formData.amount) * (FEES.WITHDRAWAL / 100);
  };

  const calculateNetAmount = () => {
    if (!formData.amount) return 0;
    return parseFloat(formData.amount) - calculateFee();
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    const amountValidation = validateAmount(formData.amount, MIN_WITHDRAWAL[formData.currency]);
    if (!amountValidation.valid) {
      newErrors.amount = amountValidation.message;
    }

    const userBalance = currentUser?.balance?.[formData.currency] || 0;
    if (parseFloat(formData.amount) > userBalance) {
      newErrors.amount = `Insufficient balance. Available: ${userBalance} ${formData.currency}`;
    }

    const walletValidation = validateWalletAddress(formData.walletAddress, formData.currency);
    if (!walletValidation.valid) {
      newErrors.walletAddress = walletValidation.message;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const result = createWithdrawal(formData);

      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setErrors({ general: result.message });
      }

      setIsSubmitting(false);
    }, 1500);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md w-full animate-fadeIn">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Withdrawal Submitted!</h2>
          <p className="text-gray-600 mb-6">
            Your withdrawal request needs manual approval. We'll process it within 24 hours.
          </p>
          <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2 overflow-hidden">
            <div className="bg-green-500 h-1.5 rounded-full animate-[width_2s_ease-out] w-full"></div>
          </div>
          <p className="text-xs text-gray-500">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  const currentBalance = currentUser?.balance?.[formData.currency] || 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Withdraw Funds</h1>
          <p className="text-gray-600 mt-2">Transfer earnings to your external wallet</p>
        </div>

        {errors.general && (
          <div className="max-w-4xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{errors.general}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Withdrawal Form */}
          <div className="card shadow-lg border border-gray-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Asset Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Asset</label>
                <div className="grid grid-cols-3 gap-3">
                  {['BTC', 'ETH', 'USDT'].map((currency) => (
                    <button
                      key={currency}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, currency, amount: '' }));
                        setErrors({});
                      }}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${formData.currency === currency
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                        }`}
                    >
                      <span className="font-bold">{currency}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Balance Display */}
              <div className="p-4 bg-gray-50 rounded-xl flex justify-between items-center border border-gray-100">
                <span className="text-gray-600 font-medium">Available Balance</span>
                <span className="text-xl font-bold text-gray-900">
                  {currentBalance.toFixed(8)} {formData.currency}
                </span>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount to Withdraw</label>
                <div className="relative">
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    step="0.00000001"
                    className={`input pr-24 ${errors.amount ? 'input-error' : ''}`}
                    placeholder="0.00"
                  />
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, amount: currentBalance }))}
                      className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded hover:bg-primary-200 transition-colors"
                    >
                      MAX
                    </button>
                    <span className="text-gray-500 font-medium">{formData.currency}</span>
                  </div>
                </div>
                {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
              </div>

              {/* Wallet Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Destination Address</label>
                <input
                  type="text"
                  name="walletAddress"
                  value={formData.walletAddress}
                  onChange={handleChange}
                  placeholder={`Your ${formData.currency} Wallet Address`}
                  className={`input ${errors.walletAddress ? 'input-error' : ''}`}
                />
                {errors.walletAddress && <p className="mt-1 text-sm text-red-600">{errors.walletAddress}</p>}
                <p className="mt-2 text-xs text-gray-500 flex items-center">
                  <Info className="w-3 h-3 mr-1" />
                  Double check your address. Transfers are irreversible.
                </p>
              </div>

              {/* Fee Summary */}
              {formData.amount && (
                <div className="bg-primary-50 p-4 rounded-xl space-y-3 border border-primary-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Withdrawal Amount</span>
                    <span className="font-semibold">{formData.amount} {formData.currency}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Network Fee ({FEES.WITHDRAWAL}%)</span>
                    <span className="text-red-600 font-medium">-{calculateFee().toFixed(8)} {formData.currency}</span>
                  </div>
                  <div className="border-t border-primary-200 pt-3 flex justify-between items-end">
                    <span className="text-primary-900 font-bold">You Will Receive</span>
                    <span className="text-2xl font-bold text-primary-700">
                      {calculateNetAmount().toFixed(8)} <span className="text-sm">{formData.currency}</span>
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full flex items-center justify-center py-4 text-lg shadow-lg shadow-primary-500/20"
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner w-5 h-5 border-2 border-white border-t-transparent mr-2"></div>
                    Processing...
                  </>
                ) : (
                  'Confirm Withdrawal'
                )}
              </button>
            </form>
          </div>

          {/* Info Panel */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                <Shield className="w-5 h-5 text-primary-500 mr-2" />
                Security Information
              </h3>
              <ul className="space-y-4 text-sm text-gray-600">
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Withdrawals are manually processed for security verification.</span>
                </li>
                <li className="flex items-start">
                  <Check className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Processing usually takes 1-24 hours depending on network congestion.</span>
                </li>
                <li className="flex items-start">
                  <Info className="w-4 h-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Ensure you are withdrawing to a valid <strong>{formData.currency}</strong> address.</span>
                </li>
              </ul>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 mt-0.5" />
                <div>
                  <h4 className="font-bold text-yellow-900 text-sm">Important Warning</h4>
                  <p className="text-sm text-yellow-800 mt-1">
                    We will never ask for your private keys or seed phrase. If someone asks for this information, it is a scam.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Withdraw;