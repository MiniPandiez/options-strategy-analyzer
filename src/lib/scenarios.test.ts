import { describe, expect, it } from "vitest";
import { blackScholes, type OptionInputs } from "./blackScholes";
import { payoffAtExpiry, scenarioGrid, valueCurve } from "./scenarios";

const option: OptionInputs = { spot: 100, strike: 105, maturity: 0.5, rate: 0.04, vol: 0.25, type: "call" };

describe("payoffAtExpiry", () => {
  it("is intrinsic value", () => {
    expect(payoffAtExpiry(120, 105, "call")).toBe(15);
    expect(payoffAtExpiry(90, 105, "call")).toBe(0);
    expect(payoffAtExpiry(90, 105, "put")).toBe(15);
  });
});

describe("valueCurve", () => {
  it("spans the requested range and stays above the payoff", () => {
    const curve = valueCurve(option, 60, 140, 5);
    expect(curve.map((p) => p.spot)).toEqual([60, 80, 100, 120, 140]);
    for (const point of curve) expect(point.value).toBeGreaterThanOrEqual(point.payoff - 1e-9);
  });

  it("rejects a bad range", () => {
    expect(() => valueCurve(option, 100, 50)).toThrow(RangeError);
  });
});

describe("scenarioGrid", () => {
  it("has no change when nothing moves", () => {
    const grid = scenarioGrid(option, [0], [0]);
    expect(grid.pnl[0]?.[0]).toBeCloseTo(0, 12);
    expect(grid.basePrice).toBeCloseTo(blackScholes(option).price, 12);
  });

  it("gains for a call when the stock or volatility rises", () => {
    const grid = scenarioGrid(option, [0, 0.1], [0, 0.05]);
    expect(grid.pnl[0]?.[1]).toBeGreaterThan(0); // stock up
    expect(grid.pnl[1]?.[0]).toBeGreaterThan(0); // volatility up
  });

  it("floors volatility so a large negative shock stays valid", () => {
    expect(() => scenarioGrid(option, [0], [-1])).not.toThrow();
  });
});
