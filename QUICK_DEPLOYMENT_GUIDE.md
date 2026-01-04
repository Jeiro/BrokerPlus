# QUICK DEPLOYMENT GUIDE
**Last Updated:** January 4, 2026

---

## 🚀 5-MINUTE SETUP

### Step 1: Create Supabase Project (2 min)
1. Go to [https://supabase.com](https://supabase.com)
2. Sign up / Log in
3. Click "New Project"
4. Name it: `broker-platform`
5. Create strong database password
6. Wait for setup (~3 minutes)

### Step 2: Get API Keys (1 min)
1. Go to Settings → API
2. Copy **Project URL** → Save as `VITE_SUPABASE_URL`
3. Copy **anon public** key → Save as `VITE_SUPABASE_ANON_KEY`

### Step 3: Create .env.local (30 seconds)
In project root, create file `.env.local`:
```plaintext
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGc...
```

### Step 4: Apply Database Schema (1.5 min)
1. In Supabase, go to SQL Editor
2. Click "New Query"
3. Copy contents of `supabase_schema.sql`
4. Paste into editor
5. Click "Run"
6. ✅ Done! Tables created automatically

---

## 🧪 TESTING CHECKLIST

### Before Deploying to Production

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
```

Navigate to [http://localhost:5173](http://localhost:5173)

**Test Flows:**

- [ ] Register new account
  - Go to /register
  - Fill in name, email, password
  - Should see success message

- [ ] Login with account
  - Go to /login
  - Enter email/password from registration
  - Should redirect to /dashboard
  - See "Good Morning/Afternoon/Evening [Name]"

- [ ] Check Balance Display
  - On dashboard, see balance cards (USD, BTC, ETH, USDT)
  - All should show 0 (you haven't deposited yet)

- [ ] Try Deposit
  - Click "Deposit" in navbar
  - Select BTC, enter 0.001, enter sample tx hash
  - Submit form
  - Should see "Deposit request submitted"

- [ ] Check Pending Withdrawal
  - Click "Withdraw"
  - Try to withdraw 100 USD
  - Should see "Insufficient balance" error ✅

- [ ] Create Admin Account
  - Register another account for admin testing
  - Go to Supabase Dashboard
  - Tables → profiles
  - Find the new user row
  - Click edit, change role to "admin", Save
  - Logout/Login again with admin account

- [ ] Test Admin Panel
  - Login with admin account
  - Should see "Admin Dashboard" in navbar
  - Click it
  - Should see Analytics and pending transactions
  - Click "Manage Deposits" to approve test deposit
  - Approve it (this would normally credit the user's balance)

---

## 📦 PRODUCTION BUILD

```bash
# Build optimized version
npm run build

# This creates 'dist' folder with all assets ready for deployment
```

---

## 🌐 DEPLOY OPTIONS

### Option A: Vercel (Easiest, Recommended)

1. Push code to GitHub
2. Go to [https://vercel.com](https://vercel.com)
3. Click "New Project"
4. Import GitHub repo
5. Add Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Click "Deploy"
7. ✅ Live in 2-3 minutes!
8. Get free domain or add custom domain

**Pros:** Free tier, auto-deploys on push, built-in edge network  
**Cons:** Limited free tier (100 GB/month bandwidth)

### Option B: Netlify

1. Push code to GitHub
2. Go to [https://netlify.com](https://netlify.com)
3. Click "New site from Git"
4. Connect GitHub repo
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Add Environment Variables (same as Vercel)
7. Deploy
8. ✅ Live!

**Pros:** Free tier, excellent for static sites, good CDN  
**Cons:** Limited free tier functions

### Option C: Self-Hosted VPS ($5/month)

1. Rent VPS (DigitalOcean, Linode, AWS)
2. Install Node.js and nginx
3. Clone repo on server
4. Create `.env.local` with credentials
5. Run `npm install && npm run build`
6. Configure nginx to serve `dist/` folder
7. Add SSL cert (Let's Encrypt, free)
8. ✅ Live!

**Pros:** Full control, potentially cheaper at scale  
**Cons:** Need server knowledge, more maintenance

---

## 🔒 SECURITY CHECKLIST BEFORE LAUNCH

- [ ] `.env.local` in `.gitignore` (secrets never in repo)
- [ ] HTTPS enabled (automatic on Vercel/Netlify)
- [ ] Supabase RLS policies enabled (auto-enabled if schema applied)
- [ ] Admin account has strong password
- [ ] Password reset flow configured (optional in Supabase)
- [ ] Error messages don't reveal sensitive info
- [ ] Backups enabled (auto on Supabase Pro)

---

## 📊 MONITORING AFTER LAUNCH

**First Week:**
- Monitor for errors in console (Supabase logs)
- Check transaction success rates
- Test with multiple concurrent users
- Verify RLS is blocking unauthorized access

**Ongoing:**
- Monitor Supabase usage (database rows, API calls)
- Review admin actions in transaction history
- Check for suspicious withdrawal patterns
- Monthly security audit of RLS policies

---

## 🆘 TROUBLESHOOTING

### "Cannot find module 'supabase'"
```bash
npm install
```

### "Supabase not connected"
- Check `.env.local` exists in root directory
- Verify `VITE_SUPABASE_URL` is correct
- Verify `VITE_SUPABASE_ANON_KEY` is correct
- Restart dev server: `npm run dev`

### "Tables don't exist"
- Check supabase_schema.sql was executed
- Go to Supabase → SQL Editor → See recent queries
- Manually run the schema again if needed

### "Users can't register"
- Check email validation is working in Supabase
- Check if email confirmation is required (disable in Auth settings if testing)
- Look at Supabase logs for error details

### "Balance not updating"
- Check RLS policies in Supabase
- Ensure admin has role='admin' in profiles table
- Verify approveDeposit function ran without errors

---

## 📞 SUPPORT RESOURCES

**Supabase Documentation:**  
https://supabase.com/docs

**React Router Documentation:**  
https://reactrouter.com

**Tailwind CSS Documentation:**  
https://tailwindcss.com

**Vite Documentation:**  
https://vite.dev

---

## ✅ FINAL CHECKLIST

Before telling your users to signup:

- [ ] Dev server runs with no errors: `npm run dev`
- [ ] Production build completes: `npm run build`
- [ ] Supabase project created and accessible
- [ ] Database schema applied (all tables visible)
- [ ] .env.local configured with real credentials
- [ ] Registration tested (new user can signup)
- [ ] Login tested (can sign back in)
- [ ] Admin account created and role set to "admin"
- [ ] Admin can approve transactions
- [ ] RLS policies verified (user can't see other user's data)
- [ ] Deployed to hosting (Vercel/Netlify/VPS)
- [ ] SSL/HTTPS working
- [ ] Custom domain pointing correctly
- [ ] Mobile responsive (tested on phone)

---

## 🎉 LAUNCH TIME!

Once all above is complete:

1. Share URL with beta testers
2. Monitor logs for errors
3. Gather feedback
4. Fix any issues
5. Full public launch

**Congratulations! Your production broker platform is live! 🚀**
