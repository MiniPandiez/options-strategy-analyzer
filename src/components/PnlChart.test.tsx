import { describe, expect, it } from "vitest";
import { niceTicks } from "./PnlChart";

describe("niceTicks", () => {
  it("returns round values that include zero", () => {
    expect(niceTicks(-170.63, 329.37)).toEqual([-100, 0, 100, 200, 300]);
  });

  it("stays inside the range", () => {
    const ticks = niceTicks(-577.99, 0);
    expect(Math.min(...ticks)).toBeGreaterThanOrEqual(-577.99);
    expect(Math.max(...ticks)).toBeLessThanOrEqual(0);
    expect(ticks).toContain(0);
  });

  it("handles a flat range", () => {
    expect(niceTicks(5, 5)).toEqual([5]);
  });
});
