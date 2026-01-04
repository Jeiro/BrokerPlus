import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownRight, Copy, Check, Upload, AlertCircle, Shield, Wallet } from 'lucide-react';
import Navbar from '../shared/Navbar';
import { DataContext } from '../../context/DataContext';
import { COMPANY_WALLETS, MIN_DEPOSIT } from '../../utils/constants';
import { validateAmount, validateTransactionHash } from '../../utils/validation';

const Deposit = () => {
  const { createDeposit } = useContext(DataContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currency: 'BTC',
    amount: '',
    txHash: '',
    proofImage: null
  });

  const [errors, setErrors] = useState({});
  const [copied, setCopied] = useState(false);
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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          proofImage: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    const amountValidation = validateAmount(formData.amount, MIN_DEPOSIT[formData.currency]);
    if (!amountValidation.valid) {
      newErrors.amount = amountValidation.message;
    }

    const txHashValidation = validateTransactionHash(formData.txHash);
    if (!txHashValidation.valid) {
      newErrors.txHash = txHashValidation.message;
    }

    if (!formData.proofImage) {
      newErrors.proofImage = 'Please upload proof of payment';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const result = createDeposit(formData);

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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Deposit Submitted!</h2>
          <p className="text-gray-600 mb-6">
            Your deposit request has been submitted successfully. Our team will review and approve it shortly.
          </p>
          <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2 overflow-hidden">
            <div className="bg-green-500 h-1.5 rounded-full animate-[width_2s_ease-out] w-full"></div>
          </div>
          <p className="text-xs text-gray-500">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Deposit Funds</h1>
          <p className="text-gray-600 mt-2">Securely add funds to your trading account</p>
        </div>

        {errors.general && (
          <div className="max-w-4xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{errors.general}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Deposit Form */}
          <div className="card shadow-lg bg-white border border-gray-100">
            <div className="flex items-center space-x-2 mb-6 pb-4 border-b border-gray-100">
              <div className="p-2 bg-primary-50 rounded-lg">
                <Wallet className="w-5 h-5 text-primary-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Transaction Details</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Currency Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Asset</label>
                <div className="grid grid-cols-3 gap-3">
                  {['BTC', 'ETH', 'USDT'].map((currency) => (
                    <button
                      key={currency}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, currency }))}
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

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                <div className="relative">
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    step="0.00000001"
                    className={`input ${errors.amount ? 'input-error' : ''}`}
                    placeholder="0.00"
                  />
                  <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">
                    {formData.currency}
                  </span>
                </div>
                {errors.amount ? (
                  <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
                ) : (
                  <p className="mt-1 text-xs text-gray-500">
                    Min: {MIN_DEPOSIT[formData.currency]} {formData.currency}
                  </p>
                )}
              </div>

              {/* Transaction Hash */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Transaction ID (TXID)</label>
                <input
                  type="text"
                  name="txHash"
                  value={formData.txHash}
                  onChange={handleChange}
                  placeholder="Paste transaction hash here"
                  className={`input ${errors.txHash ? 'input-error' : ''}`}
                />
                {errors.txHash && <p className="mt-1 text-sm text-red-600">{errors.txHash}</p>}
              </div>

              {/* Proof Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Proof of Payment</label>
                <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${errors.proofImage ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                  }`}>
                  <input
                    type="file"
                    id="proof-upload"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="proof-upload" className="cursor-pointer block">
                    {formData.proofImage ? (
                      <div className="flex flex-col items-center">
                        <img
                          src={formData.proofImage}
                          alt="Proof preview"
                          className="h-32 object-contain rounded-lg mb-2 shadow-sm"
                        />
                        <span className="text-sm text-green-600 font-medium flex items-center">
                          <Check className="w-4 h-4 mr-1" /> Image selected
                        </span>
                        <span className="text-xs text-gray-500 mt-1">Click to change</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                        <span className="text-primary-600 font-semibold">Click to upload</span>
                        <p className="text-sm text-gray-500 mt-1">or drag and drop screenshot</p>
                      </>
                    )}
                  </label>
                </div>
                {errors.proofImage && <p className="mt-1 text-sm text-red-600">{errors.proofImage}</p>}
              </div>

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
                  'Confirm Deposit'
                )}
              </button>
            </form>
          </div>

          {/* Guidelines & Wallet Info */}
          <div className="space-y-6">
            <div className="card bg-gradient-to-br from-gray-900 to-gray-800 text-white border-none shadow-xl">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <Shield className="w-5 h-5 text-green-400 mr-2" />
                Official Wallet Address
              </h3>
              <p className="text-gray-300 text-sm mb-4">
                Send only <span className="font-bold text-white">{formData.currency}</span> to this address. Sending other assets may result in permanent loss.
              </p>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 break-all relative group">
                <code className="text-sm font-mono text-primary-200 block mb-2">
                  {COMPANY_WALLETS[formData.currency]}
                </code>
                <button
                  onClick={() => copyToClipboard(COMPANY_WALLETS[formData.currency])}
                  className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                >
                  {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-white" />}
                </button>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
              <h3 className="font-bold text-blue-900 mb-4">Instructions</h3>
              <ol className="relative border-l-2 border-blue-200 ml-3 space-y-6">
                <li className="ml-6 relative">
                  <span className="absolute -left-[31px] w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold ring-4 ring-blue-50">1</span>
                  <h4 className="font-semibold text-blue-900">Transfer Funds</h4>
                  <p className="text-sm text-blue-800 mt-1">Send crypto to the address above using your personal wallet.</p>
                </li>
                <li className="ml-6 relative">
                  <span className="absolute -left-[31px] w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold ring-4 ring-blue-50">2</span>
                  <h4 className="font-semibold text-blue-900">Verify Transaction</h4>
                  <p className="text-sm text-blue-800 mt-1">Wait for network confirmation and copy the Transaction ID.</p>
                </li>
                <li className="ml-6 relative">
                  <span className="absolute -left-[31px] w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold ring-4 ring-blue-50">3</span>
                  <h4 className="font-semibold text-blue-900">Submit Proof</h4>
                  <p className="text-sm text-blue-800 mt-1">Fill out the form and upload a screenshot of the transaction.</p>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Deposit;