# 🚀 Quick Start Guide - Expense Tracker

## Prerequisites
- Node.js v20+
- npm or yarn
- SQLite

---

## ⚡ QUICK START (2 minutes)

### Step 1: Start Backend (Terminal 1)
```bash
cd expense-tracker-backend
npm run dev
```
✅ You should see: `Server running on port 3000`

### Step 2: Start Frontend (Terminal 2)
```bash
cd expense-tracker-frontend/expense-tracker-frontend
npm run dev
```
✅ You should see: `Local: http://localhost:5173`

### Step 3: Open Browser
Go to **http://localhost:5173**

---

## 📝 Testing Checklist

### 1. **Register** ✓
1. Click "Register" button
2. Enter email: `test@example.com`
3. Enter password: `password123`
4. Click Register
5. ✅ Should see "Registered successfully" and redirect to login

### 2. **Login** ✓
1. Enter email: `test@example.com`
2. Enter password: `password123`
3. Click Login
4. ✅ Should redirect to Dashboard

### 3. **Dashboard** ✓
1. You should see:
   - Total Income
   - Total Expense
   - Balance
2. ✅ All should show ₹0 (no transactions yet)

### 4. **Create Category** ✓
1. Go to Transactions page
2. Click "+ New Category"
3. Enter: `Groceries`
4. ✅ Should appear in Category dropdown
5. Repeat for: `Transport`, `Entertainment`, `Utilities`

### 5. **Add Transaction** ✓
1. Fill the form:
   - Amount: `500`
   - Type: `expense`
   - Description: `Bought groceries`
   - Category: Select `Groceries`
2. Click "Add"
3. ✅ Transaction appears in table

### 6. **Add Income** ✓
1. Fill the form:
   - Amount: `5000`
   - Type: `income`
   - Description: `Salary`
   - Category: (optional)
2. Click "Add"
3. ✅ Income transaction appears

### 7. **Check Dashboard Update** ✓
1. Go back to Dashboard
2. ✅ Should show:
   - Total Income: ₹5000
   - Total Expense: ₹500
   - Balance: ₹4500

### 8. **Delete Transaction** ✓
1. Go to Transactions
2. Click "Delete" on any transaction
3. Confirm deletion
4. ✅ Transaction removed from table

### 9. **Logout** ✓
1. Click "Logout" in navbar
2. ✅ Redirects to login page

---

## 🔍 Verify Integration

### Check Backend Is Running
```bash
curl http://localhost:3000/api/dashboard
# Should return: Cannot GET (if not logged in, which is expected)
```

### Check Frontend Connecting to Backend
1. Open DevTools (F12)
2. Go to Network tab
3. Perform any action (login, create transaction)
4. ✅ Should see API calls to `localhost:3000/api/...`

### Check JWT Token Stored
```javascript
// In browser console:
localStorage.getItem("token");
// Should return a long encoded string starting with "eyJ"
```

---

## 🆘 Troubleshooting

### Issue: "Cannot reach backend"
```
Error: Failed to connect to server
```
**Solution:**
- Check backend is running: `npm run dev` in backend folder
- Check port 3000 is available: `netstat -ano | findstr :3000`
- Restart backend

### Issue: "Invalid login"
```
Error: Cannot POST /api/auth/login
```
**Solution:**
- Make sure you registered first
- Check email and password are correct
- Check backend is showing "Server running on port 3000"

### Issue: "Cannot create transaction"
```
Error: Failed to create transaction
```
**Solution:**
- Make sure you're logged in (check localStorage token)
- Check all fields are filled (amount, type, description)
- Check backend is running
- Open DevTools → Network tab to see exact error

### Issue: "Dashboard shows no data"
```
Displays ₹0 for everything
```
**Solution:**
- This is normal if no transactions exist
- Create a transaction to see it update
- Check backend is responding: Network tab should show `/dashboard` call

### Issue: "Cannot see categories"
```
Category dropdown is empty
```
**Solution:**
- Click "+ New Category" to create one first
- Categories are per-user, so create at least one

---

## 📜 Project Structure

```
Expense Tracker/
├── expense-tracker-backend/          (Node.js + SQLite)
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── config/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── sql/
│   │   └── schema.sql                (Database schema)
│   ├── expense_tracker.db            (SQLite database)
│   ├── package.json
│   └── tsconfig.json
│
├── expense-tracker-frontend/
│   └── expense-tracker-frontend/     (React + Vite)
│       ├── src/
│       │   ├── pages/
│       │   │   ├── Login.tsx
│       │   │   ├── Register.tsx
│       │   │   ├── Dashboard.tsx
│       │   │   └── Transactions.tsx
│       │   ├── components/
│       │   │   └── Navbar.tsx
│       │   ├── services/
│       │   │   └── api.ts            (API configuration)
│       │   ├── App.tsx
│       │   └── main.tsx
│       ├── .env.local                (Backend URL config)
│       ├── package.json
│       └── index.html
│
└── INTEGRATION_GUIDE.md              (Full integration details)
```

---

## 🧪 Advanced Testing

### Test with Different Data
- Create multiple categories
- Add 10+ transactions
- Mix income and expenses
- Delete and observe balance update

### Test Error Scenarios
- Login with wrong password → Should show error
- Register with existing email → Should show error
- Create transaction without amount → Should show error
- In middle of transaction, logout → Should redirect to login

### Test Persistence
- Add a transaction
- Refresh page → Transaction should still be there
- Close browser and reopen → Data should persist (token cleared on browser close)

---

## 📊 API Endpoints Reference

| Method | Endpoint | Protected | Purpose |
|--------|----------|-----------|---------|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Login |
| GET | /api/transactions | Yes | List transactions |
| POST | /api/transactions | Yes | Create transaction |
| PUT | /api/transactions/:id | Yes | Update transaction |
| DELETE | /api/transactions/:id | Yes | Delete transaction |
| GET | /api/transactions/summary | Yes | Get transaction summary |
| GET | /api/categories | Yes | List categories |
| POST | /api/categories | Yes | Create category |
| GET | /api/dashboard | Yes | Get dashboard data |

---

## ✨ Key Features Implemented

✅ **User Authentication**
- Register new account
- Login with JWT token
- Auto-logout on token expiry
- Protected routes

✅ **Transaction Management**
- Create income/expense transactions
- List all transactions
- Delete transactions
- Real-time balance updates

✅ **Categories**
- Create categories
- Assign transactions to categories
- Category selection dropdown

✅ **Dashboard**
- Total income tracking
- Total expense tracking
- Balance calculation
- Visual feedback with colors

✅ **Error Handling**
- User-friendly error messages
- Network error recovery
- Input validation

---

## 🎯 Next Steps

After testing:
1. Explore the frontend code in `src/pages/`
2. Check backend API in `src/routes/`
3. Review database schema in `sql/schema.sql`
4. Optional: Add advanced features (see INTEGRATION_GUIDE.md)

---

**Last Updated:** April 7, 2026  
**Status:** ✅ Ready for Production Testing
