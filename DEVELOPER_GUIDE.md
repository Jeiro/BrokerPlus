# BROKER PLATFORM PLUS - DEVELOPER GUIDE
**Version:** 1.0  
**Last Updated:** January 4, 2026  
**Status:** Production Ready

---

## 📖 PURPOSE

This guide helps developers understand the architecture, maintain the codebase, and extend features for the Broker Platform Plus cryptocurrency and forex trading platform.

---

## 🏗️ ARCHITECTURE OVERVIEW

### Three-Layer Architecture

```
┌─────────────────────────────────────────────┐
│         React Frontend (Vite)               │
│  ├── Components (User, Admin, Auth)        │
│  ├── Context API (AuthContext, DataContext)│
│  └── Hooks & Utilities                     │
└──────────────┬──────────────────────────────┘
               │ HTTP/JSON
┌──────────────┴──────────────────────────────┐
│      Supabase Backend (PostgreSQL)          │
│  ├── Auth System (JWT)                     │
│  ├── Database (5 tables)                   │
│  ├── RLS Policies (Row Level Security)     │
│  └── Real-time Subscriptions               │
└─────────────────────────────────────────────┘
```

### Data Flow

```
User Action
    ↓
React Component (e.g., Deposit.jsx)
    ↓
useContext(DataContext) or useAuth()
    ↓
Supabase Client API Call
    ↓
Database Check (RLS Policy)
    ↓
Operation Succeeds/Fails
    ↓
State Updated via Context
    ↓
Component Re-renders
```

---

## 📁 CODEBASE STRUCTURE

### Frontend (src/)

```
src/
├── App.jsx                           Main routing component
├── main.jsx                          React entry point
│
├── context/
│   ├── AuthContext.jsx              Authentication & session state
│   └── DataContext.jsx              Transactions & admin operations
│
├── components/
│   ├── auth/
│   │   ├── Login.jsx               User login form
│   │   ├── Register.jsx            User registration form
│   │   └── ProtectedRoute.jsx      Route guard for auth
│   │
│   ├── user/
│   │   ├── Dashboard.jsx           Main user dashboard
│   │   ├── Deposit.jsx             Deposit submission form
│   │   ├── Withdraw.jsx            Withdrawal request form
│   │   ├── Trade.jsx               Trading interface
│   │   ├── Portfolio.jsx           Portfolio overview
│   │   ├── TransactionHistory.jsx  User's transaction history
│   │   └── Profile.jsx             User profile settings
│   │
│   ├── admin/
│   │   ├── AdminDashboard.jsx      Admin overview & analytics
│   │   ├── PendingDeposits.jsx     Approve/reject deposits
│   │   ├── PendingWithdrawals.jsx  Process withdrawals
│   │   ├── PendingTrades.jsx       Execute/reject trades
│   │   ├── UserManagement.jsx      Manage user accounts
│   │   └── Analytics.jsx           Advanced analytics
│   │
│   └── shared/
│       ├── Navbar.jsx              Top navigation bar
│       ├── Sidebar.jsx             Side navigation
│       ├── LiveChat.jsx            Customer support widget
│       ├── DebugPanel.jsx          Development debug info
│       ├── ErrorBoundary.jsx       Error handling wrapper
│       ├── LoadingSkeleton.jsx     Skeleton loading component
│       ├── Modal.jsx               Reusable modal component
│       ├── PriceChart.jsx          Chart for price data
│       └── StatusBadge.jsx         Transaction status display
│
├── context/
│   ├── AuthContext.jsx             User auth state
│   └── DataContext.jsx             Application data
│
├── hooks/
│   ├── useAuth.js                  Auth hook (wraps useContext)
│   └── usePrices.js                Price data hook
│
├── lib/
│   ├── supabaseClient.js           Supabase initialization
│   └── setupChecker.js             Environment verification
│
├── services/
│   ├── api.js                      API utilities
│   ├── cryptoService.js            Fetch crypto prices (CoinGecko)
│   └── forexService.js             Fetch forex rates
│
├── utils/
│   ├── constants.js                Application constants
│   └── validation.js               Form validation functions
│
├── styles/
│   └── (Tailwind CSS classes)
│
├── assets/
│   └── (Images, icons, etc.)
│
├── App.css                         Global app styles
├── App.jsx                         Root component
├── index.css                       Global styles
├── index.js                        Module entry
└── main.jsx                        React DOM render
```

