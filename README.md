# Options Risk Dashboard

[![CI and deploy](https://github.com/MiniPandiez/options-risk-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/MiniPandiez/options-risk-dashboard/actions/workflows/ci.yml)

**Live demo: https://minipandiez.github.io/options-risk-dashboard/**

A small single-page app that prices a European option with Black-Scholes and shows how it would react if the market moved. Built with **React 19, TypeScript (strict mode) and Tailwind CSS**, bundled with Vite, tested with Vitest and Testing Library.

## What it does

- Prices a call or put and reports delta, gamma, vega, theta and rho.
- Solves the implied volatility for a market price.
- Plots the option's value today against its payoff at expiry.
- Stress-tests the option: a grid of price changes for moves in the stock (-20% to +20%) and in volatility (-10 to +10 points).
- Explains invalid inputs on the page instead of failing silently.

## Design

| Folder | Contents |
|---|---|
| `src/lib/blackScholes.ts` | Pure, typed pricing functions (a TypeScript port of [quantitative-finance-lab](https://github.com/MiniPandiez/quantitative-finance-lab)) |
| `src/lib/scenarios.ts` | Value curve and stress-test grid, built on the pricer |
| `src/components/` | Small presentational components: form, Greeks cards, SVG chart, scenario table |
| `src/App.tsx` | State and wiring; the derived results are memoised with `useMemo` |

The charts are hand-written SVG, so there is no charting dependency.

## Tests

`npm test` runs 19 tests:

- the pricer against textbook values, put-call parity and finite-difference delta and gamma
- the same call price and delta (5.7799 and 0.4703) as the Python and C# versions in quantitative-finance-lab
- the stress-test grid, including its edge cases
- the app itself: default results, switching to a put, the implied volatility and invalid input

GitHub Actions type-checks, tests, builds and deploys to GitHub Pages on every push to `main`.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173/options-risk-dashboard/
npm test
npm run build
```

Educational tool; it assumes the Black-Scholes model with no dividends and is not investment advice.
