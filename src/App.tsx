import { useMemo, useState } from "react";
import OptionForm, { type FormValues } from "./components/OptionForm";
import GreeksCards from "./components/GreeksCards";
import ValueChart from "./components/ValueChart";
import ScenarioTable from "./components/ScenarioTable";
import { blackScholes, impliedVolatility, type OptionInputs } from "./lib/blackScholes";
import { scenarioGrid, valueCurve } from "./lib/scenarios";
import { money, percent } from "./lib/format";

const DEFAULTS: FormValues = { spot: "100", strike: "105", maturity: "0.5", rate: "4", vol: "25", type: "call" };
const SPOT_SHOCKS = [-0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2];
const VOL_SHOCKS = [-0.1, -0.05, 0, 0.05, 0.1];

function toOption(values: FormValues): OptionInputs {
  return {
    spot: Number(values.spot),
    strike: Number(values.strike),
    maturity: Number(values.maturity),
    rate: Number(values.rate) / 100,
    vol: Number(values.vol) / 100,
    type: values.type,
  };
}

export default function App() {
  const [values, setValues] = useState<FormValues>(DEFAULTS);
  const [marketPrice, setMarketPrice] = useState("6");

  const result = useMemo(() => {
    try {
      const option = toOption(values);
      const valuation = blackScholes(option);
      return {
        ok: true as const,
        option,
        valuation,
        curve: valueCurve(option, option.spot * 0.6, option.spot * 1.4),
        grid: scenarioGrid(option, SPOT_SHOCKS, VOL_SHOCKS),
      };
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : "Invalid inputs." };
    }
  }, [values]);

  const implied = useMemo(() => {
    if (!result.ok) return null;
    try {
      const { vol: _ignored, ...rest } = result.option;
      return { kind: "ok" as const, vol: impliedVolatility(Number(marketPrice), rest) };
    } catch (error) {
      return { kind: "error" as const, message: error instanceof Error ? error.message : "Could not solve." };
    }
  }, [result, marketPrice]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <h1 className="text-2xl font-bold tracking-tight">Options Risk Dashboard</h1>
          <p className="mt-1 max-w-2xl text-slate-600">
            Price a European option with Black-Scholes, read its Greeks and see how it would react if the stock price
            or volatility moved.
          </p>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
        <section aria-labelledby="inputs-title" className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 id="inputs-title" className="mb-4 text-lg font-semibold">
            Option
          </h2>
          <OptionForm values={values} onChange={setValues} />
          {!result.ok && (
            <p role="alert" className="mt-4 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {result.message}
            </p>
          )}
        </section>

        {result.ok && (
          <>
            <section aria-labelledby="price-title" className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 id="price-title" className="text-sm font-medium uppercase tracking-wide text-slate-500">
                  Theoretical price
                </h2>
                <p className="mt-1 text-4xl font-bold tabular-nums" data-testid="price">
                  {money(result.valuation.price)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <label htmlFor="market-price" className="text-sm font-medium uppercase tracking-wide text-slate-500">
                  Market price, to find implied volatility
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    id="market-price"
                    className="w-28 rounded-md border border-slate-300 px-3 py-2 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    type="number"
                    step="any"
                    value={marketPrice}
                    onChange={(event) => setMarketPrice(event.target.value)}
                  />
                  <p className="text-lg font-semibold tabular-nums" data-testid="implied-vol" aria-live="polite">
                    {implied?.kind === "ok" ? percent(implied.vol) : "n/a"}
                  </p>
                </div>
                {implied?.kind === "error" && <p className="mt-2 text-sm text-rose-700">{implied.message}</p>}
              </div>
            </section>

            <GreeksCards valuation={result.valuation} />

            <section aria-labelledby="curve-title" className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 id="curve-title" className="mb-3 text-lg font-semibold">
                Value across stock prices
              </h2>
              <ValueChart points={result.curve} spot={result.option.spot} strike={result.option.strike} />
            </section>

            <section aria-labelledby="scenario-title" className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 id="scenario-title" className="text-lg font-semibold">
                Stress test
              </h2>
              <p className="mb-3 text-sm text-slate-600">
                Change in the option's price per share if the stock and volatility move together. Green is a gain for
                the holder, red is a loss.
              </p>
              <ScenarioTable grid={result.grid} />
            </section>
          </>
        )}
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-slate-500">
        Educational tool using the Black-Scholes model with no dividends. Not investment advice. Source on{" "}
        <a className="underline" href="https://github.com/MiniPandiez/options-risk-dashboard">
          GitHub
        </a>
        .
      </footer>
    </div>
  );
}