### Database (supabase_schema.sql)

```sql
profiles                 # User accounts with balances
├── id (UUID, PK, FK→auth.users)
├── email
├── full_name
├── role (user/admin)
├── balance_btc, balance_usdt, balance_eth, balance_usd
├── kyc_status
└── created_at

deposits                 # Deposit requests
├── id (UUID, PK)
├── user_id (FK→profiles)
├── amount, currency
├── tx_hash, proof_image
├── status (pending/approved/rejected)
├── admin_note
├── created_at, approved_at

withdrawals              # Withdrawal requests
├── id (UUID, PK)
├── user_id (FK→profiles)
├── amount, currency, wallet_address
├── status (pending/approved/rejected)
├── admin_note
├── created_at, processed_at

trades                   # Trade orders
├── id (UUID, PK)
├── user_id (FK→profiles)
├── type (buy/sell), pair
├── amount, price, total
├── status (pending/completed/rejected)
├── admin_note
├── created_at, executed_at

kyc_requests             # Know Your Customer documents
├── id (UUID, PK)
├── user_id (FK→profiles)
├── type, document_number
├── front_image, back_image
├── status (pending/approved/rejected)
├── admin_note
└── created_at, updated_at
```

---

## 🔄 KEY FLOWS

### 1. User Registration Flow

```
Register.jsx
├── User enters: name, email, password
├── Frontend validates all fields
├── Calls: supabase.auth.signUp()
│   └── Supabase creates auth.users entry
│       └── Database trigger fires (handle_new_user)
│           └── Creates profiles row with default balance
├── Returns: success message
└── Redirects: /dashboard
```

**Code Location:** AuthContext.jsx → register() function

### 2. User Login Flow

```
Login.jsx
├── User enters: email, password
├── Frontend validates
├── Calls: supabase.auth.signInWithPassword()
│   └── Supabase Auth returns JWT tokens
│       └── SDK stores tokens in browser
├── AuthContext.fetchProfile()
│   └── Queries profiles table
│       └── Supabase RLS checks: WHERE auth.uid() = id
│           └── Returns user's profile with balance
├── AuthContext state updated (currentUser)
└── Redirects based on role: /dashboard (user) or /admin (admin)
```

**Code Location:** 
- AuthContext.jsx → login(), fetchProfile()
- Login.jsx → handleSubmit()

### 3. Deposit Submission Flow

```
Deposit.jsx (User Side)
├── User selects: currency (BTC, ETH, USDT)
├── User enters: amount, tx_hash, proof_image
├── Frontend validates
├── Calls: DataContext.createDeposit()
│   └── Supabase inserts into deposits table
│       ├── user_id set to currentUser.id
│       ├── status set to 'pending'
│       └── RLS checks: WHERE auth.uid() = user_id
└── Success: "Deposit submitted" → Redirects /dashboard

Admin Dashboard (Admin Side)
├── Admin navigates: /admin/deposits
├── DataContext.loadData() fetches all deposits (RLS bypass)
├── Admin sees pending deposits with user emails
├── Admin clicks "Approve"
│   └── Calls: DataContext.approveDeposit()
│       ├── Updates deposit status → 'approved'
│       ├── Fetches user's profile
│       ├── Adds amount to balance_[currency]
│       └── Updates profiles table
├── Admin can add note
└── User sees updated balance next login
```

**Code Location:**
- Deposit.jsx → handleSubmit()
- DataContext.jsx → createDeposit(), approveDeposit()
- PendingDeposits.jsx → approval UI

### 4. Withdrawal Request Flow

