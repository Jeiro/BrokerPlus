import React from 'react';
import Navbar from '../shared/Navbar';
import { BarChart2 } from 'lucide-react';

const Analytics = () => {
  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <BarChart2 className="w-8 h-8 text-primary-600" />
            <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          </div>
          <p className="text-gray-600">Platform performance and statistics</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <BarChart2 className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Advanced Analytics Coming Soon</h2>
          <p className="text-gray-500 max-w-md mx-auto">
            We are building comprehensive reporting tools to help you track platform growth, user engagement, and revenue metrics.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
