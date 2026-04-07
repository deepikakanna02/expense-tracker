# Expense Tracker Backend

A Node.js TypeScript backend for an expense tracker application using Express and PostgreSQL.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up SQLite database:
   - Run the SQL script in `sql/schema.sql` to create tables (you can use a SQLite client or run it programmatically)

3. Configure environment variables in `.env`:
   - `DATABASE_URL` is set to `./expense_tracker.db` (SQLite file)
   - Set a secure `JWT_SECRET`

## Running the Application

- Development mode: `npm run dev`
- Production: `npm run start` (requires building first with `tsc`)

## API Endpoints

- POST /api/auth/register - Register a new user
- POST /api/auth/login - Login and get JWT token
- GET /api/categories - Get user's categories (requires auth)
- POST /api/categories - Create a new category (requires auth)
- GET /api/transactions - Get user's transactions with filters (requires auth)
  - Query params: type (income/expense), category_id, start_date, end_date, search (description)
- POST /api/transactions - Create a new transaction (requires auth)
- PUT /api/transactions/:id - Update transaction (requires auth)
- DELETE /api/transactions/:id - Delete transaction (requires auth)
- GET /api/transactions/summary - Get transaction summary (requires auth)
- GET /api/dashboard - Get dashboard data (requires auth)

## Troubleshooting

- Ensure PostgreSQL is running and accessible
- Check .env file for correct DATABASE_URL
- Use a tool like Postman to test API endpoints with Authorization header: Bearer <token>