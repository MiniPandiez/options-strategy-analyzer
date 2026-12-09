import { describe, expect, it } from "vitest";
import { blackScholes, impliedVolatility, normCdf, type OptionInputs } from "./blackScholes";

const base: OptionInputs = { spot: 100, strike: 105, maturity: 0.5, rate: 0.04, vol: 0.25, type: "call" };

describe("normCdf", () => {
  it("matches known values", () => {
    expect(normCdf(0)).toBeCloseTo(0.5, 7);
    expect(normCdf(1.96)).toBeCloseTo(0.9750021, 6);
    expect(normCdf(-1.96)).toBeCloseTo(0.0249979, 6);
  });
});

describe("blackScholes", () => {
  it("prices the textbook call", () => {
    // Hull: S=42, K=40, r=10%, sigma=20%, T=0.5 -> call 4.76, put 0.81
    const call = blackScholes({ spot: 42, strike: 40, maturity: 0.5, rate: 0.1, vol: 0.2, type: "call" });
    const put = blackScholes({ spot: 42, strike: 40, maturity: 0.5, rate: 0.1, vol: 0.2, type: "put" });
    expect(call.price).toBeCloseTo(4.76, 2);
    expect(put.price).toBeCloseTo(0.81, 2);
  });

  it("gives the same call price and delta as the Python and C# versions", () => {
    const { price, delta } = blackScholes(base);
    expect(price).toBeCloseTo(5.7799, 4);
    expect(delta).toBeCloseTo(0.4703, 4);
  });

  it("satisfies put-call parity", () => {
    const call = blackScholes(base).price;
    const put = blackScholes({ ...base, type: "put" }).price;
    expect(call - put).toBeCloseTo(base.spot - base.strike * Math.exp(-base.rate * base.maturity), 6);
  });

  it("matches finite-difference delta and gamma", () => {
    const h = 0.01;
    const up = blackScholes({ ...base, spot: base.spot + h });
    const down = blackScholes({ ...base, spot: base.spot - h });
    const mid = blackScholes(base);
    expect(mid.delta).toBeCloseTo((up.price - down.price) / (2 * h), 5);
    expect(mid.gamma).toBeCloseTo((up.price - 2 * mid.price + down.price) / (h * h), 3);
  });

  it("rejects invalid inputs", () => {
    expect(() => blackScholes({ ...base, spot: 0 })).toThrow(RangeError);
    expect(() => blackScholes({ ...base, maturity: -1 })).toThrow(RangeError);
    expect(() => blackScholes({ ...base, vol: 0 })).toThrow(RangeError);
  });
});

describe("impliedVolatility", () => {
  it("recovers the volatility that produced a price", () => {
    const { vol: _vol, ...rest } = base;
    const price = blackScholes(base).price;
    expect(impliedVolatility(price, rest)).toBeCloseTo(0.25, 6);
  });

  it("rejects prices that cannot be reached", () => {
    const { vol: _vol, ...rest } = base;
    expect(() => impliedVolatility(1000, rest)).toThrow(RangeError);
    expect(() => impliedVolatility(-1, rest)).toThrow(RangeError);
  });
});
