# Kosh: what changed and why

December 2026. Kosh grew from a basic expense tracker into a full personal finance app for India:
a FIRE planner, bank SMS import, an assistant, Indian market data, hosting, and a redesigned web
app with light and dark themes. Seventeen pull requests, each tested in CI before it was merged.
Every number here was measured; how and where is in [What these numbers are not](#what-these-numbers-are-not).

Live: [kosh-finance-nine.vercel.app](https://kosh-finance-nine.vercel.app) (frontend on Vercel,
API on Render, data in Neon Postgres).

## 1. Bugs and security holes fixed first (PR #1, #4)

**What:** eight bugs found by testing the original app end to end, each fixed and most covered by a
regression test:
- registering failed on a fresh database;
- negative amounts were accepted;
- **one user could file transactions under another user's categories** (an IDOR: the category id
  was never checked against the signed-in user);
- login tokens never expired (now 7 days, and the server refuses to start without a secret);
- the `.env` secret file, the database and `node_modules` were committed to git;
- the frontend build was broken and lint had 7 errors;
- on phones, app pages were nearly twice as wide as the screen;
- monthly averages counted the unfinished current month, so a brand-new user got a FIRE number of
  ₹35 lakh.

`npm audit` went from 2 critical and 6 high findings to 0. The committed secret was removed from
the branch history with `git filter-repo`, and the live API uses a different, random secret.

**Why:** new features on top of an app that leaks data across accounts would have been worthless.

## 2. Continuous integration on SQLite and Postgres (PR #1, #8)

