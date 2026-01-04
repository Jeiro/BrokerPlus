# Supabase Integration Guide

## ✅ Setup Completed

The Supabase integration has been successfully initialized for the broker-platform project.

### Files Created/Updated

1. **`.env`** - Environment variables with Supabase credentials
   - `VITE_SUPABASE_URL=https://olmamqtkmlesowliheaq.supabase.co`
   - `VITE_SUPABASE_ANON_KEY=sb_publishable_L7e0YrYLXAcSguQdMhdgJw_dKce6Zpi`

2. **`supabase_schema.sql`** - Database schema file containing:
   - `profiles` table - User profiles with balances and KYC status
   - `deposits` table - Deposit requests and approvals
   - `withdrawals` table - Withdrawal requests
   - `trades` table - Trading records
   - `kyc_requests` table - KYC submission tracking
   - Row Level Security (RLS) policies for all tables
   - Triggers for automatic profile creation on signup

3. **`src/lib/supabaseClient.js`** - Supabase client initialization
   - Imports environment variables
   - Creates and exports Supabase client instance

4. **`src/lib/supabaseTest.js`** - Test file to verify database connection

5. **`.gitignore`** - Updated to exclude `.env` files from version control

6. **`package.json`** - Added `@supabase/supabase-js` dependency

## 🚀 Next Steps to Complete Integration

### Step 1: Execute SQL Schema in Supabase Dashboard

1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Log in with your credentials
3. Navigate to your project: `broker-platform-plus`
4. Go to **SQL Editor** → Click **"New Query"**
5. Copy the entire contents of `supabase_schema.sql`
6. Paste it into the SQL editor
7. Click **"Run"** to execute all migrations

**This will:**
- Create all 5 required tables
- Enable Row Level Security (RLS)
- Set up all security policies
- Create the trigger for automatic profile creation on user signup

### Step 2: Verify Tables in Supabase

After running the schema, verify in the Supabase Dashboard:

1. Go to **Table Editor**
2. You should see the following tables:
   - `profiles`
   - `deposits`
   - `withdrawals`
   - `trades`
   - `kyc_requests`

### Step 3: Install Supabase Extension in VS Code (Optional but Recommended)

1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "Supabase"
4. Install the official **Supabase extension** by Supabase
5. Sign in with your Supabase account
6. You'll now have direct database access from VS Code

## 📝 Using Supabase in Your React Components

### Example: Import and use Supabase client

```javascript
import { supabase } from '../lib/supabaseClient.js';

// Fetch profiles
const { data, error } = await supabase
  .from('profiles')
  .select('*');

// Insert a deposit
const { error } = await supabase
  .from('deposits')
  .insert([{ user_id: userId, amount: 100, currency: 'BTC' }]);

// Update trade status
const { error } = await supabase
  .from('trades')
  .update({ status: 'executed' })
  .eq('id', tradeId);
```

## 🔐 Security Notes

- **Environment Variables**: The `.env` file containing your credentials is already excluded from git (updated in `.gitignore`)
- **Row Level Security**: All tables have RLS enabled with policies for user/admin access control
- **Anonymous Key**: Only the public anonymous key is in `.env`, which has limited access
- **Service Role Key**: Keep the service role key private and use it only on the backend

## 🧪 Testing the Connection

You can test the Supabase connection by importing and running:

```javascript
import { testSupabaseConnection } from './lib/supabaseTest.js';

testSupabaseConnection();
```

This will verify:
- ✅ Auth status
- ✅ Profiles table access
- ✅ Deposits table access
- ✅ Withdrawals table access
- ✅ Trades table access
- ✅ KYC requests table access

## 📊 Database Schema Overview

### profiles
- Stores user information
- Tracks crypto balances (BTC, ETH, USDT, USD)
- Stores KYC verification status
- Linked to auth.users via UUID

### deposits
- Records deposit requests
- Tracks transaction hash and proof images
- Stores approval status with admin notes
- Used for deposit verification flow

### withdrawals
- Records withdrawal requests
- Stores wallet address for transfers
- Tracks processing status
- Used for withdrawal approval workflow

### trades
- Records buy/sell trades
- Stores pair, amount, price, and total
- Tracks execution status
- Used for trade history and analytics

### kyc_requests
- Stores KYC document submissions
- Tracks document type and images
- Stores verification status
- Used for KYC verification workflow

## ⚙️ Environment Variables

Keep these secure and never commit to version control:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

Create a `.env.local` file with these during development if you need to override values.

## 🔗 Useful Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase VS Code Extension](https://marketplace.visualstudio.com/items?itemName=supabase.supabase)

## ✅ Integration Status

- ✅ Environment variables configured
- ✅ Supabase client library installed
- ✅ Client initialization file created
- ✅ Database schema file created
- ⏳ **PENDING**: Execute SQL schema in Supabase Dashboard (manual step)
- ⏳ **PENDING**: Verify tables exist in dashboard
- ⏳ **OPTIONAL**: Install Supabase VS Code extension for UI verification
