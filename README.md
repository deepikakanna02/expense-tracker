# Kosh: every rupee, explained

Kosh is a full-stack personal finance app for India. It tracks spending, reads bank SMS alerts so you don't have to type them in, answers questions about your money in plain words, and builds a year-by-year plan to reach financial independence (FIRE).

[![CI](https://github.com/deepikakanna02/expense-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/deepikakanna02/expense-tracker/actions/workflows/ci.yml)

![Dashboard](docs/screenshots/dashboard.jpg)

## Features

| Area | What it does |
| --- | --- |
| **Dashboard** | Net, income, spent and savings rate for 1, 6 or 12 months, each compared with the period before. Cash-flow bars, spending by category and recent transactions. |
| **Transactions** | Add, edit and delete; filter by type, category, dates and text; filters live in the URL so a view can be bookmarked; CSV export that is safe to open in Excel. |
| **SMS import** | Paste bank, card and UPI alerts and Kosh pulls out amount, direction, date, merchant and account, suggests a category, and skips OTPs, reminders, failed and future payments. On Android, an SMS-forwarder app can post alerts to a private webhook so they are filed automatically. Re-imports never create duplicates. |
| **Ask Kosh** | "What's left to spend this month?", "Can I afford ₹25,000?", "Where did I overspend?" Answers are worked out from your own transactions with the figures shown. It is rule-based, so no data leaves the server. |
| **FIRE planner** | Your FIRE number, the monthly SIP that gets you there, a glide path from equity to debt, a year-by-year table and an example split across Indian instruments (index funds, PPF, EPF/debt). A Monte Carlo simulation of 1,000 market histories gives the SIP that works in 85% of them, not just on average. |
| **Markets** | NIFTY 50, SENSEX, Bank NIFTY, NIFTY IT, India VIX and 12 large caps, with intraday to five-year charts, gainers and losers, and a personal watchlist. Display only: there is no trading. |
| **Landing page** | A scroll-animated introduction ported from the approved design. |

<p>
  <img src="docs/screenshots/fire-plan.jpg" width="49%" alt="FIRE planner" />
  <img src="docs/screenshots/sms-import.jpg" width="49%" alt="SMS import review" />
</p>

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, React Router 7, axios. Charts are hand-written SVG with hover tooltips (the cash-flow bars also take keyboard focus) and `role="img"` labels; there is no chart library.
- **Backend:** Node 20+, Express 5, TypeScript, SQLite, JWT auth (7-day expiry), bcrypt.
- **Testing:** Vitest and Supertest. There are 53 backend tests: API regressions, SMS parser, assistant and market service. There are 28 frontend tests: FIRE maths and formatting.
- **CI:** GitHub Actions runs typecheck, lint, tests and production builds for both apps on every push and pull request.

## Architecture

```
expense-tracker-frontend/expense-tracker-frontend   React app (Vite)
  src/pages            Dashboard, Transactions, Categories, FirePlanner, Markets, SmsImport, intro/
  src/components       AppShell, charts, Ask Kosh, modal, forms
  src/lib              api client, auth context, formatting, fire.ts (planner maths + Monte Carlo)

expense-tracker-backend                             Express API
  src/routes           auth, transactions, categories, dashboard, market, fire, sms, assistant
  src/controllers      request validation and responses ({ success, data } / { success, error })
  src/services         smsParser, assistant, market (Yahoo Finance + cache), periods
  src/config           SQLite connection, schema and in-place migrations
  src/__tests__        Vitest + Supertest against an in-memory database
```

## Run it locally

You need Node 20 or newer.

```bash
# API on http://localhost:3000
cd expense-tracker-backend
cp .env.example .env          # then set JWT_SECRET to a long random string
npm install
npm run dev

# Web app on http://localhost:5173
cd expense-tracker-frontend/expense-tracker-frontend
cp .env.example .env          # VITE_API_URL=http://localhost:3000/api
npm install
npm run dev
```

The database file is created and migrated on first start. Existing databases from earlier versions are upgraded in place.

| Command | Backend | Frontend |
| --- | --- | --- |
| Tests | `npm test` | `npm test` |
| Typecheck | `npm run typecheck` | `npm run typecheck` |
| Lint | | `npm run lint` |
| Production build | `npm run build && npm start` | `npm run build` (static files in `dist/`) |

### Environment variables (backend)

| Name | Purpose |
| --- | --- |
| `PORT` | API port, default 3000 |
| `DATABASE_URL` | SQLite file path, default `expense_tracker.db` |
| `JWT_SECRET` | Required. The server refuses to start without it. |
| `CORS_ORIGINS` | Comma-separated list of allowed web origins |

## API

All endpoints except auth, health and the SMS webhook need `Authorization: Bearer <token>`. Responses are `{ "success": true, "data": ... }` or `{ "success": false, "error": "..." }`.

| Method and path | Description |
| --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login` | Returns `{ token, user }`. Rate-limited. |
| `GET /api/auth/me`, `PATCH /api/auth/me` | Current user; update name |
| `GET/POST /api/transactions`, `PUT/DELETE /api/transactions/:id` | Filters: `type`, `category_id` (or `none`), `start_date`, `end_date`, `search`, `limit` |
| `GET /api/transactions/summary`, `GET /api/transactions/export.csv` | Totals; CSV download with the same filters |
| `GET/POST /api/categories`, `PUT/DELETE /api/categories/:id` | Deleting a category un-categorises its transactions |
| `GET /api/dashboard?months=1\|6\|12` | Period totals, comparison, cash flow, categories, recent items, monthly averages |
| `POST /api/sms/parse`, `POST /api/sms/import` | Preview parsed messages, then import the ones you keep |
| `GET /api/sms/token`, `POST /api/sms/token/rotate` | Private webhook link for an SMS forwarder |
| `POST /api/sms/webhook/:token` | Public; JSON `{ "text": "..." }` or plain text |
| `GET/PUT /api/fire` | Saved FIRE inputs and your average monthly income and spending |
| `POST /api/assistant/ask`, `GET /api/assistant/suggestions` | Plain-language questions about your money |
| `GET /api/market/overview`, `/chart/:symbol?range=1d\|5d\|1mo\|6mo\|1y\|5y`, `/quotes?symbols=` | Delayed Indian market data |

## Security and privacy

- Passwords hashed with bcrypt; JWTs expire after 7 days; the server will not start without a secret.
- Every query is scoped to the signed-in user, including category ownership on transactions.
- Inputs are validated on the server: positive amounts, real calendar dates and length limits.
- Login and register are rate-limited; JSON bodies are capped at 100 KB.
- CSV export neutralises spreadsheet formulas.
- SMS import stores the amount, date, merchant and a hash for de-duplication, not the message text. Webhook links are random, revocable tokens.
- After login, redirects only follow same-site paths.

## Notes and limits

- **Market data** comes from Yahoo Finance's public chart endpoint. It is delayed and for information only. Real-time NSE/BSE data needs an exchange licence. Kosh is not a SEBI-registered adviser and nothing in it is investment advice.
- **SMS on iPhone:** iOS does not let any app read SMS, so iPhone users paste messages in. A native Android app could read SMS directly, but Google Play restricts that permission to default SMS apps.
- **FIRE maths** uses long-run average returns, which are assumptions and not predictions. That is why the planner also shows an 85%-confidence plan from the Monte Carlo simulation.

Design references are in [`docs/design`](docs/design). Earlier project notes are in [`docs/archive`](docs/archive).