```
Withdraw.jsx (User Side)
├── User selects: currency
├── User enters: amount, wallet_address
├── System displays: fee (0.5%), net amount
├── Frontend validates:
│   ├── Check: amount >= MIN_WITHDRAWAL[currency]
│   ├── Check: currentUser.balance[currency] >= amount
│   └── Check: wallet_address format valid
├── Calls: DataContext.createWithdrawal()
│   ├── Backend re-validates balance
│   └── Inserts into withdrawals table if valid
│       └── RLS: WHERE auth.uid() = user_id
└── Success: "Withdrawal submitted" → Redirects /dashboard

Admin Dashboard (Admin Side)
├── Admin navigates: /admin/withdrawals
├── DataContext.loadData() fetches all withdrawals
├── Admin sees pending requests with amounts & wallets
├── Admin clicks "Approve"
│   └── Calls: DataContext.approveWithdrawal()
│       ├── Fetches user's profile
│       ├── Checks: balance >= withdrawal amount
│       ├── Deducts amount from balance
│       ├── Updates withdrawal status → 'approved'
│       └── Updates profiles table
├── (Optional) Payment processed by external system
└── User balance permanently reduced
```

**Code Location:**
- Withdraw.jsx → handleSubmit()
- DataContext.jsx → createWithdrawal(), approveWithdrawal()
- PendingWithdrawals.jsx → approval UI

---

## 🔐 SECURITY ARCHITECTURE

### Authentication (User Level)

```
Frontend (Browser)
├── User logs in
├── Supabase.auth returns JWT token
└── SDK stores token in browser localStorage/sessionStorage

Every API Request
├── Token automatically included in request headers
├── Supabase verifies token signature
├── auth.uid() extracted from token
└── RLS policies use auth.uid() to filter data
```

### Authorization (Data Level)

```
RLS Policy Example:
CREATE POLICY "Users can see own deposits"
ON deposits FOR SELECT
USING (auth.uid() = user_id)

When User Queries:
1. User submits: SELECT * FROM deposits
2. Supabase intercepts
3. Adds condition: WHERE auth.uid() = user_id
4. Result: User only sees own deposits
5. Attempt to cheat: Supabase still enforces RLS
   └── Query returns 0 rows regardless of params
```

### Admin Bypass Pattern

```
RLS Policy for Admin:
CREATE POLICY "Admins see all deposits"
ON deposits FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
)

When Admin Queries:
1. Admin submits: SELECT * FROM deposits
2. Supabase checks: Is auth.uid() an admin?
3. Yes → Returns all deposits
4. No → RLS blocks, returns 0 rows
5. Admin cannot cheat: Role stored in database, controlled by other admins
```

### Balance Protection

```
User tries to hack balance:
1. Frontend: currentUser.balance = { USD: 999999 }
   └── This only affects local state, doesn't update database
2. User tries: Direct Supabase update
   └── RLS policy blocks (only profiles with id=user_id can update own profile)
3. User tries: SQL injection
   └── Supabase parameterized queries prevent this
4. Only way to update: Admin approval via updateProfile()
   └── This logs the action with admin_id + timestamp
```

---

## 🛠️ ADDING NEW FEATURES

### Example: Add Email Notifications

**Step 1: Update Database Schema**
```sql
ALTER TABLE profiles ADD COLUMN email_notifications_enabled BOOLEAN DEFAULT true;
ALTER TABLE transactions ADD COLUMN notification_sent_at TIMESTAMP;
```

**Step 2: Create Notification Service**
```javascript
// src/services/emailService.js
export const sendDepositApprovalEmail = async (userEmail, amount) => {
  // Call your email provider (SendGrid, Mailgun, etc.)
  // Or: Create Supabase Edge Function to handle this
};
```

**Step 3: Update DataContext**
```javascript
const approveDeposit = async (depositId) => {
  // ... existing approval code ...
  
  // Add notification
  if (user.email_notifications_enabled) {
    await sendDepositApprovalEmail(user.email, deposit.amount);
    
    // Log that notification was sent
    await supabase
      .from('deposits')
      .update({ notification_sent_at: new Date() })
      .eq('id', depositId);
  }
};
```

