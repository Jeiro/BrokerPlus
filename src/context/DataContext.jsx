import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { supabase } from '../lib/supabaseClient';
import { TRANSACTION_STATUS } from '../utils/constants';

export const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const { currentUser, updateBalance } = useContext(AuthContext);

  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [trades, setTrades] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load data on mount and when currentUser changes
  useEffect(() => {
    if (currentUser) {
      loadData();
    } else {
      setDeposits([]);
      setWithdrawals([]);
      setTrades([]);
      setUsers([]);
    }
  }, [currentUser]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (currentUser?.role === 'admin') {
        // Admin sees all data
        const [d, w, t, u] = await Promise.all([
          supabase.from('deposits').select('*').order('created_at', { ascending: false }),
          supabase.from('withdrawals').select('*').order('created_at', { ascending: false }),
          supabase.from('trades').select('*').order('created_at', { ascending: false }),
          supabase.from('profiles').select('*')
        ]);

        // Enrich transactions with user emails
        const userMap = {};
        if (u.data) {
          u.data.forEach(user => {
            userMap[user.id] = user.email;
          });
        }

        const enrichDeposits = d.data ? d.data.map(dep => ({
          ...dep,
          userEmail: userMap[dep.user_id] || 'Unknown'
        })) : [];

        const enrichWithdrawals = w.data ? w.data.map(wd => ({
          ...wd,
          userEmail: userMap[wd.user_id] || 'Unknown'
        })) : [];

        const enrichTrades = t.data ? t.data.map(tr => ({
          ...tr,
          userEmail: userMap[tr.user_id] || 'Unknown'
        })) : [];

        setDeposits(enrichDeposits);
        setWithdrawals(enrichWithdrawals);
        setTrades(enrichTrades);
        if (u.data) setUsers(u.data);

      } else {
        // User sees only their data
        const [d, w, t] = await Promise.all([
          supabase.from('deposits').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false }),
          supabase.from('withdrawals').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false }),
          supabase.from('trades').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false })
        ]);

        // Add current user's email to their transactions
        const userEmail = currentUser.email || 'Unknown';

        const enrichDeposits = d.data ? d.data.map(dep => ({
          ...dep,
          userEmail
        })) : [];

        const enrichWithdrawals = w.data ? w.data.map(wd => ({
          ...wd,
          userEmail
        })) : [];

        const enrichTrades = t.data ? t.data.map(tr => ({
          ...tr,
          userEmail
        })) : [];

        setDeposits(enrichDeposits);
        setWithdrawals(enrichWithdrawals);
        setTrades(enrichTrades);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Create deposit request
  const createDeposit = async (depositData) => {
    if (!currentUser) return { success: false, message: 'Not authenticated' };

    try {
      const { data, error } = await supabase
        .from('deposits')
        .insert([{
          user_id: currentUser.id,
          amount: parseFloat(depositData.amount),
          currency: depositData.currency,
          tx_hash: depositData.txHash,
          proof_image: depositData.proofImage,
          status: TRANSACTION_STATUS.PENDING
        }])
        .select()
        .single();

      if (error) throw error;

      setDeposits([data, ...deposits]);
      return { success: true, message: 'Deposit request submitted successfully', deposit: data };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to submit deposit request' };
    }
  };

  // Create withdrawal request
  const createWithdrawal = async (withdrawalData) => {
    if (!currentUser) return { success: false, message: 'Not authenticated' };

    // Check if user has sufficient balance
    const userBalance = currentUser.balance?.[withdrawalData.currency] || 0;
    if (userBalance < parseFloat(withdrawalData.amount)) {
      return { success: false, message: 'Insufficient balance' };
    }

    try {
      const { data, error } = await supabase
        .from('withdrawals')
        .insert([{
          user_id: currentUser.id,
          amount: parseFloat(withdrawalData.amount),
          currency: withdrawalData.currency,
          wallet_address: withdrawalData.walletAddress,
          status: TRANSACTION_STATUS.PENDING
        }])
        .select()
        .single();

      if (error) throw error;

      setWithdrawals([data, ...withdrawals]);
      return { success: true, message: 'Withdrawal request submitted successfully', withdrawal: data };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to submit withdrawal request' };
    }
  };

  // Create trade request
  const createTrade = async (tradeData) => {
    if (!currentUser) return { success: false, message: 'Not authenticated' };

    try {
      const { data, error } = await supabase
        .from('trades')
        .insert([{
          user_id: currentUser.id,
          type: tradeData.type,
          pair: tradeData.pair,
          amount: parseFloat(tradeData.amount),
          price: parseFloat(tradeData.price),
          total: parseFloat(tradeData.total),
          status: TRANSACTION_STATUS.PENDING
        }])
        .select()
        .single();

      if (error) throw error;

      setTrades([data, ...trades]);
      return { success: true, message: 'Trade request submitted successfully', trade: data };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to submit trade request' };
    }
  };

  // ADMIN FUNCTIONS
  const isAdmin = currentUser?.role === 'admin';

  // Approve deposit
  const approveDeposit = async (depositId, adminNote = '') => {
    if (!isAdmin) return { success: false, message: 'Unauthorized' };

    try {
      // 1. Update deposit status
      const { data: deposit, error: depError } = await supabase
        .from('deposits')
        .update({
          status: TRANSACTION_STATUS.APPROVED,
          admin_note: adminNote,
          approved_at: new Date().toISOString()
        })
        .eq('id', depositId)
        .select()
        .single();

      if (depError) throw depError;

      // 2. Update user balance
      // We need to fetch current user balance first to be safe, or use an RPC.
      // For now, fetching profile -> updating.
      const { data: userProfile, error: userError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', deposit.user_id)
        .single();

      if (userError) throw userError;

      const currentBalance = userProfile['balance_' + deposit.currency.toLowerCase()] || 0;
      const newBalance = currentBalance + deposit.amount;

      const { error: balanceError } = await supabase
        .from('profiles')
        .update({
          ['balance_' + deposit.currency.toLowerCase()]: newBalance
        })
        .eq('id', deposit.user_id);

      if (balanceError) throw balanceError;

      loadData(); // Refresh all data
      return { success: true, message: 'Deposit approved successfully' };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to approve deposit' };
    }
  };

  // Reject deposit
  const rejectDeposit = async (depositId, adminNote = '') => {
    if (!isAdmin) return { success: false, message: 'Unauthorized' };

    try {
      const { error } = await supabase
        .from('deposits')
        .update({
          status: TRANSACTION_STATUS.REJECTED,
          admin_note: adminNote,
          approved_at: new Date().toISOString()
        })
        .eq('id', depositId);

      if (error) throw error;

      loadData();
      return { success: true, message: 'Deposit rejected' };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to reject deposit' };
    }
  };

  // Approve withdrawal
  const approveWithdrawal = async (withdrawalId, adminNote = '') => {
    if (!isAdmin) return { success: false, message: 'Unauthorized' };

    try {
      // 1. Get withdrawal details
      const { data: withdrawal, error: fetchError } = await supabase
        .from('withdrawals')
        .select('*')
        .eq('id', withdrawalId)
        .single();

      if (fetchError) throw fetchError;

      // 2. Update user balance (deduct)
      const { data: userProfile, error: userError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', withdrawal.user_id)
        .single();

      if (userError) throw userError;

      const currencyField = 'balance_' + withdrawal.currency.toLowerCase();
      const currentBalance = userProfile[currencyField] || 0;

      if (currentBalance < withdrawal.amount) {
        return { success: false, message: 'User has insufficient balance for this withdrawal' };
      }

      const newBalance = currentBalance - withdrawal.amount;

      const { error: balanceError } = await supabase
        .from('profiles')
        .update({ [currencyField]: newBalance })
        .eq('id', withdrawal.user_id);

      if (balanceError) throw balanceError;

      // 3. Update withdrawal status
      const { error: updateError } = await supabase
        .from('withdrawals')
        .update({
          status: TRANSACTION_STATUS.APPROVED,
          admin_note: adminNote,
          processed_at: new Date().toISOString()
        })
        .eq('id', withdrawalId);

      if (updateError) throw updateError;

      loadData();
      return { success: true, message: 'Withdrawal approved successfully' };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to approve withdrawal' };
    }
  };

  // Reject withdrawal
  const rejectWithdrawal = async (withdrawalId, adminNote = '') => {
    if (!isAdmin) return { success: false, message: 'Unauthorized' };

    try {
      const { error } = await supabase
        .from('withdrawals')
        .update({
          status: TRANSACTION_STATUS.REJECTED,
          admin_note: adminNote,
          processed_at: new Date().toISOString()
        })
        .eq('id', withdrawalId);

      if (error) throw error;

      loadData();
      return { success: true, message: 'Withdrawal rejected' };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to reject withdrawal' };
    }
  };

  // Execute trade
  const executeTrade = async (tradeId, adminNote = '') => {
    if (!isAdmin) return { success: false, message: 'Unauthorized' };

    try {
      const { error } = await supabase
        .from('trades')
        .update({
          status: TRANSACTION_STATUS.COMPLETED,
          admin_note: adminNote,
          executed_at: new Date().toISOString()
        })
        .eq('id', tradeId);

      if (error) throw error;

      loadData();
      return { success: true, message: 'Trade executed successfully' };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to execute trade' };
    }
  };

  // Reject trade
  const rejectTrade = async (tradeId, adminNote = '') => {
    if (!isAdmin) return { success: false, message: 'Unauthorized' };

    try {
      const { error } = await supabase
        .from('trades')
        .update({
          status: TRANSACTION_STATUS.REJECTED,
          admin_note: adminNote,
          executed_at: new Date().toISOString()
        })
        .eq('id', tradeId);

      if (error) throw error;

      loadData();
      return { success: true, message: 'Trade rejected' };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to reject trade' };
    }
  };

  // Update user (admin only)
  const updateUser = async (userId, updates) => {
    if (!isAdmin) return { success: false, message: 'Unauthorized' };

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId);

      if (error) throw error;

      loadData();
      return { success: true, message: 'User updated successfully' };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to update user' };
    }
  };

  const value = {
    deposits,
    withdrawals,
    trades,
    users,
    loading,
    createDeposit,
    createWithdrawal,
    createTrade,
    approveDeposit,
    rejectDeposit,
    approveWithdrawal,
    rejectWithdrawal,
    executeTrade,
    rejectTrade,
    updateUser,
    refreshData: loadData
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};