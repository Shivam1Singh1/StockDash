# StockDash

A dashboard for Indian equities: market breadth at a glance, a searchable
watchlist, and price and volume charts for whichever symbol you select.

**There is no backend.** Every figure originates in a bundled dataset of twelve
NSE equities; the project makes no network calls. On top of that dataset a
*simulated* feed nudges prices every four seconds so the live indicators mean
something. It is labelled as simulated in the UI and can be paused from the
header. Nothing here is live market data or investment advice.

## Features

- **Market summary** — breadth (advances / declines with a proportion bar),
  equal-weighted average move with traded turnover, and the day's top gainer
  and loser.
- **Watchlist** — price, change, volume, market cap and sector per row.
  Searchable by symbol or company, filterable by sector, and sortable by
  gainers, losers, most active, price or symbol.
- **Quote header** — open, day high / low, volume, market cap, the range's
  high–low band, and a 52-week range bar showing where the live price sits.
- **Charts** — price and traded volume over 1W / 1M / 3M / 6M / 1Y, with a
  shared hover cursor across both panels.
- **Simulated live feed** — quotes flash green or red as they tick, the feed
  suspends itself while the tab is in the background, and it can be paused.
- **NSE session clock** — pre-open / open / closed / weekend, 09:15–15:30 IST.
- **Day / night / system theming**, with mobile browser chrome kept in step.
- **A session that survives a reload** — selected symbol, chart range,
  watchlist sort and sector filter persist, and restored values are validated
  against the current dataset before use.
- **Keyboard and screen-reader support** — a skip link, arrow-key roving focus
  through the watchlist, real buttons for every row, and reduced-motion support.
- **Error boundary** with recoverable retry, plus a 404 route.

## Technology stack

| Layer | Technology |
|---|---|
| Language | TypeScript (strict) |
| Framework | React 18 |
| Build tool | Vite 7 |
| Styling | Tailwind CSS, `tailwindcss-animate`, `tailwind-merge`, `clsx`, `class-variance-authority` |
| UI primitives | shadcn/ui on Radix UI (select, tooltip, slot) |
| Charts | Recharts |
| Routing | React Router 7 |
| Theming | `next-themes` |
| Icons | `lucide-react` |
| Testing | Vitest, React Testing Library, user-event, jsdom |

## Design system

Two metals: **silver by night, copper by day**. Every colour is an HSL token in
`src/index.css`; components reference tokens only, so both themes live in one
place and there are no `dark:` variants anywhere. Orange is intrinsically
bright, so the day *accent* is a deep burnt orange that clears WCAG AA under
white ink, while the saturated copper lives on `.metal` faces carrying dark
ink. Day's loss-red is pushed to hue 344 so it never reads as more brand
colour, and direction is never signalled by colour alone — `ChangeBadge` always
pairs the hue with an arrow and an explicit sign.

## Installation

Node.js 20 LTS or newer (Vite 7 requires ≥20.19) and npm 9+.

```bash
git clone <repository-url>
cd StockDash
npm install
```

## Environment configuration

**None required.** The app has no API keys, secrets or `.env` file — it reads
`src/data/mockStocks.ts`. If you wire it to a real feed, Vite exposes only
`VITE_`-prefixed variables to client code; never put a secret in one, because
the client bundle is public.

## Running

```bash
npm run dev            # dev server on http://localhost:8080
npm run build          # typecheck, then build to dist/
npm run preview        # serve the production build
npm test               # run the regression suite once
npm run test:watch     # re-run tests as you edit
npm run test:coverage  # suite plus a coverage report
npm run lint           # eslint
npm run typecheck      # tsc, no emit
```

`npm run dev` binds to loopback only; add `-- --host` to expose it on your LAN.

## Usage

Pick a stock in the watchlist to chart it — search by symbol or company name,
narrow by sector, or re-sort the list. Arrow keys move through the rows. Choose
a range above the chart to change the look-back; hover the chart for the close
and traded volume on a given day. The header holds the session clock, a
pause / resume control for the simulated feed, and the theme toggle. Your
symbol, range, sort and sector filter are remembered on your next visit.
