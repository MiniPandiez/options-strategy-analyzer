import type { Valuation } from "../lib/blackScholes";

type GreekKey = keyof Omit<Valuation, "price">;

const greeks: { key: GreekKey; name: string; hint: string; scale: number }[] = [
  { key: "delta", name: "Delta", hint: "Change in the position's value for a $1 move in the stock", scale: 1 },
  { key: "gamma", name: "Gamma", hint: "Change in delta for a $1 move in the stock", scale: 1 },
  { key: "vega", name: "Vega", hint: "Change in value for a 1-point move in volatility", scale: 0.01 },
  { key: "theta", name: "Theta", hint: "Change in value for each day that passes", scale: 1 / 365 },
  { key: "rho", name: "Rho", hint: "Change in value for a 1-point move in the interest rate", scale: 0.01 },
];

/** Position Greeks, in the units traders quote: vega and rho per point, theta per day. */
export default function GreeksCards({ valuation }: { valuation: Valuation }) {
  return (
    <section aria-labelledby="greeks-title">
      <h2 id="greeks-title" className="mb-3 text-lg font-semibold text-slate-900">
        Position Greeks
      </h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {greeks.map(({ key, name, hint, scale }) => (
          <div key={key} className="rounded-lg border border-slate-200 bg-white p-3" title={hint}>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{name}</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-slate-900" data-testid={`greek-${key}`}>
              {(valuation[key] * scale).toFixed(2)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-slate-500">
        Dollars for the whole position (100 shares per contract). Theta is per day; vega and rho are per percentage point.
      </p>
    </section>
  );
}
