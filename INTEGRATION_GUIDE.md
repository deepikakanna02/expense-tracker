# Frontend-Backend Integration Guide

## ✅ Integration Complete!

This document outlines all changes made to integrate the React frontend with the Node.js/Express backend.

---

## 📋 MISMATCHES FOUND & FIXED

### 1. **Port Mismatch** ❌→✅
- **Issue**: Frontend was configured for port `5000`, Backend runs on `3000`
- **Fix**: Updated `src/services/api.ts` baseURL to `http://localhost:3000/api`

### 2. **Response Format Mismatch** ❌→✅
- **Issue**: Backend returns `{ success: true, data: {...} }` but frontend expected direct data access
- **Fix**: Added response interceptor in `api.ts` to automatically extract `data` field
```javascript
// Before: res.data.token → res.data (extracted by interceptor)
// After: Works automatically for all endpoints
```

### 3. **Authentication Token** ❌→✅
- **Issue**: JWT token not automatically added to request headers
- **Fix**: Added request interceptor to include `Authorization: Bearer {token}` header
```javascript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### 4. **Register Field Mismatch** ❌→✅
- **Issue**: Frontend sent `name` field, backend doesn't accept it (no `name` in schema)
- **Fix**: 
  - Removed `name` field from Register form
  - Updated request to only send `{ email, password }`

### 5. **Route Protection** ❌→✅
- **Issue**: Pages not checking if user is logged in
- **Fix**: Added auth checks in Dashboard and Transactions pages
```javascript
useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token) {
    navigate("/");
  }
}, [navigate]);
```

### 6. **Transactions Page** ❌→✅
- **Issue**: Only used local state, no backend integration
- **Fix**: Complete rewrite to connect to backend:
  - Fetches transactions from `/api/transactions`
  - Fetches categories from `/api/categories`
  - Supports Create, Read, Delete operations
  - Added category selector with "New Category" button

### 7. **Error Handling** ❌→✅
- **Issue**: Generic error messages don't help users
- **Fix**: Display backend error messages and add try-catch blocks

---

## 📁 FILES MODIFIED

### Backend Changes
1. `src/routes/transactionRoutes.ts`
   - Reordered routes: `/summary` before `/:id` (prevents route collision)

### Frontend Changes
1. `src/services/api.ts`
   - Changed `baseURL` from `5000` to `3000`
   - Added JWT request interceptor
   - Added response transformation interceptor
   - Added 401 error handling (auto-logout)

2. `src/pages/Login.tsx`
   - Better error message handling

3. `src/pages/Register.tsx`
   - Removed `name` field (state variable and UI input)
   - Better error handling

4. `src/pages/Dashboard.tsx`
   - Added auth check (redirect to login if no token)
   - Proper data access pattern

5. `src/pages/Transactions.tsx`
   - **Complete rewrite** to use backend API
   - Added transaction fetching and CRUD operations
   - Added category management
   - Added date handling (uses current date for new transactions)
   - Enhanced error display
   - Loading state for operations

### New Files
1. `.env.local` - Environment configuration (API base URL)

---

## 🚀 RUNNING THE PROJECT

### Start Backend
```bash
cd expense-tracker-backend
npm run dev
# Runs on http://localhost:3000
```

### Start Frontend
```bash
cd expense-tracker-frontend/expense-tracker-frontend
npm run dev
# Runs on http://localhost:5173
```

---

## 🔄 END-TO-END FLOW

### 1. **Register Flow**
```
User enters email + password
↓
POST /api/auth/register
↓
Backend validates + creates user
↓
Response: { success: true, data: { id } }
↓
Frontend shows success, redirects to login
```

### 2. **Login Flow**
```
User enters email + password
↓
POST /api/auth/login
↓
Backend validates + generates JWT
↓
Response: { success: true, data: { token } }
↓
Frontend stores token in localStorage
↓
Redirects to /dashboard
```

### 3. **Dashboard Flow**
```
User navigates to /dashboard
↓
useEffect: Check token exists
↓
GET /api/dashboard (with Authorization header)
↓
Backend returns: { success: true, data: { totalIncome, totalExpense, balance, ... } }
↓
Response interceptor extracts data
↓
Frontend displays dashboard metrics
```

### 4. **Create Transaction Flow**
```
User fills form (amount, type, description, date, category)
↓
POST /api/transactions (with JWT token)
↓
Backend validates + inserts into DB
↓
Response: { success: true, data: { transaction object with category_name } }
↓
Frontend adds to transaction list
```

### 5. **List Transactions Flow**
```
User navigates to /transactions page
↓
useEffect: 
  - Check token
  - GET /api/transactions (with JWT)
  - GET /api/categories (with JWT)
