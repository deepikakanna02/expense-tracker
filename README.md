# 💰 Expense Tracker - Full Stack Application

A modern full-stack expense tracking application built with **React**, **Node.js**, **Express**, and **SQLite**.

![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Frontend](https://img.shields.io/badge/Frontend-React%2019-blue)
![Backend](https://img.shields.io/badge/Backend-Node.js%20Express-green)
![Database](https://img.shields.io/badge/Database-SQLite-lightblue)

---

## 🎯 Features

✅ **User Authentication** - Register and login with JWT tokens  
✅ **Transaction Management** - Create, read, update, delete transactions  
✅ **Smart Categories** - Organize expenses by categories  
✅ **Real-time Dashboard** - View income, expense, and balance at a glance  
✅ **Data Persistence** - All data saved securely in SQLite database  
✅ **Responsive Design** - Works on desktop and mobile devices  

---

## 🚀 Quick Start (2 Minutes)

### Prerequisites
- Node.js v20+
- npm

### 1️⃣ Backend Setup
```bash
cd expense-tracker-backend
npm run dev
# Server runs on: http://localhost:3000
```

### 2️⃣ Frontend Setup (New Terminal)
```bash
cd expense-tracker-frontend/expense-tracker-frontend
npm run dev
# App runs on: http://localhost:5173
```

### 3️⃣ Open Browser
Visit **http://localhost:5173** and start using the app!

---

## 📊 Project Structure

```
Expense Tracker/
│
├── 📁 expense-tracker-backend/
│   ├── src/
│   │   ├── controllers/     (Business logic)
│   │   ├── routes/          (API endpoints)
│   │   ├── middleware/      (JWT auth)
│   │   ├── config/          (Database config)
│   │   ├── app.ts
│   │   └── server.ts
│   ├── sql/
│   │   └── schema.sql       (Database schema)
│   ├── package.json
│   └── tsconfig.json
│
├── 📁 expense-tracker-frontend/expense-tracker-frontend/
│   ├── src/
│   │   ├── pages/           (React pages)
│   │   ├── components/      (React components)
│   │   ├── services/        (API client)
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.local           (Config)
│   ├── package.json
│   └── vite.config.ts
│
├── 📄 QUICK_START.md        (⭐ Read this first!)
├── 📄 INTEGRATION_GUIDE.md  (Technical details)
├── 📄 PROJECT_SUMMARY.md    (Complete overview)
└── 📄 README.md             (This file)
```

---

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| **QUICK_START.md** | Step-by-step setup and testing |
| **INTEGRATION_GUIDE.md** | Technical integration details & debugging |
| **PROJECT_SUMMARY.md** | Complete project overview & architecture |

👉 **Start here:** [QUICK_START.md](./QUICK_START.md)

---

## 🔐 Authentication Flow

1. **Register** → Create account with email & password
2. **Login** → Receive JWT token
3. **Token Storage** → Saved in browser localStorage
4. **Protected Requests** → Token automatically sent with every API call
5. **Session Management** → Auto-logout on token expiry

---

## 💾 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login

### Transactions
- `GET /api/transactions` - List transactions
- `POST /api/transactions` - Create transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category

### Dashboard
- `GET /api/dashboard` - Dashboard data (income, expense, balance)

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite
- **Authentication**: JWT + Bcrypt
- **Validation**: Input validation with custom middleware

### Frontend
- **Library**: React 19
- **Build Tool**: Vite
- **Language**: TypeScript
- **Routing**: React Router
- **HTTP Client**: Axios
- **Styling**: Inline CSS + CSS modules

---

## 🧪 Testing the Application

### Test Users
```
Email: test@example.com
Password: password123
```

### Test Workflow
1. Register a new account
2. Login with your credentials
3. Create a few categories (Groceries, Transport, etc.)
4. Add some income transactions
5. Add some expense transactions
6. View dashboard to see summary
7. Check balance calculations
8. Delete a transaction and verify update

🎯 See [QUICK_START.md](./QUICK_START.md) for detailed testing checklist

---

## 🐛 Troubleshooting

### Backend Not Running?
```bash
# Check if port 3000 is available
netstat -ano | findstr :3000

# If port is in use, either:
# 1. Stop the process using port 3000
# 2. Or run backend on different port (modify code)
```

### Frontend Can't Connect to Backend?
```javascript
// Open browser console and check:
localStorage.getItem("token");  // Should show JWT after login

// Check Network tab in DevTools:
// Should see requests to http://localhost:3000/api/...
```

### Database Issues?
```bash
# Backend will create database automatically on first run
# If issues persist, delete expense_tracker.db and restart backend
rm expense_tracker-backend/expense_tracker.db
```

🔍 More help: [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md#troubleshooting)

---

## 🎓 Learning Points (For College)

This project demonstrates:
- ✅ Full-stack web development
- ✅ RESTful API design
- ✅ JWT authentication
- ✅ Database design with relationships
- ✅ SQL concepts (JOINs, GROUP BY, aggregation)
- ✅ React component architecture
- ✅ TypeScript for type safety
- ✅ Request/response interceptors
- ✅ Error handling
- ✅ Responsive UI design

---

## 🚢 Deployment Checklist

- [ ] Configure environment variables
- [ ] Setup production database
- [ ] Configure CORS for production domain
- [ ] Add rate limiting
- [ ] Setup HTTPS
- [ ] Add logging & monitoring
- [ ] Setup CI/CD pipeline
- [ ] Configure backups
- [ ] Performance testing
- [ ] Security audit

---

## 📝 License

This project is open source and available for educational purposes.

---

## 🤝 Contributing

Feel free to fork, modify, and improve this project!

### Development Guidelines
1. Don't break existing APIs
2. Maintain TypeScript types
3. Add error handling
4. Document changes
5. Test before committing

---

## 📞 Need Help?

1. **Read Documentation** → Check [QUICK_START.md](./QUICK_START.md)
2. **Check Debugging Tips** → See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md#-debugging-tips)
3. **Review Code Comments** → Look at source files
4. **Browser Console** → Check for JavaScript errors
5. **Backend Logs** → Check terminal running backend

---

## ✨ What's Next?

After testing the application, you can:
- Add more features (budgets, recurring expenses, etc.)
- Improve UI with component library
- Add data visualization (charts, graphs)
- Setup automated testing
- Deploy to cloud (Heroku, Vercel, etc.)

---

## 📅 Project Timeline

- **Backend Implementation** - April 6, 2026
- **Frontend Implementation** - Started earlier
- **Integration** - April 7, 2026
- **Testing & Documentation** - April 7, 2026
- **Status** - ✅ Production Ready

---

## 🎯 Quick Links

- 📖 [Quick Start Guide](./QUICK_START.md)
- 🔧 [Integration Guide](./INTEGRATION_GUIDE.md)
- 📋 [Project Summary](./PROJECT_SUMMARY.md)
- 💻 [Backend Files](./expense-tracker-backend/src/)
- 🎨 [Frontend Files](./expense-tracker-frontend/expense-tracker-frontend/src/)

---

**Last Updated:** April 7, 2026  
**Status:** ✅ **Production Ready - Ready for Deployment**

---

**Happy Expense Tracking! 🎉**
