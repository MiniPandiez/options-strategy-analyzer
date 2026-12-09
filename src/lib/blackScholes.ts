/**
 * Black-Scholes pricing for European options (no dividends).
 *
 * A TypeScript port of the pricer in
 * https://github.com/MiniPandiez/quantitative-finance-lab. Pure functions,
 * so they are easy to unit test.
 */

export type OptionType = "call" | "put";

export interface OptionInputs {
  spot: number;
  strike: number;
  /** Time to expiry in years. */
  maturity: number;
  /** Continuously compounded risk-free rate, as a decimal (0.04 = 4%). */
  rate: number;
  /** Annual volatility, as a decimal (0.25 = 25%). */
  vol: number;
  type: OptionType;
}

/** Greeks in raw units: vega per 1.00 of volatility, theta per year, rho per 1.00 of rate. */
export interface Valuation {
  price: number;
  delta: number;
  gamma: number;
  vega: number;
  theta: number;
  rho: number;
}

/** Standard normal density. */
export const normPdf = (x: number): number => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);

/**
 * Standard normal CDF through the complementary error function
 * (Numerical Recipes erfcc, absolute error below 1.2e-7).
 */
export function normCdf(x: number): number {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.5 * z);
  const polynomial =
    -z * z -
    1.26551223 +
    t *
      (1.00002368 +
        t *
          (0.37409196 +
            t *
              (0.09678418 +
                t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))));
  const erfc = t * Math.exp(polynomial);
  return x >= 0 ? 1 - 0.5 * erfc : 0.5 * erfc;
}

export function validateOption({ spot, strike, maturity, vol, type }: OptionInputs): void {
  if (!(spot > 0) || !(strike > 0)) throw new RangeError("Spot and strike must be positive.");
  if (!(maturity > 0)) throw new RangeError("Maturity must be positive.");
  if (!(vol > 0)) throw new RangeError("Volatility must be positive.");
  if (type !== "call" && type !== "put") throw new RangeError('Type must be "call" or "put".');
}

/** Black-Scholes price and Greeks for a European option. */
export function blackScholes(option: OptionInputs): Valuation {
  validateOption(option);
  const { spot, strike, maturity, rate, vol, type } = option;
  const sqrtT = Math.sqrt(maturity);
  const d1 = (Math.log(spot / strike) + (rate + 0.5 * vol * vol) * maturity) / (vol * sqrtT);
  const d2 = d1 - vol * sqrtT;
  const discount = Math.exp(-rate * maturity);
  const decay = -(spot * normPdf(d1) * vol) / (2 * sqrtT);
  const isCall = type === "call";

  return {
    price: isCall
      ? spot * normCdf(d1) - strike * discount * normCdf(d2)
      : strike * discount * normCdf(-d2) - spot * normCdf(-d1),
    delta: isCall ? normCdf(d1) : normCdf(d1) - 1,
    gamma: normPdf(d1) / (spot * vol * sqrtT),
    vega: spot * normPdf(d1) * sqrtT,
    theta: isCall ? decay - rate * strike * discount * normCdf(d2) : decay + rate * strike * discount * normCdf(-d2),
    rho: isCall ? strike * maturity * discount * normCdf(d2) : -strike * maturity * discount * normCdf(-d2),
  };
}

/**
 * Volatility that reproduces an observed option price, found by bisection.
 * The price rises strictly with volatility, so the search always converges
 * when the price can be reached with 0% to 500% volatility.
 */
export function impliedVolatility(price: number, option: Omit<OptionInputs, "vol">, tolerance = 1e-10): number {
  const valueAt = (vol: number): number => blackScholes({ ...option, vol }).price;
  let low = 1e-6;
  let high = 5;
  if (!(price >= valueAt(low) && price <= valueAt(high))) {
    throw new RangeError("That price cannot be reached with 0% to 500% volatility.");
  }
  for (let i = 0; i < 200; i++) {
    const mid = 0.5 * (low + high);
    const value = valueAt(mid);
    if (Math.abs(value - price) < tolerance) return mid;
    if (value < price) low = mid;
    else high = mid;
  }
  return 0.5 * (low + high);
}
