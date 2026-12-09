# Options Strategy Analyzer

[![CI and deploy](https://github.com/MiniPandiez/options-strategy-analyzer/actions/workflows/ci.yml/badge.svg)](https://github.com/MiniPandiez/options-strategy-analyzer/actions/workflows/ci.yml)

**Live app: https://minipandiez.github.io/options-strategy-analyzer/**

Build an options strategy from up to six legs and see what it costs, where it breaks even, how much it can make or lose, and how it reacts if the stock price or volatility moves. Built with **React 19, TypeScript (strict mode) and Tailwind CSS**, bundled with Vite and tested with Vitest and Testing Library.

## What it does

- **Strategy builder:** start from a preset (long call, long put, bull call spread, long straddle, iron condor) or edit the legs yourself.
- **Position summary:** net cost or credit, maximum profit, maximum loss (or "Unlimited") and every break-even price, calculated exactly rather than read off a chart.
- **Position Greeks:** delta, gamma, vega, theta and rho for the whole position, in the units traders quote.
- **Profit and loss chart:** if the stock moved today versus at expiry, with break-evens marked. Hand-written SVG, so there is no charting dependency.
- **Stress test:** a grid of profit and loss for stock moves of -20% to +20% and volatility moves of -10 to +10 points.
- **Implied volatility:** solves the volatility that reproduces a market price.
- **Shareable links:** every change is written to the URL, so "Copy link" shares the exact strategy. Bad or missing values in a link fall back to defaults.
- **Plain-language errors:** invalid inputs are explained on the page instead of failing silently.

## How it is built

| Path | Role |
|---|---|
| `src/lib/blackScholes.ts` | Pure, typed pricing: price, Greeks and implied volatility (a TypeScript port of [quantitative-finance-lab](https://github.com/MiniPandiez/quantitative-finance-lab)) |
| `src/lib/strategy.ts` | Positions built from legs: totals, exact break-evens and max profit and loss, profit and loss curves, stress grid |
| `src/lib/presets.ts` | The preset strategies, with strikes set around the current price |
| `src/lib/formState.ts` | Form state as typed strings, conversion to numbers, and the share-link format |
| `src/components/` | Small presentational components with no pricing logic |
| `src/App.tsx` | State and wiring; derived results are memoised with `useMemo` and the URL is synced in an effect |

The expiry result of an options strategy is piecewise linear with kinks only at the strikes, so break-evens and the best and worst outcomes are found exactly from those points and the slope above the highest strike, not by scanning prices.

## Tests

`npm test` runs 41 tests:

- the pricer against textbook values, put-call parity and finite-difference delta and gamma
- the same call price and delta (5.7799 and 0.4703) as the Python and C# versions in quantitative-finance-lab
- every preset's break-evens, maximum profit and loss against closed-form answers, and against a brute-force scan of expiry prices
- put-call parity at the position level (a long call plus a short put behaves like 100 shares)
- the share-link format, including malformed links
- the app itself: presets, adding and removing legs, invalid input, loading from a link and the URL updating

GitHub Actions type-checks, tests, builds and deploys to GitHub Pages on every push to `main`.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173/options-strategy-analyzer/
npm test
npm run build
```

Educational tool. It assumes Black-Scholes (European options, no dividends) with one volatility for every leg, and is not investment advice.
