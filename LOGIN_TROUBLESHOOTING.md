# Login & Registration Troubleshooting Guide

## Overview
This guide will help you diagnose and fix login and registration issues with the BrokerPro platform.

## 🔧 Quick Diagnostic Steps

### Step 1: Test Supabase Connection
Open your browser console and run:
```javascript
// In browser DevTools console
import('./src/lib/supabaseTest.js').then(module => {
  module.testSupabaseConnection().then(result => {
    console.log('Connection test result:', result);
  });
});
```

Or add this to any component and check the console:
```javascript
import { testSupabaseConnection, testAuthFlow } from '@/lib/supabaseTest.js';

// On component mount
useEffect(() => {
  testSupabaseConnection();
}, []);
```

### Step 2: Check Your .env File
Verify that `.env` file contains:
```
VITE_SUPABASE_URL=https://olmamqtkmlesowliheaq.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_L7e0YrYLXAcSguQdMhdgJw_dKce6Zpi
```

### Step 3: Check Supabase Dashboard

1. Go to https://app.supabase.com/
2. Select your project: **broker-platform-plus**
3. Go to **SQL Editor**
4. Check if the following tables exist:
   - ✅ profiles
   - ✅ deposits
   - ✅ withdrawals
   - ✅ trades
   - ✅ kyc_requests

If these tables **DO NOT EXIST**, follow Step 4 below.

---

## 🚀 Applying the Database Schema

### **CRITICAL STEP - If Tables Don't Exist:**

1. **Open Supabase Dashboard** → https://app.supabase.com/
2. **Select Project**: broker-platform-plus
3. **Go to SQL Editor** → Click **"New Query"**
4. **Copy and paste the entire contents** of `supabase_schema.sql` from your project root
5. **Click "Run"** to execute the schema

### Expected Output:
```
CREATE TABLE
CREATE TABLE
ALTER TABLE
CREATE POLICY
CREATE POLICY
CREATE POLICY
...
```

After running, you should see all 5 tables in the **Table Editor**.

---

## 🔐 Common Login/Registration Issues

### Issue 1: "PGRST116" Error - Tables Don't Exist
**Symptom**: Login/registration shows error about missing tables
**Solution**: Follow "Applying the Database Schema" section above

### Issue 2: "Invalid Email Format"
**Symptom**: Error even with valid email
**Check**: Email validation in `src/utils/validation.js`
```javascript
const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};
```

### Issue 3: "Password Too Weak"
**Symptom**: Registration fails on password validation
**Requirements**: Password must have:
- ✅ At least 8 characters
- ✅ At least 1 uppercase letter (A-Z)
- ✅ At least 1 number (0-9)
- ✅ At least 1 special character (!@#$%^&*)

Example valid password: `MyPassword123!`

### Issue 4: Registration Succeeds But Can't Login
**Symptom**: Can register but login fails with same credentials
**Causes**:
1. Profile not created automatically (database schema issue)
2. User not confirmed yet (check email for confirmation link)
3. Credentials mismatch (check caps lock, spaces)

**Solution**: 
- Check if you verified your email (Supabase sends confirmation email)
- Check browser console for detailed error messages
- Make sure database schema has been applied

### Issue 5: "No Profile Found" Warning
**Symptom**: User logs in but profile data is missing
**Cause**: Database schema not applied or trigger didn't fire
**Solution**: Apply the database schema (see above)

---

## 🧪 Testing the Full Flow

### Test 1: Connection Test
In browser console:
```javascript
// Load and run diagnostic
window.testSupabaseConnection?.();
```

### Test 2: Full Auth Flow
In browser console:
```javascript
// This will create a test user and attempt login
window.testAuthFlow?.('test@example.com', 'TestPassword123!');
```

### Test 3: Check Recent Signups in Dashboard
1. Go to Supabase Dashboard
2. Go to **Authentication** → **Users**
3. You should see any newly registered users
4. Check if they have a confirmation status

---

## 📊 Debugging Checklist

- [ ] `.env` file exists with correct Supabase URL and key
- [ ] Database schema has been applied (all tables exist in Supabase)
- [ ] Email validation is working (test@example.com format)
- [ ] Password meets requirements (8+ chars, uppercase, number, special char)
- [ ] Browser console shows no errors
- [ ] Supabase project credentials are correct
- [ ] Users table exists in Supabase Authentication
- [ ] Profiles trigger is creating profiles on signup
- [ ] Row Level Security (RLS) policies are enabled

---

## 📝 Code Changes Made

Recent fixes to authentication flow:

### 1. **Login.jsx** - Fixed async handling
- ✅ Changed from setTimeout to proper async/await handling
- ✅ Now correctly awaits the login promise
- ✅ Proper error handling with catch blocks

### 2. **Register.jsx** - Fixed async handling
- ✅ Changed from setTimeout to proper async/await handling  
- ✅ Now correctly awaits the register promise
- ✅ Proper error handling with catch blocks

### 3. **AuthContext.jsx** - Enhanced error handling
- ✅ Better handling of missing profiles
- ✅ Clearer error messages for debugging
- ✅ Graceful fallback when profile doesn't exist

### 4. **supabaseTest.js** - New diagnostic tool
- ✅ Tests all database tables
- ✅ Tests authentication flow
- ✅ Provides clear error messages
- ✅ Helps identify schema issues

---

## 🎯 Next Steps

1. **Verify Schema is Applied**: Check Supabase dashboard for tables
2. **Test Connection**: Run `testSupabaseConnection()` in console
3. **Test Registration**: Try creating a new account
4. **Test Login**: Try logging in with the account
5. **Check Console**: Look for any error messages

If you still see issues after applying the schema, the error messages in the browser console will help identify what's wrong.

---

## 📞 Support Resources

- **Supabase Docs**: https://supabase.com/docs
- **Supabase Auth**: https://supabase.com/docs/guides/auth
- **Row Level Security**: https://supabase.com/docs/guides/auth/row-level-security
- **JavaScript Client**: https://supabase.com/docs/reference/javascript