**What:** [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on every pull request and
every push to `main`: typecheck, lint, tests and production builds for both apps, plus the whole
backend suite a second time against a **Postgres 16 service container**.

**Why:** the app runs on SQLite locally and on Postgres in production. Testing only one of them
would let dialect bugs through, and several were caught this way (case-sensitive `LIKE`, `ORDER BY`
on mixed case, timestamps in the session's time zone).

## 3. FIRE planner with a Monte Carlo simulation (PR #1)

**What:** you enter your age, retirement age, spending and savings; Kosh fills spending and pay in
from your real transaction averages. It shows the FIRE number, a year-by-year SIP plan with a yearly
step-up, an equity/debt glide path and an example split across index funds, PPF and EPF. The maths
is in [`fire.ts`](../expense-tracker-frontend/expense-tracker-frontend/src/lib/fire.ts), with unit tests.

**Why a simulation:** a constant yearly return is fine for a rough plan, but it is not a
prediction. Even when the average holds, a crash just before retiring can break the plan. Kosh
runs 1,000 market histories with realistic swings and shows two numbers:
- the **average plan**, which with the demo inputs survives in only **37%** of the simulated markets;
- the **85%-confidence plan** (₹76,600 a month instead of ₹44,600 for the same goal).

## 4. Bank SMS import (PR #1)

**What:** paste bank alerts, or let an Android SMS-forwarder app post them to a private webhook
link. A parser ([`smsParser.ts`](../expense-tracker-backend/src/services/smsParser.ts)) reads the
amount, direction, date and merchant from UPI, card, NEFT and ATM formats, suggests a category, and
skips six kinds of message that are not payments: OTPs, bill reminders, money requests, declined
payments, scheduled debits and promotions. You review everything before it is saved.

**Why it is built this way:**
- a website cannot read SMS, iPhones let no app read SMS, and Google Play allows SMS access only
  for default SMS apps, so paste plus a forwarding webhook is what actually works;
- each message gets a fingerprint, so importing the same alert twice saves it once (a unique index
  enforces it);
- only the amount, date, merchant and fingerprint are stored, never the message text;
- traps covered by tests: "Credit Card" is not money coming in, the available balance is not the
  amount, and a date in the future is never accepted.

## 5. Ask Kosh: a rule-based assistant (PR #1)

**What:** questions in plain words ("Where did I overspend?", "Can I afford ₹25,000 next month?")
answered from your own transactions, with the numbers behind each answer.

**Why rule-based:** money answers have to be exact and explainable, and transaction data should not
leave the server. Six question types (where the money went, overspending, what's left, affording
a purchase, one category or month, savings) cover the common questions, each answer is a pure
function with unit tests, and anything else gets a list of questions it can answer. No language model is involved.

## 6. Indian markets, display only (PR #1, #5)

**What:** NIFTY 50, SENSEX, NIFTY BANK, NIFTY IT, India VIX, large caps, top gainers and losers,
charts from one day to five years, and a watchlist. Market status (open, closed, pre-open) is
worked out in IST. There is no trading.

**Why:** real-time NSE data needs an exchange licence, so Kosh uses Yahoo Finance's delayed public
data, caches it on the server, and says on the page that prices are delayed and not advice.

## 7. Hosting, and one data layer for SQLite and Postgres (PR #3, #8, #11)

**What:** the frontend is on Vercel and the API on Render, both deploying from `main`. Render's
free plan has no persistent disk, so SQLite data vanished on every redeploy. The data layer
([`db.ts`](../expense-tracker-backend/src/config/db.ts)) now picks SQLite or Postgres from
`DATABASE_URL` and translates the SQLite dialect at runtime: `?` placeholders become `$1, $2…`,
`INSERT OR IGNORE` becomes `ON CONFLICT DO NOTHING`, new ids come back via `RETURNING`, and
timestamps are written in UTC. The hosted data lives in Neon's free Postgres.

**A bug found on the way:** Neon's connection pooler rejected the connection, because the adapter
set the time zone with a startup option and poolers refuse those. UTC handling moved into the SQL
itself. Verified live: an account and a transaction survived a redeploy.

## 8. Smooth motion and 60 fps scrolling (PR #7, #10, #12, #13)

**What:** the landing page's falling ₹500 notes were animated through CSS custom properties, which
made the browser recalculate layout on every frame. They now animate only `transform` and
`opacity` on nested layers, so the compositor does the work. Loops pause while offscreen. In the
app, every card blurred whatever was behind it (`backdrop-filter`), and the browser redrew those
blurs on every scrolled frame; the cards were almost opaque anyway, so the blur went.

**Why:** measured with Chrome traces and frame timing, not by eye. The app went from about 24 fps
to a steady 60 fps (numbers below).

**A bug found on the way:** boxes on the landing page's later slides could stop half-assembled.
Their animation was tied to scroll position with staggered ranges that some browsers ignored. They
now play once when each box comes into view, so they always settle.

## 9. Light and dark themes (PR #14)

**What:** a Light / Dark / Same-as-device switch. Inline colours in charts, tables and pages became
theme tokens; a script in `index.html` applies the saved theme before the first paint, so dark mode
never flashes white; "Same as device" follows the system setting live.

**Why the accent changes:** the deep maroon accent disappears on a dark page, so in dark mode it
becomes rose, and primary buttons become rose with dark text. Every text colour was checked against
WCAG AA.

## 10. Covering index for the dashboard (PR #15)

**What:** the `(user_id, date)` index became `(user_id, date, type, amount, category_id)`, and the
dashboard's separate count query merged into its totals query.

**Why:** a load test with 10,000 transactions showed the dashboard at 135 req/s. `EXPLAIN QUERY
PLAN` showed every aggregate finding rows through the index and then fetching each row from the
table to read its type and amount. With those columns in the index, the sums are answered from the
index alone. A test checks the query plan uses the covering index, and it fails on the old schema.

## 11. Landing page load speed (PR #16)

**What:**
- the fonts are served from the site itself (WOFF2 subsets, hero faces preloaded) instead of a
  render-blocking Google Fonts stylesheet on another origin;
- the background texture and the ₹500 note are WebP: 193 → 54 KB and 126 → 48 KB;
- the landing page is bundled with the app shell instead of lazy-loaded, so the first paint no
  longer waits for a second download;
- the ₹84,000 counter stopped using a prohibited `aria-label` on a paragraph, and the site got a
  `robots.txt`.

**Why:** Lighthouse scored the landing page 83 for performance, with the largest paint at 4.1 s on
a simulated mid-range phone on slow 4G. Its report named the font stylesheet (about 0.66 s of
render blocking) and the image sizes. The texture is white with a faint alpha pattern, so its alpha
channel was compressed lossily and the error measured: 0.84 out of 255 on average, which cannot be
seen at the opacity it is drawn with.

## Numbers (all measured)

| What | Before | After |
|---|---|---|
| Automated tests | 0 in CI | **90** (59 backend + 31 frontend) on every PR; backend suite also on Postgres 16 |
| Backend line coverage (all source files) | | **89.5%** |
| `npm audit` findings | 2 critical, 6 high | 0 |
| Dashboard API, 10,000 transactions, 50 connections | 135 req/s, p50 359 ms | **284 req/s, p50 172 ms (+110%)** |
| Summary API, same data | 140 req/s, p50 347 ms | **273 req/s, p50 179 ms (+95%)** |
| Dashboard API, demo account (188 transactions) | 922 req/s | 1,061 req/s, p99 63 ms, 0 errors |
| Transaction list API, 10,000 transactions | | 2,533 req/s, p50 18 ms, 0 errors |
| Dashboard scrolling | ~24 fps (42.4 ms a frame), 44 stutters | **60 fps (16.8 ms), 0 stutters** |
| Transactions page scrolling | ~27 fps (37.7 ms), 28 stutters | 60 fps (16.7 ms), 0 |
| FIRE page scrolling | ~29 fps (34.1 ms), 28 stutters | 60 fps (16.7 ms), 0 |
| Landing cash scene: layouts while playing | 29 a second | **0** |
| Landing cash scene: main-thread work | 134 ms per second | 29 ms per second (−78%) |
| Landing assistant/goals slides, frames over 25 ms in 3 s | 28 | 0 |
| Lighthouse performance, live landing page (mobile, median of 5) | 83, largest paint 4.1 s | **98** (97–99), largest paint 2.3 s |
| Lighthouse performance, live login page (median of 5) | 87 | 98 |
| Lighthouse accessibility / best practices / SEO, live landing page | 96 / 100 / 91 | **100 / 100 / 100** |
| Landing page images | 319 KB | 102 KB |
| Dark theme contrast | | all text ≥ 4.5:1 (WCAG AA), chart bars 3.9:1 |
| FIRE: average plan survives | | 37% of 1,000 simulated markets, so the 85% plan is shown too |

## CV bullet points

Every number below is in the table above.

- Built **Kosh, a full-stack personal finance app for India** (React 19, TypeScript, Node.js,
  Express, PostgreSQL/SQLite), deployed on Vercel, Render and Neon, with **90 automated tests
  (89.5% backend line coverage) running in GitHub Actions** on SQLite and Postgres 16.
- Built a **FIRE retirement planner with a 1,000-run Monte Carlo simulation**. It showed the usual
  constant-return plan survives in only 37% of simulated markets, so the app also shows an
  85%-confidence monthly investment.
- Wrote a **bank SMS parser** for UPI, card, NEFT and ATM alerts that skips 6 kinds of non-payment
  message (OTPs, reminders, declined payments…), de-duplicates with message fingerprints, and never
  stores the message text.
- Found the dashboard bottleneck with `EXPLAIN QUERY PLAN` and load tests, and added a covering
  index: **135 → 284 req/s (+110%), p50 latency 359 → 172 ms** at 10,000 transactions.
- Fixed a **cross-account data leak (IDOR)**, non-expiring login tokens and secrets committed to
  git (purged from history), and brought `npm audit` from **8 high/critical findings to 0**.
- Wrote a **database layer that runs on SQLite and Postgres**, translating SQL dialects at runtime,
  so data survives redeploys on free hosting; fixed a connection failure behind Neon's pooler.
- Profiled the UI with Chrome traces: compositor-only animation and removing per-frame blurs took
  scrolling from **~24 fps to a steady 60 fps (0 dropped frames)** and cut landing-page main-thread
  work by **78%**.
- Took the landing page's **Lighthouse performance score from 83 to 98** on mobile (largest paint
  4.1 → 2.3 s) by self-hosting fonts, converting images to WebP (−68% image bytes) and removing a
  lazy-load waterfall; **Accessibility, Best Practices and SEO all 100**.
- Added **light and dark themes** with no flash on load and all text at **WCAG AA contrast**.

Shorter version, for a one-line project entry:

> Kosh: personal finance app for India (React, Node/Express, Postgres). 90 tests in CI; Monte Carlo
> FIRE planner; bank SMS parser; covering index +110% dashboard throughput; Lighthouse 83 → 98,
> 24 → 60 fps scrolling; fixed an IDOR and purged leaked secrets. Live on Vercel + Render + Neon.

## What these numbers are not

- The API load tests ran in a 4-vCPU cloud container against the production build on SQLite, with
  autocannon (50 connections, 10 seconds per endpoint), old and new builds run alternately, each
  on a fresh copy of the same database. The 10,000 transactions were generated for the test. The
  hosted API on Render's free plan has a fraction of one CPU and will be much slower in absolute
  terms; the before/after ratio is the fair comparison.
- The 188-transaction transaction-list numbers moved between runs (2,499–2,909 req/s) with no code
  change. Treat differences under about 15% as noise.
- Scrolling and animation numbers come from headless Chromium with software rendering, on
  seeded demo data. A real phone with a GPU will differ, but the stutters removed came from work
  the browser no longer has to do at all.
- Lighthouse simulates a mid-range phone on slow 4G from wherever it runs; these runs came from a
  cloud container, through its network proxy, against the live Vercel site. The scores move by a
  point or two between runs, which is why the median of five is reported (landing 97–99, login
  98–99). Lighthouse checks one page load; it says nothing about the logged-in app pages.
- The FIRE survival rates depend on the return and volatility assumptions you enter. The
  simulation shows how fragile a plan is, not what the market will do.
- Coverage is backend only. Frontend tests cover the FIRE maths, formatting and the theme choice,
  not the React components.
