import { describe, expect, it } from "vitest";
import { blackScholes } from "./blackScholes";
import { CONTRACT_SIZE, expiryValue, pnlCurve, positionValuation, scenarioGrid, summarize, validateLegs, type Leg, type Market } from "./strategy";

const market: Market = { spot: 100, maturity: 0.5, rate: 0.04, vol: 0.25 };
const call = (strike: number) => blackScholes({ ...market, strike, type: "call" }).price;
const put = (strike: number) => blackScholes({ ...market, strike, type: "put" }).price;

const longCall: Leg[] = [{ type: "call", strike: 105, quantity: 1 }];
const bullSpread: Leg[] = [
  { type: "call", strike: 100, quantity: 1 },
  { type: "call", strike: 110, quantity: -1 },
];
const straddle: Leg[] = [
  { type: "call", strike: 100, quantity: 1 },
  { type: "put", strike: 100, quantity: 1 },
];
const ironCondor: Leg[] = [
  { type: "put", strike: 90, quantity: 1 },
  { type: "put", strike: 95, quantity: -1 },
  { type: "call", strike: 105, quantity: -1 },
  { type: "call", strike: 110, quantity: 1 },
];

describe("positionValuation", () => {
  it("scales a single option by 100 shares", () => {
    const { price, delta } = positionValuation(market, longCall);
    expect(price).toBeCloseTo(5.7799 * CONTRACT_SIZE, 2);
    expect(delta).toBeCloseTo(0.4703 * CONTRACT_SIZE, 2);
  });

  it("makes a long call plus a short put behave like 100 shares (put-call parity)", () => {
    const synthetic = positionValuation(market, [
      { type: "call", strike: 100, quantity: 1 },
      { type: "put", strike: 100, quantity: -1 },
    ]);
    expect(synthetic.delta).toBeCloseTo(100, 6);
    expect(synthetic.price).toBeCloseTo((market.spot - 100 * Math.exp(-market.rate * market.maturity)) * 100, 4);
  });

  it("flips the sign when the quantity is negative", () => {
    const long = positionValuation(market, longCall);
    const short = positionValuation(market, [{ type: "call", strike: 105, quantity: -1 }]);
    expect(short.price).toBeCloseTo(-long.price, 10);
    expect(short.vega).toBeCloseTo(-long.vega, 10);
  });
});

describe("validateLegs", () => {
  it("rejects empty, non-integer, zero and non-positive-strike legs", () => {
    expect(() => validateLegs([])).toThrow(RangeError);
    expect(() => validateLegs([{ type: "call", strike: 100, quantity: 0 }])).toThrow(RangeError);
    expect(() => validateLegs([{ type: "call", strike: 100, quantity: 1.5 }])).toThrow(RangeError);
    expect(() => validateLegs([{ type: "call", strike: 0, quantity: 1 }])).toThrow(RangeError);
  });
});

describe("expiryValue", () => {
  it("adds up intrinsic values", () => {
    expect(expiryValue(bullSpread, 120)).toBe(1000);
    expect(expiryValue(bullSpread, 105)).toBe(500);
    expect(expiryValue(bullSpread, 90)).toBe(0);
  });
});

describe("summarize", () => {
  it("long call: unlimited profit, loss limited to the premium, break-even at strike plus premium", () => {
    const s = summarize(market, longCall);
    const premium = call(105);
    expect(s.maxProfit).toBeNull();
    expect(s.maxLoss).toBeCloseTo(-premium * 100, 6);
    expect(s.breakevens).toHaveLength(1);
    expect(s.breakevens[0]).toBeCloseTo(105 + premium, 4);
  });

  it("bull call spread: both ends capped", () => {
    const s = summarize(market, bullSpread);
    const debit = call(100) - call(110);
    expect(s.maxProfit).toBeCloseTo((10 - debit) * 100, 6);
    expect(s.maxLoss).toBeCloseTo(-debit * 100, 6);
    expect(s.breakevens[0]).toBeCloseTo(100 + debit, 4);
  });

  it("long straddle: two break-evens either side of the strike", () => {
    const s = summarize(market, straddle);
    const debit = call(100) + put(100);
    expect(s.maxProfit).toBeNull();
    expect(s.breakevens).toHaveLength(2);
    expect(s.breakevens[0]).toBeCloseTo(100 - debit, 4);
    expect(s.breakevens[1]).toBeCloseTo(100 + debit, 4);
  });

  it("short call: unlimited loss, profit limited to the credit", () => {
    const s = summarize(market, [{ type: "call", strike: 105, quantity: -1 }]);
    expect(s.maxLoss).toBeNull();
    expect(s.maxProfit).toBeCloseTo(call(105) * 100, 6);
    expect(s.valuation.price).toBeLessThan(0);
  });

  it("iron condor: a credit, capped on both sides, two break-evens", () => {
    const s = summarize(market, ironCondor);
    const credit = -(put(90) - put(95) - call(105) + call(110));
    expect(credit).toBeGreaterThan(0);
    expect(s.maxProfit).toBeCloseTo(credit * 100, 6);
    expect(s.maxLoss).toBeCloseTo((credit - 5) * 100, 6);
    expect(s.breakevens).toHaveLength(2);
    expect(s.breakevens[0]).toBeCloseTo(95 - credit, 4);
    expect(s.breakevens[1]).toBeCloseTo(105 + credit, 4);
  });

  it("agrees with a brute-force scan of the expiry result", () => {
    for (const legs of [longCall, bullSpread, straddle, ironCondor]) {
      const s = summarize(market, legs);
      const cost = s.valuation.price;
      let best = -Infinity;
      let worst = Infinity;
      for (let spot = 0; spot <= 400; spot += 0.25) {
        const pnl = expiryValue(legs, spot) - cost;
        best = Math.max(best, pnl);
        worst = Math.min(worst, pnl);
      }
      if (s.maxProfit !== null) expect(s.maxProfit).toBeCloseTo(best, 6);
      if (s.maxLoss !== null) expect(s.maxLoss).toBeCloseTo(worst, 6);
    }
  });
});

describe("pnlCurve", () => {
  it("is zero today at the current price and matches the expiry formula", () => {
    const curve = pnlCurve(market, bullSpread, 60, 140, 5);
    const middle = curve[2]!;
    expect(middle.spot).toBe(100);
    expect(middle.now).toBeCloseTo(0, 10);
    const cost = positionValuation(market, bullSpread).price;
    expect(curve[4]!.expiry).toBeCloseTo(expiryValue(bullSpread, 140) - cost, 10);
  });

  it("rejects a bad range", () => {
    expect(() => pnlCurve(market, longCall, 100, 50)).toThrow(RangeError);
  });
});

describe("scenarioGrid", () => {
  it("has no change when nothing moves, and gains for a long call when the stock rises", () => {
    const grid = scenarioGrid(market, longCall, [0, 0.1], [0]);
    expect(grid.pnl[0]![0]).toBeCloseTo(0, 10);
    expect(grid.pnl[0]![1]).toBeGreaterThan(0);
  });

  it("floors volatility so a large cut stays valid", () => {
    expect(() => scenarioGrid(market, longCall, [0], [-1])).not.toThrow();
  });
});
