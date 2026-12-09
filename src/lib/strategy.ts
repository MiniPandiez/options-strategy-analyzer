import { blackScholes, type OptionInputs, type OptionType, type Valuation } from "./blackScholes";

/** One listed option contract controls 100 shares. */
export const CONTRACT_SIZE = 100;

export interface Market {
  spot: number;
  /** Years to expiry, shared by every leg. */
  maturity: number;
  /** Risk-free rate as a decimal. */
  rate: number;
  /** Volatility as a decimal, shared by every leg. */
  vol: number;
}

/** One option position. Positive quantity is long, negative is short, in contracts. */
export interface Leg {
  type: OptionType;
  strike: number;
  quantity: number;
}

export interface PositionSummary {
  /** Position totals in dollars. `price` is the net cost: positive is a debit, negative a credit. */
  valuation: Valuation;
  breakevens: number[];
  /** Best result at expiry, or null if unlimited. */
  maxProfit: number | null;
  /** Worst result at expiry (a negative number for a loss), or null if unlimited. */
  maxLoss: number | null;
}

export interface PnlPoint {
  spot: number;
  /** Profit or loss if the stock moved to `spot` right now. */
  now: number;
  /** Profit or loss at expiry. */
  expiry: number;
}

const GREEK_KEYS = ["price", "delta", "gamma", "vega", "theta", "rho"] as const;

const legInputs = (market: Market, leg: Leg): OptionInputs => ({ ...market, strike: leg.strike, type: leg.type });

export function validateLegs(legs: Leg[]): void {
  if (legs.length === 0) throw new RangeError("Add at least one leg.");
  for (const leg of legs) {
    if (!(leg.strike > 0)) throw new RangeError("Every strike must be positive.");
    if (!Number.isInteger(leg.quantity) || leg.quantity === 0) {
      throw new RangeError("Every quantity must be a whole number other than zero.");
    }
  }
}

/** Sum of every leg's price and Greeks, in dollars (quantity x 100 shares). */
export function positionValuation(market: Market, legs: Leg[]): Valuation {
  validateLegs(legs);
  const total: Valuation = { price: 0, delta: 0, gamma: 0, vega: 0, theta: 0, rho: 0 };
  for (const leg of legs) {
    const valuation = blackScholes(legInputs(market, leg));
    const weight = leg.quantity * CONTRACT_SIZE;
    for (const key of GREEK_KEYS) total[key] += weight * valuation[key];
  }
  return total;
}

/** Value of the legs at expiry for a given stock price, before subtracting what they cost. */
export function expiryValue(legs: Leg[], spot: number): number {
  return legs.reduce((sum, leg) => {
    const intrinsic = leg.type === "call" ? Math.max(spot - leg.strike, 0) : Math.max(leg.strike - spot, 0);
    return sum + leg.quantity * CONTRACT_SIZE * intrinsic;
  }, 0);
}

/**
 * Break-even prices and best and worst results at expiry.
 *
 * The expiry result is piecewise linear with kinks only at the strikes, so
 * evaluating it at 0 and at each strike is exact. Above the highest strike
 * only calls matter, which gives the slope of the tail.
 */
export function summarize(market: Market, legs: Leg[]): PositionSummary {
  const valuation = positionValuation(market, legs);
  const cost = valuation.price;
  const pnl = (spot: number): number => expiryValue(legs, spot) - cost;

  const xs = [0, ...[...new Set(legs.map((leg) => leg.strike))].sort((a, b) => a - b)];
  const ys = xs.map(pnl);
  const tailSlope = legs.reduce((sum, leg) => sum + (leg.type === "call" ? leg.quantity * CONTRACT_SIZE : 0), 0);

  const roots: number[] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const [x0, x1, y0, y1] = [xs[i]!, xs[i + 1]!, ys[i]!, ys[i + 1]!];
    if (y0 * y1 < 0) roots.push(x0 + ((0 - y0) * (x1 - x0)) / (y1 - y0));
    else if (y0 === 0) roots.push(x0);
  }
  const lastX = xs[xs.length - 1]!;
  const lastY = ys[ys.length - 1]!;
  if (tailSlope !== 0 && lastY * tailSlope < 0) roots.push(lastX - lastY / tailSlope);
  else if (lastY === 0) roots.push(lastX);

  const breakevens = [...new Set(roots.filter((x) => x > 1e-9).map((x) => Number(x.toFixed(6))))].sort((a, b) => a - b);

  return {
    valuation,
    breakevens,
    maxProfit: tailSlope > 0 ? null : Math.max(...ys),
    maxLoss: tailSlope < 0 ? null : Math.min(...ys),
  };
}

/** Profit or loss across a range of stock prices, both immediately and at expiry. */
export function pnlCurve(market: Market, legs: Leg[], low: number, high: number, points = 81): PnlPoint[] {
  if (!(low > 0) || !(high > low) || points < 2) throw new RangeError("Need 0 < low < high and at least two points.");
  const cost = positionValuation(market, legs).price;
  return Array.from({ length: points }, (_, i) => {
    const spot = low + ((high - low) * i) / (points - 1);
    return {
      spot,
      now: positionValuation({ ...market, spot }, legs).price - cost,
      expiry: expiryValue(legs, spot) - cost,
    };
  });
}

export interface ScenarioGrid {
  spotShocks: number[];
  volShocks: number[];
  /** pnl[row][column]: row is a volatility shock, column is a stock price shock. */
  pnl: number[][];
}

/**
 * Change in the position's value, in dollars, if the stock moves by each of
 * `spotShocks` (relative, 0.1 = +10%) and volatility by each of `volShocks`
 * (absolute, 0.05 = +5 points). Volatility is floored at 1%.
 */
export function scenarioGrid(market: Market, legs: Leg[], spotShocks: number[], volShocks: number[]): ScenarioGrid {
  const base = positionValuation(market, legs).price;
  const pnl = volShocks.map((volShock) =>
    spotShocks.map(
      (spotShock) =>
        positionValuation(
          { ...market, spot: market.spot * (1 + spotShock), vol: Math.max(market.vol + volShock, 0.01) },
          legs,
        ).price - base,
    ),
  );
  return { spotShocks, volShocks, pnl };
}
