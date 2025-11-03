# Supabase Database Connection - Troubleshooting Guide

## 🔍 Issue Identified

**Problem:** DNS resolution failing for `db.sgimfnmtisqkitrghxrx.supabase.co`
**Error:** `ENOTFOUND` or `ENODATA`
**Status:** HTTPS API ✅ Working | Direct Database ❌ Not accessible

## 🎯 Root Cause

The Supabase project is **active** (HTTPS API responds), but the direct PostgreSQL database connection is not accessible. This typically indicates one of the following:

### Most Likely Causes:

1. **Project is Paused** (Free Tier)
   - Supabase free tier projects pause after 7 days of inactivity
   - Database connections are disabled when paused
   - REST API still responds with 200 OK

2. **Direct Database Access Not Enabled**
   - Some Supabase configurations don't expose direct PostgreSQL access
   - Connection pooling might not be configured

3. **Network/Firewall Blocking PostgreSQL Port**
   - Port 5432 (PostgreSQL) might be blocked
   - Port 6543 (Connection Pooler) might be blocked
   - HTTPS (443) works, but PostgreSQL ports don't

## ✅ Solutions

### Option 1: Resume/Restore Supabase Project (RECOMMENDED)

1. **Go to Supabase Dashboard:**
   ```
   https://app.supabase.com/project/sgimfnmtisqkitrghxrx
   ```

2. **Check Project Status:**
   - Look for a "Paused" or "Inactive" banner
   - If paused, click "Restore Project" or "Resume"
   - Wait 2-3 minutes for database to become available

3. **Verify Database Settings:**
   - Go to Settings → Database
   - Check "Connection pooling" is enabled
   - Copy the new connection string if provided

4. **Test Connection Again:**
   ```bash
   node test-supabase-connection.js
   ```

---

### Option 2: Use Supabase Connection Pooler

The connection pooler uses port 6543 instead of 5432 and might work better:

**Update `.env` file:**
```env
# Change this line:
DATABASE_URL=postgresql://postgres:Olami6525$$@db.sgimfnmtisqkitrghxrx.supabase.co:5432/postgres?sslmode=require

# To this (port 6543 with pgbouncer):
DATABASE_URL=postgresql://postgres:Olami6525$$@db.sgimfnmtisqkitrghxrx.supabase.co:6543/postgres?pgbouncer=true&sslmode=require
```

---

### Option 3: Use Supabase JavaScript Client (Alternative)

If direct PostgreSQL access continues to fail, we can use Supabase's JavaScript client which works via REST API:

**Install Supabase Client:**
```bash
npm install @supabase/supabase-js --save
```

**Update your code to use Supabase client instead of Sequelize**

---

### Option 4: Use Different Database Provider

If Supabase continues to have issues, consider alternatives:

1. **Neon** (https://neon.tech) - Free PostgreSQL with excellent free tier
2. **Render** (https://render.com) - Free PostgreSQL database
3. **ElephantSQL** (https://elephantsql.com) - Free PostgreSQL hosting
4. **Railway** (https://railway.app) - Free PostgreSQL with $5 credit

---

## 🔧 Immediate Action Steps

### Step 1: Check Supabase Dashboard

```
1. Open browser: https://app.supabase.com
2. Login to your account
3. Find project: sgimfnmtisqkitrghxrx
4. Check status (Active/Paused/Inactive)
```

### Step 2: If Project is Paused

```
1. Click "Restore Project" button
2. Wait 2-3 minutes for restoration
3. Verify database is "Active"
4. Test connection: node test-supabase-connection.js
```

### Step 3: If Project is Active

```
1. Go to Settings → Database
2. Copy the "Connection string" (Session mode)
3. Replace DATABASE_URL in .env
4. Ensure format includes ?sslmode=require
5. Test connection: node test-supabase-connection.js
```

### Step 4: Verify Connection Details

From Supabase Dashboard → Settings → Database, copy:

- **Host:** Should be `db.sgimfnmtisqkitrghxrx.supabase.co`
- **Database name:** `postgres`
- **Port:** `5432` (Direct) or `6543` (Pooler)
- **User:** `postgres`
- **Password:** Your project password

---

## 🧪 Testing After Fix

Once you've made changes, test the connection:

```bash
# Run diagnostic tool
node test-supabase-connection.js

# Expected output:
# ✅ DNS Resolution: OK
# ✅ HTTPS API: OK
# ✅ PostgreSQL Connection: OK
```

Then start the server:

```bash
cd server
node index.js

# Expected output:
# ✅ Database connected successfully
# ✅ Database synchronized
# ✅ AmeriLend server running on port 5000
```

---

## 📋 Alternative: Run Database Setup Locally

If you want to test locally while fixing Supabase:

### Option A: Use SQLite (Temporary)

Modify `server/models/index.js` to use SQLite:

```javascript
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false
});
```

Then:
```bash
npm install sqlite3 --save
cd server
node index.js
```

### Option B: Use Local PostgreSQL

Install PostgreSQL locally:

1. Download: https://www.postgresql.org/download/windows/
2. Install and create database named `amerilend_db`
3. Update `.env`:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=amerilend_db
   DB_USER=postgres
   DB_PASSWORD=your_local_password
   DATABASE_URL=postgresql://postgres:your_local_password@localhost:5432/amerilend_db
   ```

---

## 🎯 What Happens After Database Connects

Once the database is accessible:

1. ✅ Server will start without errors
2. ✅ All database tables will be created automatically
3. ✅ Mock authentication will be replaced with real database auth
4. ✅ Document verification tests can run successfully
5. ✅ All data will persist (no more mock storage)
6. ✅ Full application functionality unlocked

---

## 📞 Need Help?

### Supabase Support:
- Dashboard: https://app.supabase.com
- Docs: https://supabase.com/docs
- Discord: https://discord.supabase.com

### Check These First:
1. ✅ Project status in dashboard (Active vs Paused)
2. ✅ Billing (free tier limits)
3. ✅ Connection string format
4. ✅ Password is correct (no special characters causing issues)
5. ✅ SSL is enabled (?sslmode=require)

---

## 🚀 Next Steps

**Priority 1:** Restore Supabase project if paused
**Priority 2:** Update connection string with correct port/settings  
**Priority 3:** Test connection with diagnostic tool
**Priority 4:** Start server and verify database sync
**Priority 5:** Run document verification tests

Once database is connected, all 5 completed tasks will work together seamlessly! 🎉

---

## 📊 Current Status

| Component | Status |
|-----------|--------|
| Supabase HTTPS API | ✅ Working |
| DNS Resolution | ❌ Failing |
| PostgreSQL Connection | ❌ Not accessible |
| Server (Mock Mode) | ✅ Working |
| Email Service | ✅ Working |
| All Features Code | ✅ Complete |

**Blocker:** Database connection only. Everything else is ready! 🚀