↓
Backend returns arrays of transactions and categories
↓
Frontend displays table with all transactions
```

### 6. **Delete Transaction Flow**
```
User clicks delete button
↓
Confirmation prompt
↓
DELETE /api/transactions/:id (with JWT)
↓
Backend checks ownership + deletes
↓
Response: { success: true, message: "..." }
↓
Frontend removes from list
```

---

## 🔐 Authentication Flow

### How JWT Works
1. **Login**: Backend generates JWT token and sends to frontend
2. **Storage**: Frontend saves token to `localStorage`
3. **Requests**: Request interceptor automatically adds token to all API calls
   ```
   Authorization: Bearer eyJhbGc...
   ```
4. **Validation**: Backend middleware (`authMiddleware.ts`) validates token
5. **Auto-logout**: If token expires (401 error), response interceptor clears token and redirects to login

---

## 📊 API Response Format

All API responses follow this format:

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data here
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```

### Frontend Handling
```javascript
// Response interceptor automatically extracts data
const res = await api.get("/endpoint");
// res.data now contains the actual data, not the success wrapper
console.log(res.data); // This will be the data object
```

---

## 🐛 Debugging Tips

### 1. Check Network Requests
- Open DevTools → Network tab
- Look for API requests
- Check request headers for Authorization token
- Check response format

### 2. Check localStorage
```javascript
// In browser console:
localStorage.getItem("token"); // Should show JWT
localStorage.removeItem("token"); // To clear for testing
```

### 3. Check Backend Logs
- Backend console will show request logs
- Watch for:
  - 401 errors (authentication issues)
  - 404 errors (route not found)
  - 500 errors (server errors)

### 4. Common Issues

**"Cannot GET /api/transactions"**
- ✅ Backend running? Check port 3000
- ✅ Route exists? Check `transactionRoutes.ts`
- ✅ Middleware applied? Check `app.ts`

**"401 Unauthorized"**
- ✅ Token expired? Re-login
- ✅ Token not sent? Check interceptor
- ✅ Invalid token? Check localStorage

**"CORS errors"**
- ✅ Backend has CORS enabled? Check `app.use(cors())`
- ✅ Frontend using correct URL? Check `.env.local`

---

## ✅ FEATURE CHECKLIST

- [x] User Registration
- [x] User Login with JWT
- [x] Dashboard showing income/expense/balance
- [x] Create Transactions
- [x] Read/List Transactions with filters
- [x] Delete Transactions
- [x] Create Categories
- [x] Select Category for Transactions
- [x] Auto-logout on token expiry
- [x] Protected routes (redirect to login)
- [x] Error handling and display
- [x] Loading states

---

## 🔧 Optional Enhancements (Future)

- [ ] Update transaction (PUT /api/transactions/:id)
- [ ] Edit category
- [ ] Delete category
- [ ] Transaction search/filter UI
- [ ] Date range filter
- [ ] Category breakdown chart
- [ ] Monthly analysis chart
- [ ] Export transactions as CSV
- [ ] Dark/Light theme toggle

---

## 📞 Support

If issues arise:
1. Check the debugging tips above
2. Verify both servers are running
3. Check the browser console for errors
4. Check backend console logs
5. Ensure port 3000 and 5173 are available

---

**Integration Date**: April 7, 2026  
**Status**: ✅ Complete and Ready for Testing
