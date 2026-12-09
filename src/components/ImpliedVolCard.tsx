import { useMemo, useState } from "react";
import { impliedVolatility } from "../lib/blackScholes";
import type { Leg, Market } from "../lib/strategy";
import { percent } from "../lib/format";
import { cardClass, inputClass } from "./ui";

/** Solves implied volatility for the first leg, given the price it trades at. */
export default function ImpliedVolCard({ market, leg }: { market: Market; leg: Leg }) {
  const [price, setPrice] = useState("6");

  const result = useMemo(() => {
    try {
      const { vol: _vol, ...rest } = market;
      return { kind: "ok" as const, vol: impliedVolatility(Number(price), { ...rest, strike: leg.strike, type: leg.type }) };
    } catch (error) {
      return { kind: "error" as const, message: error instanceof Error ? error.message : "Could not solve." };
    }
  }, [market, leg, price]);

  return (
    <section className={cardClass} aria-labelledby="iv-title">
      <h2 id="iv-title" className="text-lg font-semibold">Implied volatility</h2>
      <p className="mb-3 text-sm text-slate-600">
        The volatility the market is pricing in. Enter what leg 1 ({leg.type} struck at ${leg.strike}) trades at, per share.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          Market price ($)
          <input className={`${inputClass} w-28`} type="number" step="any" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <p className="text-2xl font-bold tabular-nums" data-testid="implied-vol" aria-live="polite">
          {result.kind === "ok" ? percent(result.vol) : "n/a"}
        </p>
      </div>
      {result.kind === "error" && <p className="mt-2 text-sm text-rose-700">{result.message}</p>}
    </section>
  );
}