**Step 4: Add UI Option (Optional)**
```jsx
// In Profile.jsx
<label className="flex items-center space-x-2">
  <input 
    type="checkbox" 
    checked={emailNotifications}
    onChange={(e) => updateProfile({ email_notifications_enabled: e.target.checked })}
  />
  <span>Receive email notifications</span>
</label>
```

### Example: Add SMS 2FA for Admins

**Step 1: Add Column**
```sql
ALTER TABLE profiles ADD COLUMN phone_number TEXT;
ALTER TABLE profiles ADD COLUMN two_factor_enabled BOOLEAN DEFAULT false;
```

**Step 2: Create 2FA Service**
```javascript
// src/services/twoFactorService.js
import twilio from 'twilio'; // or your SMS provider

export const sendTwoFactorCode = async (phone) => {
  const code = Math.random().toString().slice(2, 8);
  // Store code in temporary table with expiry
  await supabase.from('temp_2fa_codes').insert({
    phone,
    code,
    expires_at: new Date(Date.now() + 5 * 60000) // 5 min
  });
  // Send via SMS
  await twilioClient.messages.create({
    body: `Your 2FA code: ${code}`,
    to: phone,
    from: process.env.TWILIO_PHONE
  });
};
```

**Step 3: Protect Admin Routes**
```jsx
// components/auth/ProtectedRoute.jsx
if (adminOnly && !isAdmin) {
  if (twoFactorRequired && !verified2FA) {
    return <TwoFactorForm />;
  }
}
```

### Example: Add Transaction Export to CSV

**Step 1: Create Export Utility**
```javascript
// src/utils/exportService.js
export const exportTransactionsToCSV = (transactions) => {
  const csv = [
    ['ID', 'Type', 'Amount', 'Currency', 'Status', 'Date'],
    ...transactions.map(t => [
      t.id,
      t.type,
      t.amount,
      t.currency,
      t.status,
      t.created_at
    ])
  ];
  
  const csvContent = csv.map(row => row.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `transactions-${Date.now()}.csv`;
  a.click();
};
```

**Step 2: Add Button to Component**
```jsx
<button onClick={() => exportTransactionsToCSV(deposits)}>
  Export as CSV
</button>
```

---

## 🧪 TESTING GUIDELINES

### Frontend Testing

**Manual Testing Checklist:**
```
Authentication
- [ ] Register new account
- [ ] Verify email (if enabled)
- [ ] Login with email/password
- [ ] Logout clears session
- [ ] Session persists on refresh
- [ ] Admin redirect to /admin
- [ ] User redirect to /dashboard

Transactions
- [ ] Submit deposit (all currencies)
- [ ] See pending status
- [ ] Submit withdrawal with insufficient balance → Error
- [ ] Submit withdrawal with sufficient balance → Pending
- [ ] Submit trade
- [ ] View transaction history

Admin
- [ ] Login as admin
- [ ] See /admin/deposits, /admin/withdrawals, /admin/trades
- [ ] Approve deposit → User balance updates
- [ ] Reject deposit with note
- [ ] Approve withdrawal → User balance deducts
- [ ] Manage users

Mobile
- [ ] Test on iPhone/Android
- [ ] Test on tablet
- [ ] All buttons clickable
- [ ] Forms responsive
- [ ] No horizontal scroll
```

**Automated Testing (Future):**
```javascript
// tests/components/Login.test.jsx
import { render, screen } from '@testing-library/react';
import Login from '../components/auth/Login';

test('renders login form', () => {
  render(<Login />);
  expect(screen.getByText('Welcome Back')).toBeInTheDocument();
});

test('validates email', () => {
  render(<Login />);
  const emailInput = screen.getByPlaceholderText('you@example.com');
  fireEvent.change(emailInput, { target: { value: 'invalid' } });
  fireEvent.click(screen.getByText('Sign In'));
  expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
});
```

### Database Testing

```sql
-- Check RLS is working
SELECT * FROM deposits WHERE auth.uid() != user_id;
-- Should return 0 rows if user is not admin

-- Check trigger works
INSERT INTO auth.users (...) VALUES (...);
SELECT * FROM profiles WHERE id = <new_user_id>;
-- Should auto-create profile

-- Check data isolation
SELECT COUNT(*) FROM deposits;  -- Admin sees all
-- Non-admin query should see fewer or 0
```

