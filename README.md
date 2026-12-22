# Kosh: every rupee, explained

Kosh is a full-stack personal finance app for India. It tracks spending, reads bank SMS alerts so you don't have to type them in, answers questions about your money in plain words, and builds a year-by-year plan to reach financial independence (FIRE).

[![CI](https://github.com/deepikakanna02/expense-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/deepikakanna02/expense-tracker/actions/workflows/ci.yml)

**Live demo: [kosh-finance-nine.vercel.app](https://kosh-finance-nine.vercel.app)** (sign up with any email; the API is at [kosh-api-qo8p.onrender.com](https://kosh-api-qo8p.onrender.com/api/health))

![Kosh landing page](docs/screenshots/landing.webp)

| Light | Dark |
|---|---|
| ![Dashboard, light theme](docs/screenshots/dashboard.webp) | ![Dashboard, dark theme](docs/screenshots/dashboard-dark.webp) |

## Features

### Dashboard
- Greeting by time of day, with net, income, spent and savings rate for the last **1, 6 or 12 months**.
- Each figure is compared with the period before (+5.3% vs previous 6 months), and the savings rate with your 6-month average.
- **Cash-flow chart:** income vs spending bars per week or month, with a tooltip for each period. The bars can be reached with the keyboard.
- **Spending by category**, with share and amount; click a category to see its transactions.
- **Recent transactions** and a **New transaction** button that opens a form without leaving the page.

### Transactions
- Add, edit and delete transactions (amount, type, category, date and note), with server-side checks for positive amounts and real dates.
- Filter by type, category (including "uncategorised"), date range and free-text search across notes and category names.
- Filters are kept in the URL, so a filtered view can be bookmarked or shared; the search box waits until you stop typing.
- Totals in and out for the current filter, newest first, 50 at a time with **Show more**.
- **CSV export** of the filtered list. Cells that start with `=`, `+`, `-` or `@` are escaped so they can't run as Excel formulas.
- **Ctrl K / ⌘K search** from anywhere in the app.

### Categories
- Ten starter categories for every new account (Food, Rent, Travel, Shopping, Bills, Health, Entertainment, Salary, Investments, Other).
- Add, rename and delete categories, with a transaction count for each. Names can't be repeated in any letter case.
- Deleting a category keeps its transactions and marks them uncategorised.

### Bank SMS import
- **Paste** one or many bank, credit-card or UPI alerts (up to 200). Kosh finds the amount, debit or credit, date, merchant or UPI handle, account ending and reference number.
- **Suggests a category** from the merchant (Swiggy → Food, Uber → Travel, salary → Salary, and so on).
- **Skips what isn't a transaction:** OTPs, due-date reminders, payment requests, failed or declined payments, scheduled future debits and promotions. Each skipped message comes with the reason.
- Ignores balance and credit-limit figures, so "Avl Bal Rs 48,210" is never taken as the amount.
- **Review before saving:** edit the merchant, type or category for each row, or untick it, then import.
- **No duplicates:** importing the same message twice saves it once.
- **Automatic import on Android:** each user gets a private webhook link. An SMS-forwarder app can post bank alerts to it so they are filed as they arrive. The link can be rotated at any time.
- Only the amount, date, merchant and a fingerprint are stored, never the full message.

### Ask Kosh (assistant)
- Ask in plain words: "Where did my money go this month?", "Where did I overspend?", "What's left to spend this month?", "How much did I save last month?", "Can I afford ₹25,000 next month?", or about one category or month ("How much on food in November?").
- Each answer shows how many payments it read, a one-line answer, an explanation, a split bar and the key figures.
- Rule-based and worked out from your own transactions on the server; nothing is sent to an outside AI service.

### FIRE planner
- **Inputs:** current age, retirement age, plan-until age, monthly spending, savings so far and take-home pay. Spending and pay are filled in from your real averages over complete months.
- **Assumptions you can change:** inflation, equity and debt returns, equity share now and at retirement, return after retiring, and the yearly SIP step-up.
- **FIRE number** in future rupees and in today's money, spending in your first retired year, and years to go.
- **Two monthly SIPs:**
  - an **average plan**, if markets paid the average every year;
  - an **85%-confidence plan**, from a Monte Carlo simulation of 1,000 market histories with realistic swings.
- How often each plan survives, and the age at which you could retire at your current savings rate.
- **Chart** of your money over time, with the 8-in-10 range of simulated outcomes, the FIRE target and a retirement marker.
- **Year-by-year table:** monthly SIP, equity/debt split, expected return, corpus and progress.
- **Where the money could go:** an example split across Nifty 50, Nifty Next 50/flexi-cap and mid-cap index funds, PPF (within the ₹1.5 lakh yearly limit) and EPF/debt funds.
- A "Before you start" checklist (emergency fund, insurance, paying off high-interest debt) and a plain explanation of why nobody can predict the market for 20 years.
- Inputs are saved to your account.

### Indian markets (display only)
- NIFTY 50, SENSEX, NIFTY Bank, NIFTY IT and India VIX, each with its change.
- Price chart for any index or stock over 1 day, 5 days, 1 month, 6 months, 1 year or 5 years, with yesterday's close marked on the 1-day view.
- Top gainers and losers among 12 large caps (Reliance, TCS, HDFC Bank, Infosys, ICICI Bank and more).
- **Watchlist:** add any NSE symbol (for example TATAMOTORS); it is checked before it is added.
- Market open, closed or pre-open status in IST, and a refresh every minute while the market is open.
- Prices are delayed, and there is no buying or selling.

### Accounts, design and accessibility
- Sign-up and login with JWT sessions that expire after 7 days. You return to the page you were on, and only same-site paths are followed.
- Scroll-animated landing page and a glass-style app ported from the approved Kosh designs. Works on phones, tablets and desktops.
- **Light and dark themes:** a Light / Dark / Same-as-device switch sits at the bottom of the sidebar (top bar on phones). The choice is saved, "Same as device" follows the phone or computer setting live, and the theme is applied before the first paint, so there is no white flash. In dark mode the maroon accent turns rose so it stays readable; all text meets WCAG AA contrast (4.5:1 or more) and chart marks meet 3:1.
- **Landing-page motion follows the Emil Kowalski and Impeccable animation guidelines:** only `transform` and `opacity` animate, so the falling ₹500 notes run on the compositor (0 layouts a second while the scene plays, down from 29). Loops pause while their section is offscreen, the total counts up once when it is first seen, presses use `scale(.97)` with a strong ease-out, and hover effects apply only to mouse and trackpad devices. The boxes on the "Your month" slide assemble as you scroll; on the assistant and goals slides each box flies in from its own side, slightly tilted, and settles once as it comes into view, so it never stops half-assembled. Those moving panels skip the glass blur, so scrolling past them holds 60 fps. With reduced motion turned on, things fade in instead of moving, and the notes rest on the pile.
- The falling notes use the specimen image of the ₹500 note (number panels `0AA 000000`), supplied by the project owner and shown small, as decoration.
- **Smooth in the app too:** content cards no longer blur what's behind them, and the sidebar and assistant no longer use an SVG refraction filter. Both were recomputed on every scrolled frame. Scrolling the dashboard went from about 24 fps (42ms a frame) to a steady 60 fps (16.8ms), and Transactions and FIRE improved the same way. Presses, the period switch, tooltips and dialogs use a strong ease-out with nothing that bounces, and hover highlights apply only to mouse and trackpad devices.
- Charts have text descriptions for screen readers. Focus is visible and dialogs keep keyboard focus. Motion and transparency are reduced when your system asks for it.

## Screenshots

The app screenshots use a demo account with sample data. Markets shows real delayed prices from the live site.

| FIRE planner (dark) | Bank SMS import |
|---|---|
| ![FIRE planner](docs/screenshots/fire-plan.webp) | ![SMS import review](docs/screenshots/sms-import.webp) |

| Indian markets (live, delayed prices) | On a phone |
|---|---|
| ![Markets](docs/screenshots/markets.webp) | <img src="docs/screenshots/mobile.webp" width="300" alt="Dashboard on a phone, dark theme" /> |

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, React Router 7, axios. Charts are hand-written SVG with hover tooltips (the cash-flow bars also take keyboard focus) and `role="img"` labels; there is no chart library.
- **Backend:** Node 20+, Express 5, TypeScript, JWT auth (7-day expiry), bcrypt. **SQLite** for local development and tests, **Postgres** when hosted. One small data layer serves both (see below).
- **Testing:** Vitest and Supertest, 90 tests in all. There are 59 backend tests (89.5% line coverage): API regressions, SMS parser, assistant, market service, the Postgres SQL adapter and a query-plan check for the dashboard index. They run on SQLite and on Postgres. There are 31 frontend tests: FIRE maths, formatting and the theme choice.
- **CI:** GitHub Actions runs typecheck, lint, tests and production builds for both apps on every push and pull request. It also runs the full backend suite against a Postgres 16 service container.

## Performance

Measured before and after each change. API figures come from a 4-vCPU cloud container on SQLite, scrolling from headless Chromium with demo data, and Lighthouse from a simulated mid-range phone. The free hosting is slower in absolute terms, so compare the before and after.

- **Dashboard API:** a covering index on `transactions(user_id, date, type, amount, category_id)` doubled throughput at 10,000 transactions, from 135 to 284 requests a second (median 359 → 172 ms, zero errors at 50 connections).
- **Scrolling:** 60 fps with no dropped frames on the dashboard, Transactions and FIRE pages, up from about 24–29 fps.
- **Landing page:** the falling-notes scene causes no layout work while it plays (it was 29 layouts a second), and main-thread work dropped 78%.
- **Lighthouse (live landing page, mobile, median of 5 runs):** performance **98** (it was 83), largest paint 2.3 s (was 4.1 s), and Accessibility, Best Practices and SEO all **100**, with zero layout shift. Fonts are self-hosted with the hero faces preloaded, images are WebP (319 → 102 KB), and the landing page is no longer a separately loaded chunk.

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
  src/config           database layer (SQLite or Postgres, chosen by DATABASE_URL), schema, migrations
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
| `DATABASE_URL` | A SQLite file path (default `expense_tracker.db`, or `:memory:`), or a `postgres://` URL for hosting |
| `TRUST_PROXY` | Set to `1` behind a reverse proxy such as Render's, so rate limits see the real client IP |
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
- No secrets in the repository: `.env` and database files are ignored by git, and an early commit that included them was removed from the branch history. GitHub can still show that old commit by its ID, through closed pull requests, until GitHub Support clears it. The JWT secret it contained was never used in production; the live API uses a different, randomly generated one.

## Notes and limits

- **Hosting:** the frontend is on Vercel and the API on Render's free plan. The API sleeps after 15 minutes without traffic, so the first request after that can take about a minute. The web service has no persistent disk, so the hosted API keeps its data in **Postgres on [Neon](https://neon.tech)'s free tier**, which doesn't expire and needs no card. Accounts and transactions survive restarts and redeploys. Any Postgres works: set `DATABASE_URL` to its URL. Neon's pooled URLs (with `sslmode=require&channel_binding=require`) are supported; the adapter sends no session startup options, because poolers refuse them, and writes timestamps in UTC itself.
- **Running the tests on Postgres:** `TEST_DATABASE_URL=postgres://user:pass@localhost:5432/db npx vitest run --no-file-parallelism` (from `expense-tracker-backend`, against an empty database).

- **Market data** comes from Yahoo Finance's public chart endpoint. It is delayed and for information only. Real-time NSE/BSE data needs an exchange licence. Kosh is not a SEBI-registered adviser and nothing in it is investment advice.
- **SMS on iPhone:** iOS does not let any app read SMS, so iPhone users paste messages in. A native Android app could read SMS directly, but Google Play restricts that permission to default SMS apps.
- **FIRE maths** uses long-run average returns, which are assumptions and not predictions. That is why the planner also shows an 85%-confidence plan from the Monte Carlo simulation.

Design references are in [`docs/design`](docs/design). Earlier project notes are in [`docs/archive`](docs/archive).
