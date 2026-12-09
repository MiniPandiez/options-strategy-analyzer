import type { Valuation } from "../lib/blackScholes";
import { money } from "../lib/format";

const greeks: { key: keyof Omit<Valuation, "price">; name: string; hint: string; digits: number }[] = [
  { key: "delta", name: "Delta", hint: "Change in price for a $1 move in the stock", digits: 4 },
  { key: "gamma", name: "Gamma", hint: "Change in delta for a $1 move in the stock", digits: 4 },
  { key: "vega", name: "Vega", hint: "Change in price for a 1-point move in volatility", digits: 4 },
  { key: "theta", name: "Theta", hint: "Change in price per day that passes", digits: 4 },
  { key: "rho", name: "Rho", hint: "Change in price for a 1-point move in the rate", digits: 4 },
];

/** Greeks are quoted in the units traders use: per volatility point, per day, per rate point. */
const perUnit: Record<keyof Omit<Valuation, "price">, number> = {
  delta: 1,
  gamma: 1,
  vega: 0.01,
  theta: 1 / 365,
  rho: 0.01,
};

export default function GreeksCards({ valuation }: { valuation: Valuation }) {
  return (
    <section aria-labelledby="greeks-title">
      <h2 id="greeks-title" className="mb-3 text-lg font-semibold text-slate-900">
        Greeks
      </h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {greeks.map(({ key, name, hint, digits }) => (
          <div key={key} className="rounded-lg border border-slate-200 bg-white p-3" title={hint}>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{name}</dt>
            <dd className="mt-1 text-lg font-semibold text-slate-900" data-testid={`greek-${key}`}>
              {(valuation[key] * perUnit[key]).toFixed(digits)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-slate-500">
        Theta is per day, vega and rho are per percentage point. Option price: {money(valuation.price)}.
      </p>
    </section>
  );
}
