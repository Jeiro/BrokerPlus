/**
 * Environment & Setup Checker
 * 
 * Use this to verify the app is properly configured on startup
 * Add to your main.jsx or App.jsx to get automatic diagnostics
 */

import { supabase } from './supabaseClient';

const isDevelopment = import.meta.env.MODE === 'development';

/**
 * Check if environment variables are properly set
 */
const checkEnvironmentVariables = () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.error('❌ Missing Supabase environment variables');
    console.error('   Required: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
    return false;
  }

  console.log('✅ Supabase environment variables configured');
  return true;
};

/**
 * Check if we can connect to Supabase
 */
const checkSupabaseConnection = async () => {
  try {
    const { data: _sessionData, error } = await supabase.auth.getSession();
    if (error) throw error;
    console.log('✅ Supabase connection successful');
    return true;
  } catch (error) {
    console.error('❌ Supabase connection failed:', error.message);
    return false;
  }
};

/**
 * Quick check that profiles table exists
 */
const checkDatabaseSchema = async () => {
  try {
    const { error } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    if (error?.code === 'PGRST116') {
      console.warn('⚠️  profiles table not found');
      console.warn('   → Database schema has NOT been applied');
      console.warn('   → Run supabase_schema.sql in your Supabase project');
      return false;
    } else if (error) {
      throw error;
    }

    console.log('✅ Database tables exist');
    return true;
  } catch (error) {
    console.error('❌ Database check failed:', error.message);
    return false;
  }
};

/**
 * Run all startup checks
 */
export const runStartupChecks = async () => {
  if (!isDevelopment) {
    return; // Only run in development mode
  }

  console.log('\n🔍 BrokerPro Startup Checks\n');

  const envOk = checkEnvironmentVariables();
  const connOk = await checkSupabaseConnection();
  const schemaOk = await checkDatabaseSchema();

  console.log('\n📊 Startup Check Summary:\n');

  if (envOk && connOk && schemaOk) {
    console.log('✅ All checks passed! App is ready to use.\n');
  } else {
    console.log('❌ Some checks failed. See details above.\n');
    if (!schemaOk) {
      console.log('📋 To fix:');
      console.log('   1. Go to https://app.supabase.com/');
      console.log('   2. Open project: broker-platform-plus');
      console.log('   3. Go to SQL Editor → New Query');
      console.log('   4. Copy supabase_schema.sql and paste it');
      console.log('   5. Click Run');
      console.log('   6. Refresh this page\n');
    }
  }

  // Export for manual testing
  window.runStartupChecks = runStartupChecks;
  window.checkEnvironmentVariables = checkEnvironmentVariables;
  window.checkSupabaseConnection = checkSupabaseConnection;
  window.checkDatabaseSchema = checkDatabaseSchema;
};

/**
 * Export for use in components
 */
export default {
  runStartupChecks,
  checkEnvironmentVariables,
  checkSupabaseConnection,
  checkDatabaseSchema
};
