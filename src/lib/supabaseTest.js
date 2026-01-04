import { supabase } from './supabaseClient';

/**
 * Test connection to Supabase and verify all tables exist
 */
export const testSupabaseConnection = async () => {
  console.log('🔍 Testing Supabase connection...\n');

  try {
    // Test 1: Check if client is initialized
    console.log('✅ Test 1: Supabase client initialized');
    
    // Test 2: Check auth status
    const { data: { session } } = await supabase.auth.getSession();
    console.log('✅ Test 2: Auth client working');
    if (session) {
      console.log('   └─ Current session found:', session.user.email);
    } else {
      console.log('   └─ No active session');
    }

    // Test 3: Check profiles table
    const { error: profilesError, count: profilesCount } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    
    if (profilesError && profilesError.code === 'PGRST116') {
      console.log('❌ Test 3: profiles table - NO SCHEMA');
      console.log('   └─ Error: Table does not exist. You need to run supabase_schema.sql');
    } else if (profilesError) {
      console.log('❌ Test 3: profiles table - ERROR');
      console.log('   └─ Error:', profilesError.message);
    } else {
      console.log('✅ Test 3: profiles table exists');
      console.log(`   └─ Records: ${profilesCount || 0}`);
    }

    // Test 4: Check deposits table
    const { error: depositsError } = await supabase
      .from('deposits')
      .select('*', { count: 'exact', head: true });
    
    if (depositsError && depositsError.code === 'PGRST116') {
      console.log('❌ Test 4: deposits table - NO SCHEMA');
    } else if (depositsError) {
      console.log('❌ Test 4: deposits table - ERROR:', depositsError.message);
    } else {
      console.log('✅ Test 4: deposits table exists');
    }

    // Test 5: Check withdrawals table
    const { error: withdrawalsError } = await supabase
      .from('withdrawals')
      .select('*', { count: 'exact', head: true });
    
    if (withdrawalsError && withdrawalsError.code === 'PGRST116') {
      console.log('❌ Test 5: withdrawals table - NO SCHEMA');
    } else if (withdrawalsError) {
      console.log('❌ Test 5: withdrawals table - ERROR:', withdrawalsError.message);
    } else {
      console.log('✅ Test 5: withdrawals table exists');
    }

    // Test 6: Check trades table
    const { error: tradesError } = await supabase
      .from('trades')
      .select('*', { count: 'exact', head: true });
    
    if (tradesError && tradesError.code === 'PGRST116') {
      console.log('❌ Test 6: trades table - NO SCHEMA');
    } else if (tradesError) {
      console.log('❌ Test 6: trades table - ERROR:', tradesError.message);
    } else {
      console.log('✅ Test 6: trades table exists');
    }

    // Test 7: Check kyc_requests table
    const { error: kycError } = await supabase
      .from('kyc_requests')
      .select('*', { count: 'exact', head: true });
    
    if (kycError && kycError.code === 'PGRST116') {
      console.log('❌ Test 7: kyc_requests table - NO SCHEMA');
    } else if (kycError) {
      console.log('❌ Test 7: kyc_requests table - ERROR:', kycError.message);
    } else {
      console.log('✅ Test 7: kyc_requests table exists');
    }

    console.log('\n📊 Test Summary:');
    const hasSchemaError = [profilesError, depositsError, withdrawalsError, tradesError, kycError].some(
      err => err?.code === 'PGRST116'
    );
    
    if (hasSchemaError) {
      console.log('⚠️  DATABASE SCHEMA NOT APPLIED');
      console.log('\n📋 To fix:');
      console.log('1. Go to https://app.supabase.com/');
      console.log('2. Open your project: olmamqtkmlesowliheaq');
      console.log('3. Go to SQL Editor → New Query');
      console.log('4. Copy and paste the entire supabase_schema.sql file');
      console.log('5. Click Run');
      console.log('6. Refresh this page');
      return false;
    } else {
      console.log('✅ All tables exist and are accessible!');
      return true;
    }
  } catch (error) {
    console.error('❌ Unexpected error during testing:', error);
    return false;
  }
};

/**
 * Test authentication flow (registration and login)
 */
export const testAuthFlow = async (testEmail = `test-${Date.now()}@example.com`, testPassword = 'TestPassword123!') => {
  console.log('\n🔐 Testing Authentication Flow...\n');

  try {
    // Test 1: Sign up
    console.log('Test 1: Creating test user...');
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          full_name: 'Test User',
          role: 'user'
        }
      }
    });

    if (signUpError) {
      console.log('❌ Sign up failed:', signUpError.message);
      return false;
    }
    console.log('✅ User created:', testEmail);

    // Test 2: Check if profile was created by trigger
    console.log('\nTest 2: Checking if profile was auto-created by trigger...');
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', signUpData.user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      console.log('❌ Profile check failed:', profileError.message);
    } else if (profileError?.code === 'PGRST116') {
      console.log('⚠️  No profile found (trigger may not have fired or schema not applied)');
    } else {
      console.log('✅ Profile auto-created by trigger');
      console.log('   └─ User ID:', profile.id);
      console.log('   └─ Email:', profile.email);
      console.log('   └─ Full Name:', profile.full_name);
      console.log('   └─ Role:', profile.role);
    }

    // Test 3: Sign out and test login
    console.log('\nTest 3: Testing login...');
    await supabase.auth.signOut();

    const { data: _loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword
    });

    if (loginError) {
      console.log('❌ Login failed:', loginError.message);
      return false;
    }
    console.log('✅ Login successful');

    console.log('\n✅ Authentication flow working correctly!');
    return true;
  } catch (error) {
    console.error('❌ Unexpected error during auth testing:', error);
    return false;
  }
};

// Run tests if this file is imported
if (typeof window !== 'undefined') {
  // Only run in browser
  window.testSupabaseConnection = testSupabaseConnection;
  window.testAuthFlow = testAuthFlow;
}

export default { testSupabaseConnection, testAuthFlow };
