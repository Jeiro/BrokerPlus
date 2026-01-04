import React from 'react';
import { User, Bell, Shield, Key } from 'lucide-react';
import Navbar from '../shared/Navbar';
import { useAuth } from '../../hooks/useAuth';

const Profile = () => {
  const { currentUser } = useAuth();

  const sections = [
    {
      title: 'Personal Information',
      icon: User,
      items: [
        { label: 'Full Name', value: currentUser?.fullName },
        { label: 'Email Address', value: currentUser?.email },
        { label: 'User ID', value: currentUser?.id },
      ]
    },
    {
      title: 'Security',
      icon: Shield,
      items: [
        { label: 'Password', value: '••••••••', action: 'Change' },
        { label: 'Two-Factor Auth', value: 'Disabled', action: 'Enable' },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-600 mt-2">Manage your account preferences and security</p>
        </div>

        <div className="space-y-6">
          {/* User Header */}
          <div className="card shadow-md bg-white border border-gray-100 flex items-center p-6 rounded-xl">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-3xl font-bold text-primary-700 mr-6">
              {currentUser?.fullName?.[0] || 'U'}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{currentUser?.fullName}</h2>
              <p className="text-gray-500">{currentUser?.email}</p>
              <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Verified Account
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sections.map((section, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center space-x-2 mb-6 text-gray-900">
                  <section.icon className="w-5 h-5 text-primary-600" />
                  <h3 className="font-bold text-lg">{section.title}</h3>
                </div>

                <div className="space-y-4">
                  {section.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">{item.label}</p>
                        <p className="font-medium text-gray-900 mt-0.5">{item.value}</p>
                      </div>
                      {item.action && (
                        <button className="text-sm font-semibold text-primary-600 hover:text-primary-700">
                          {item.action}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 flex items-start space-x-3">
            <Bell className="w-6 h-6 text-blue-600 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-blue-900">Notifications</h4>
              <p className="text-sm text-blue-800 mt-1">
                You are subscribed to email notifications for login alerts and transaction updates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
