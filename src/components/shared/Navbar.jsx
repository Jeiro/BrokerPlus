import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User, LayoutDashboard, TrendingUp, Wallet, ArrowRightLeft, History, PieChart, Menu, X, FileText } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Navbar = () => {
  const { currentUser, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const NavLink = ({ to, icon: Icon, label, exact = false }) => {
    const active = exact ? location.pathname === to : location.pathname.startsWith(to);

    return (
      <Link
        to={to}
        className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 ${active
          ? 'text-primary-600 bg-primary-50 font-medium'
          : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
          }`}
      >
        <Icon className={`w-4 h-4 ${active ? 'text-primary-600' : 'text-gray-500'}`} />
        <span>{label}</span>
      </Link>
    );
  };

  const MobileNavLink = ({ to, icon: Icon, label, onClick }) => {
    const active = location.pathname === to;
    return (
      <Link
        to={to}
        onClick={onClick}
        className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${active
          ? 'text-primary-600 bg-primary-50 font-medium'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
          }`}
      >
        <Icon className={`w-5 h-5 ${active ? 'text-primary-600' : 'text-gray-500'}`} />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <nav className="bg-white/90 backdrop-blur-md shadow-glass sticky top-0 z-40 border-b border-gray-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to={isAdmin() ? '/admin' : '/dashboard'} className="flex items-center space-x-2 group">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-lg transform group-hover:rotate-6 transition-transform">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-700">
              BrokerPro
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {isAdmin() ? (
              <>
                <NavLink to="/admin" icon={LayoutDashboard} label="Dashboard" exact />
                <NavLink to="/admin/deposits" icon={Wallet} label="Deposits" />
                <NavLink to="/admin/withdrawals" icon={ArrowRightLeft} label="Withdrawals" />
                <NavLink to="/admin/trades" icon={TrendingUp} label="Trades" />
                <NavLink to="/admin/users" icon={User} label="Users" />
              </>
            ) : (
              <>
                <NavLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
                <NavLink to="/trade" icon={TrendingUp} label="Trade" />
                <NavLink to="/portfolio" icon={PieChart} label="Portfolio" />
                <NavLink to="/deposit" icon={Wallet} label="Deposit" />
                <NavLink to="/withdraw" icon={ArrowRightLeft} label="Withdraw" />
                <NavLink to="/history" icon={History} label="History" />
              </>
            )}
          </div>

          {/* User Menu & Mobile Toggle */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-3 pl-4 border-l border-gray-200">
              <div className="flex items-center space-x-2 text-gray-700">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center border border-gray-200">
                  <User className="w-4 h-4 text-gray-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-900 leading-none">{currentUser?.fullName}</span>
                  <span className="text-xs text-gray-500 leading-none mt-1 capitalize">{currentUser?.role}</span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-xl animate-slideUp">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {isAdmin() ? (
              <>
                <MobileNavLink to="/admin" icon={LayoutDashboard} label="Dashboard" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink to="/admin/deposits" icon={Wallet} label="Deposits" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink to="/admin/withdrawals" icon={ArrowRightLeft} label="Withdrawals" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink to="/admin/trades" icon={TrendingUp} label="Trades" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink to="/admin/users" icon={User} label="Users" onClick={() => setIsMobileMenuOpen(false)} />
              </>
            ) : (
              <>
                <MobileNavLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink to="/trade" icon={TrendingUp} label="Trade" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink to="/portfolio" icon={PieChart} label="Portfolio" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink to="/deposit" icon={Wallet} label="Deposit" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink to="/withdraw" icon={ArrowRightLeft} label="Withdraw" onClick={() => setIsMobileMenuOpen(false)} />
                <MobileNavLink to="/history" icon={History} label="History" onClick={() => setIsMobileMenuOpen(false)} />
              </>
            )}

            <div className="border-t border-gray-100 mt-4 pt-4 px-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center border border-gray-200">
                  <User className="w-5 h-5 text-gray-500" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{currentUser?.fullName}</p>
                  <p className="text-xs text-gray-500 capitalize">{currentUser?.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;