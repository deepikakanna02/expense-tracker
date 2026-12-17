# Kosh design guide (for Claude Code)

Approved designs for the expense tracker's new frontend, branded **Kosh**. Two standalone files sit next to this guide; open them in a browser to see them working:

- `kosh-intro.html` – the public intro (landing) page, dark maroon.
- `kosh-dashboard.html` – the signed-in overview dashboard, liquid glass on a light maroon-tinted background.

Both files are self-contained (fonts from Google Fonts; the two images are embedded). Every number in them is sample data. Port them to the app's React 19 + Vite frontend as components; keep the look, replace the sample data with real API data.

## Screenshots
Start by rendering both files and saving full-page screenshots (for example with Playwright: 1440px wide, `fullPage: true`) into `docs/design/` so every later change can be compared against them.

## Brand
- Name: Kosh. Currency: rupees, Indian digit grouping (`toLocaleString('en-IN')`), e.g. ₹1,48,600.
- Tone: rich, calm, financial. Maroon and near-black only; no beige, no bright pink washes.

## Colour tokens
| Token | Value | Use |
|---|---|---|
| bg | `#0d0205` | page background (intro) |
| maroon-900 | `#1d050c` / `#1f070d` | section bases |
| maroon-700 | `#290712` / `#2a0811` | gradient mid |
| maroon-500 | `#33091a` / `#3a0c19` | gradient highlight (soft radial, never harsh) |
| maroon-card | `#4a0f1f` → `#2a0811` | solid cards |
| accent (graphs only) | `#f3b6c4` | highlighted bar/line in charts, chart splits |
| up | `#9be3b8` | price up, "online", on-pace pills |
| down | `#ff9aa8` | price down candles |
| gold | `#e9d6a8` | forecast line, milestone tags, gold card |
| text | `#f7f7f5`, then `rgba(255,255,255,.82/.72/.6)` | primary → muted |

The "Ask it like a friend" section uses no pink at all (maroon and black glow, white icons). Keep pink to graphs.

## Type
- Headings: **Playfair Display**, weight 500, letter-spacing -0.015em, with an italic second line (`.it`), e.g. "Ask it like / *a friend.*"
- Body/UI: system UI stack with Geist fallback; tabular numbers (`font-feature-settings: 'tnum' 1`).
- Big numbers (balances, totals) also use Playfair.

## Surfaces
- **Liquid glass** (`.gl`): `rgba(255,255,255,.08)` fill, `backdrop-filter: blur(18px) saturate(160%)`, a 1px gradient rim via `::before` mask, soft inset highlights. Optional SVG displacement filter `#refract` for refraction (Chromium only, guarded by `@supports`).
- **Texture**: a 512px tile of fine engraved lines and grain (like banknote paper) over every section (`.tx::after`, opacity .6) and the page background.
- Sections are 36px-radius panels with soft radial maroon gradients; the hero fades into the page below it.

## Intro page sections (top to bottom)
1. **Hero** – headline, CTA, a liquid glass NIFTY 50 candlestick card (sample prices, moving average, last-price pill, 1D/1W/1M/1Y chips), a wallet of three Kosh cards (maroon metal, black, gold; chip, contactless mark, sheen + float), and a small white chat card.
2. Ways to add money strip, then a scrolling market ticker (sample data).
3. **Cash scene** – real $100 note photos fall like paper onto a banded bundle on a loop while a counter counts up (CSS 3D; each note is 4 hinged strips).
4. **Your month, assembled** – dashboard cards fly in on scroll; monthly spend bars with values, category bars, December vs November cumulative line with a "Today" marker.
5. **Ask it like a friend** – question chips switch a glass chat window: question bubble, answer, category split bar, three fact tiles, faux input.
6. **Plan for what comes next** – savings forecast area chart with milestone tags, three goals with progress rings and status pills, a weekly tip with an action.
7. **Close** – big "Spend with *intent.*" and CTA.

## Dashboard
Sidebar + main: greeting, period switch (1M/6M/1Y with a sliding glass lens), KPI strip (net, income, spent, savings rate), cash-flow bars with hover tooltip, spending by category, recent transactions table.

## Motion
- Load: headline lines rise; hero cards fly in.
- Scroll: CSS scroll-driven animations (`animation-timeline: view()`) for assembly, bars, lines, rings. Without support, everything shows finished.
- Respect `prefers-reduced-motion` (all motion off) and `prefers-reduced-transparency` (solid panels).

## Accessibility
- Charts carry `role="img"` with an `aria-label` that states the numbers.
- Chips use `aria-pressed`; answers live in an `aria-live="polite"` region.
- Visible focus ring: 2px white, offset 3px.

## Notes for the build
- The stock chart and ticker are sample data. Live NSE prices need a licensed data feed; use delayed or clearly labelled sample data until then.
- The cash scene uses a US $100 note photo; swap in a ₹500 note photo if wanted, keeping the same aspect (about 2.42:1).
