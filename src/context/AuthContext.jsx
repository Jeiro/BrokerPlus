import React, { createContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { USER_ROLES } from '../utils/constants';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state and listen for changes
  useEffect(() => {
    // Check active session with timeout
    const timeoutId = setTimeout(() => {
      console.warn('Supabase session check timeout - proceeding without session');
      setLoading(false);
    }, 5000);

    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        clearTimeout(timeoutId);
        if (session) {
          fetchProfile(session.user);
        } else {
          setLoading(false);
        }
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        console.error('Error getting session:', error);
        setLoading(false);
      });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        // Fetch or create profile
        await fetchProfile(session.user);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      clearTimeout(timeoutId);
      subscription?.unsubscribe();
    };
  }, []);


  const fetchProfile = async (user) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      // Handle different error cases
      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned - profile doesn't exist yet
          // This can happen if:
          // 1. The schema hasn't been applied
          // 2. The trigger hasn't fired yet
          console.warn('Profile not found for user:', user.id);
          console.warn('This may mean the database schema needs to be applied.');
          // Fallback with default balance structure
          setUser({
            ...user,
            balance: {
              USD: 0,
              BTC: 0,
              ETH: 0,
              USDT: 0,
            }
          });
        } else {
          throw error;
        }
      } else if (data) {
        // Map available flat balance columns to the nested structure needed by components
        const formattedUser = {
          ...user,
          ...data,
          balance: {
            USD: Number(data.balance_usd || 0),
            BTC: Number(data.balance_btc || 0),
            ETH: Number(data.balance_eth || 0),
            USDT: Number(data.balance_usdt || 0),
          }
        };
        setUser(formattedUser);
      } else {
        // Fallback with default balance structure
        setUser({
          ...user,
          balance: {
            USD: 0,
            BTC: 0,
            ETH: 0,
            USDT: 0,
          }
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error.message);
      // Fallback to basic user info with default balance structure
      setUser({
        ...user,
        balance: {
          USD: 0,
          BTC: 0,
          ETH: 0,
          USDT: 0,
        }
      });
    } finally {
      setLoading(false);
    }
  };

  // Login function
  const login = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      return { success: true, message: 'Login successful', user: data.user };
    } catch (error) {
      return { success: false, message: error.message || 'Login failed' };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            full_name: userData.fullName,
            role: USER_ROLES.USER, // Default role
          }
        }
      });

      if (error) throw error;

      // Profile creation is handled by Supabase Database Trigger (from supabase_schema.sql)
      // but we can optionally wait or verify here if needed.

      return { success: true, message: 'Registration successful! Please check your email.', user: data.user };
    } catch (error) {
      return { success: false, message: error.message || 'Registration failed' };
    }
  };

  // Logout function
  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  // Update user profile
  const updateProfile = async (updates) => {
    if (!currentUser) return { success: false, message: 'No user logged in' };

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', currentUser.id);

      if (error) throw error;

      // Update local state, re-merging balance if necessary
      const updatedBalance = { ...currentUser?.balance };
      if (updates.balance_usd !== undefined) updatedBalance.USD = Number(updates.balance_usd);
      if (updates.balance_btc !== undefined) updatedBalance.BTC = Number(updates.balance_btc);
      if (updates.balance_eth !== undefined) updatedBalance.ETH = Number(updates.balance_eth);
      if (updates.balance_usdt !== undefined) updatedBalance.USDT = Number(updates.balance_usdt);

      setUser({
        ...currentUser,
        ...updates,
        balance: updatedBalance
      });

      return { success: true, message: 'Profile updated successfully' };
    } catch (error) {
      return { success: false, message: error.message || 'Update failed' };
    }
  };

  // Update user balance (Admin or system usage mostly, but available here)
  const updateBalance = async (currency, amount) => {
    if (!currentUser) return { success: false, message: 'No user logged in' };

    const column = `balance_${currency.toLowerCase()}`;

    try {
      // 1. Fetch current value from DB to be safe
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select(column)
        .eq('id', currentUser.id)
        .single();

      if (fetchError) throw fetchError;

      const currentVal = Number(data[column] || 0);
      const newVal = currentVal + amount;

      // 2. Update DB
      return await updateProfile({ [column]: newVal });
    } catch (error) {
      return { success: false, message: error.message || 'Balance update failed' };
    }
  };

  // Check if user is admin
  const isAdmin = () => {
    return currentUser?.role === USER_ROLES.ADMIN;
  };

  const value = {
    currentUser,
    loading,
    login,
    register,
    logout,
    updateProfile,
    updateBalance,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};