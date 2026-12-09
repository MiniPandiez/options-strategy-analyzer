import { blackScholes, type OptionInputs } from "./blackScholes";

/** Value of the option today for each stock price, plus its payoff at expiry. */
export interface CurvePoint {
  spot: number;
  value: number;
  payoff: number;
}

export function payoffAtExpiry(spot: number, strike: number, type: OptionInputs["type"]): number {
  return type === "call" ? Math.max(spot - strike, 0) : Math.max(strike - spot, 0);
}

/** Evenly spaced stock prices from `low` to `high`, `points` of them. */
export function valueCurve(option: OptionInputs, low: number, high: number, points = 61): CurvePoint[] {
  if (!(low > 0) || !(high > low) || points < 2) throw new RangeError("Need 0 < low < high and at least two points.");
  return Array.from({ length: points }, (_, i) => {
    const spot = low + ((high - low) * i) / (points - 1);
    return {
      spot,
      value: blackScholes({ ...option, spot }).price,
      payoff: payoffAtExpiry(spot, option.strike, option.type),
    };
  });
}

export interface ScenarioGrid {
  spotShocks: number[];
  volShocks: number[];
  /** pnl[row][column]: row is a volatility shock, column is a stock price shock. */
  pnl: number[][];
  basePrice: number;
}

/**
 * Change in the option's value if the stock moves by each of `spotShocks`
 * (relative, 0.1 = +10%) and volatility moves by each of `volShocks`
 * (absolute, 0.05 = +5 percentage points). Volatility is floored at 1%.
 */
export function scenarioGrid(option: OptionInputs, spotShocks: number[], volShocks: number[]): ScenarioGrid {
  const basePrice = blackScholes(option).price;
  const pnl = volShocks.map((volShock) =>
    spotShocks.map((spotShock) => {
      const shocked = blackScholes({
        ...option,
        spot: option.spot * (1 + spotShock),
        vol: Math.max(option.vol + volShock, 0.01),
      });
      return shocked.price - basePrice;
    }),
  );
  return { spotShocks, volShocks, pnl, basePrice };
}