---

## 📊 MONITORING IN PRODUCTION

### Key Metrics to Watch

```
Application Performance
├── Page Load Time (< 3 seconds target)
├── API Response Time (< 500ms target)
├── Error Rate (< 0.1% target)
└── User Session Duration

Database Health
├── Query Response Time
├── RLS Policy Overhead
├── Storage Usage
├── Backup Status

Security
├── Failed Login Attempts (spike = attack)
├── Unusual Balance Changes
├── Admin Action Frequency
├── Permission Denied (RLS blocks)

Business Metrics
├── User Registration Rate
├── Deposit Submission Rate
├── Withdrawal Approval Rate
└── Transaction Volume
```

### Using Supabase Dashboard

```
Settings → Database → Logs
├── API: See all requests/responses
├── Real-time: Check subscription activity
├── Storage: Monitor file usage

Settings → Auth → Users
├── See all registered users
├── Verify email validation

SQL Editor
├── Run manual queries
├── Test RLS policies
├── Monitor performance
```

---

## 🚀 DEPLOYING UPDATES

### Safe Deployment Process

```
1. Make changes locally
   └── Test thoroughly with `npm run dev`

2. Create git branch
   └── git checkout -b feature/new-feature

3. Commit with clear message
   └── git commit -m "Add email notifications"

4. Push to GitHub
   └── git push origin feature/new-feature

5. Create Pull Request
   └── For code review (in team setting)

6. Merge to main branch
   └── Triggers auto-deploy on Vercel/Netlify

7. Test in production
   └── Verify feature works with real Supabase data

8. Monitor for errors
   └── Check browser console, Supabase logs

9. Rollback if needed
   └── Revert commit, re-deploy
```

### Database Schema Updates

```
Important: Never break existing data!

SAFE: Add new columns with defaults
└── ALTER TABLE profiles ADD COLUMN new_field TEXT DEFAULT '';

UNSAFE: Remove columns
└── ALTER TABLE profiles DROP COLUMN ...

UNSAFE: Change column types
└── ALTER TABLE profiles ALTER COLUMN balance_btc TYPE TEXT;

SAFE: Add new tables
└── CREATE TABLE new_table (...);

Before deploying schema changes:
1. Test in development Supabase project
2. Backup production database
3. Apply changes during low-traffic time
4. Verify data integrity afterward
5. Have rollback plan ready
```

---

## 📚 CODE STYLE GUIDE

### Component Structure
```jsx
// Don't do this
function Dashboard() {
  return <div>Content</div>;
}

// Do this
const Dashboard = () => {
  const { currentUser, loading } = useContext(AuthContext);
  const { deposits } = useContext(DataContext);
  const [localState, setLocalState] = useState(null);

  useEffect(() => {
    // Fetch or setup
  }, []);

  if (loading) return <LoadingSkeleton />;
  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      {/* Well-organized JSX */}
    </div>
  );
};

export default Dashboard;
```

### Function Naming
```javascript
// Do this - Clear what it does
const createDeposit = async () => { }
const updateBalance = async () => { }
const formatCurrency = (amount) => { }

// Don't do this - Vague
const handleData = async () => { }
const process = async () => { }
const format = (val) => { }
```

### Error Handling
```javascript
// Do this - Clear error handling
try {
  const result = await supabase.from('table').select();
  if (result.error) {
    console.error('Failed to fetch:', result.error.message);
    return { success: false, message: result.error.message };
  }
  return { success: true, data: result.data };
} catch (error) {
  console.error('Unexpected error:', error);
  return { success: false, message: 'An unexpected error occurred' };
}

// Don't do this - Silent failures
const result = await supabase.from('table').select();
return result.data; // What if error?
```

---

## 🔍 DEBUGGING TIPS

### Common Issues & Solutions

**Issue: "User not authenticated"**
```
Check:
1. Is .env.local configured?
2. Did Supabase session check timeout?
   └── Increase timeout in AuthContext.jsx
3. Is token expired?
   └── Clear browser storage, re-login
```

