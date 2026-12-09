import { describe, expect, it } from "vitest";
import { DEFAULT_STATE, fromQuery, toModel, toQuery, type FormState } from "./formState";

const sample: FormState = {
  market: { spot: "120", maturity: "1", rate: "3.5", vol: "30" },
  legs: [
    { id: "a", type: "call", strike: "125", quantity: "2" },
    { id: "b", type: "put", strike: "110", quantity: "-1" },
  ],
};

describe("toQuery and fromQuery", () => {
  it("round-trips a strategy", () => {
    const back = fromQuery(`?${toQuery(sample)}`);
    expect(back.market).toEqual(sample.market);
    expect(back.legs.map(({ type, strike, quantity }) => ({ type, strike, quantity }))).toEqual([
      { type: "call", strike: "125", quantity: "2" },
      { type: "put", strike: "110", quantity: "-1" },
    ]);
  });

  it("falls back to defaults for missing or malformed values", () => {
    const state = fromQuery("?s=abc&legs=x:1:1,c:oops:1");
    expect(state.market).toEqual(DEFAULT_STATE.market);
    expect(state.legs).toHaveLength(1);
    expect(state.legs[0]).toMatchObject({ type: "call", strike: "105", quantity: "1" });
  });

  it("keeps the valid legs and drops the bad ones", () => {
    const state = fromQuery("?legs=p:90:1,z:1:1,c:110:-1");
    expect(state.legs.map((l) => l.type)).toEqual(["put", "call"]);
  });

  it("limits a shared link to six legs", () => {
    const legs = Array.from({ length: 10 }, () => "c:100:1").join(",");
    expect(fromQuery(`?legs=${legs}`).legs).toHaveLength(6);
  });
});

describe("toModel", () => {
  it("converts percentages to decimals", () => {
    const { market, legs } = toModel(sample);
    expect(market.rate).toBeCloseTo(0.035, 12);
    expect(market.vol).toBeCloseTo(0.3, 12);
    expect(legs[1]).toEqual({ type: "put", strike: 110, quantity: -1 });
  });

  it("explains which field is not a number", () => {
    expect(() => toModel({ ...sample, market: { ...sample.market, spot: "" } })).toThrow("Stock price must be a number.");
  });
});