**Issue: "Balance not updating"**
```
Check:
1. Does user have role='admin'?
   └── Check profiles table, role column
2. Did approveDeposit() return error?
   └── Check browser console for error details
3. Is RLS policy blocking?
   └── Manual test in SQL Editor
```

**Issue: "RLS policy error"**
```
Check:
1. Is table RLS enabled?
   └── SELECT: ... using (...)
2. Is policy syntax correct?
   └── Check supabase_schema.sql
3. Is auth.uid() defined?
   └── Only works if user is authenticated
```

**Issue: "Build fails"**
```
Fix:
1. npm install
2. npm run dev (check for JSX errors)
3. npm run build
4. Check vite.config.js is correct
5. Clear node_modules: rm -rf node_modules && npm install
```

### Browser DevTools Tips

```
Console
├── Check for error messages
├── Log currentUser state
└── Test API calls manually

Network
├── Check if requests go to Supabase
├── Verify response status (200 vs 401)
└── Look for slow requests (> 500ms)

Application
├── Check .env variables loaded
├── View localStorage (JWT tokens)
├── Monitor session storage
└── Check cookies (if using)

Redux DevTools (optional)
├── Time-travel debugging
├── State snapshot
└── Action replay
```

---

## 📞 COMMON TASKS

### Manually Create Test User
```sql
-- In Supabase SQL Editor
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, created_at
) VALUES (
  gen_random_uuid(),
  'test@example.com',
  crypt('password123', gen_salt('bf')),
  now(),
  now()
);
-- Note: Better to use Auth UI or API
```

### Grant Admin Access
```sql
UPDATE profiles SET role = 'admin' WHERE email = 'admin@example.com';
```

### View User's Transactions
```sql
SELECT * FROM deposits WHERE user_id = (SELECT id FROM profiles WHERE email = 'user@example.com');
SELECT * FROM withdrawals WHERE user_id = (SELECT id FROM profiles WHERE email = 'user@example.com');
```

### Manually Approve Deposit
```sql
UPDATE deposits 
SET status = 'approved', approved_at = now()
WHERE id = 'deposit_id_here';

-- Then manually update user balance
UPDATE profiles
SET balance_btc = balance_btc + 0.5
WHERE id = 'user_id_here';
```

---

## 🎓 LEARNING RESOURCES

### Key Technologies
- **React 19:** https://react.dev
- **Supabase:** https://supabase.com/docs
- **PostgreSQL RLS:** https://www.postgresql.org/docs/current/ddl-rowsecurity.html
- **Tailwind CSS:** https://tailwindcss.com/docs
- **Vite:** https://vite.dev

### Best Practices
- **React Patterns:** https://react.dev/reference
- **Database Design:** https://www.postgresql.org/docs/current/sql-createtable.html
- **API Security:** https://owasp.org/www-project-api-security/
- **Web Security:** https://developer.mozilla.org/en-US/docs/Web/Security

---

## 📝 CHANGELOG

### Version 1.0 (January 4, 2026)
- ✅ Initial production release
- ✅ Complete authentication system
- ✅ Deposit/withdrawal workflows
- ✅ Admin dashboard
- ✅ RLS security policies
- ✅ Database schema complete
- ✅ Responsive UI

### Future Versions
- v1.1: Email notifications
- v1.2: SMS 2FA for admins
- v1.3: Mobile app (React Native)
- v2.0: Real-time WebSocket updates

---

## ✅ CHECKLIST FOR NEW DEVELOPERS

When joining the project:

- [ ] Read this entire guide
- [ ] Clone repository
- [ ] Create .env.local with Supabase credentials
- [ ] Run `npm install`
- [ ] Run `npm run dev`
- [ ] Test registration and login locally
- [ ] Review database schema (supabase_schema.sql)
- [ ] Understand AuthContext and DataContext
- [ ] Review one feature end-to-end
- [ ] Ask questions in team chat

You're ready to contribute! 🚀

---

**Happy coding! Questions? Check the docs, review the code, or ask the team.**
