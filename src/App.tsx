import { useEffect, useMemo, useState } from "react";
import MarketForm from "./components/MarketForm";
import LegsEditor from "./components/LegsEditor";
import SummaryCards from "./components/SummaryCards";
import GreeksCards from "./components/GreeksCards";
import PnlChart from "./components/PnlChart";
import ScenarioTable from "./components/ScenarioTable";
import ImpliedVolCard from "./components/ImpliedVolCard";
import { cardClass } from "./components/ui";
import { fromQuery, legsToForm, toModel, toQuery, type FormState } from "./lib/formState";
import { presets as buildPresets, type Preset } from "./lib/presets";
import { pnlCurve, scenarioGrid, summarize } from "./lib/strategy";

const SPOT_SHOCKS = [-0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2];
const VOL_SHOCKS = [-0.1, -0.05, 0, 0.05, 0.1];

export default function App() {
  const [state, setState] = useState<FormState>(() => fromQuery(window.location.search));
  const [copied, setCopied] = useState(false);

  // Keep the address bar in sync so any state can be shared as a link.
  useEffect(() => {
    window.history.replaceState(null, "", `${window.location.pathname}?${toQuery(state)}`);
  }, [state]);

  const result = useMemo(() => {
    try {
      const { market, legs } = toModel(state);
      const summary = summarize(market, legs);
      return {
        ok: true as const,
        market,
        legs,
        summary,
        curve: pnlCurve(market, legs, market.spot * 0.6, market.spot * 1.4),
        grid: scenarioGrid(market, legs, SPOT_SHOCKS, VOL_SHOCKS),
      };
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : "Invalid inputs." };
    }
  }, [state]);

  const spotForPresets = Number(state.market.spot) > 0 ? Number(state.market.spot) : 100;
  const presetList = useMemo(() => buildPresets(spotForPresets), [spotForPresets]);
  const applyPreset = (preset: Preset) => setState((s) => ({ ...s, legs: legsToForm(preset.legs) }));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4 py-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Options Strategy Analyzer</h1>
            <p className="mt-1 max-w-2xl text-slate-600">
              Build an options strategy, see what it costs, where it breaks even and how it reacts if the stock price or
              volatility moves.
            </p>
          </div>
          <button
            type="button"
            onClick={copyLink}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-sky-600 hover:text-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
          >
            {copied ? "Link copied" : "Copy link to this strategy"}
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8">
        <section aria-labelledby="market-title" className={cardClass}>
          <h2 id="market-title" className="mb-4 text-lg font-semibold">Market</h2>
          <MarketForm values={state.market} onChange={(market) => setState((s) => ({ ...s, market }))} />
        </section>

        <section aria-labelledby="legs-title" className={cardClass}>
          <h2 id="legs-title" className="mb-4 text-lg font-semibold">Strategy</h2>
          <LegsEditor
            legs={state.legs}
            presets={presetList}
            onChange={(legs) => setState((s) => ({ ...s, legs }))}
            onPreset={applyPreset}
          />
          {!result.ok && (
            <p role="alert" className="mt-4 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {result.message}
            </p>
          )}
        </section>

        {result.ok && (
          <>
            <SummaryCards summary={result.summary} />
            <GreeksCards valuation={result.summary.valuation} />

            <section aria-labelledby="curve-title" className={cardClass}>
              <h2 id="curve-title" className="mb-3 text-lg font-semibold">Profit and loss</h2>
              <PnlChart points={result.curve} spot={result.market.spot} breakevens={result.summary.breakevens} />
            </section>

            <section aria-labelledby="scenario-title" className={cardClass}>
              <h2 id="scenario-title" className="text-lg font-semibold">Stress test</h2>
              <p className="mb-3 text-sm text-slate-600">
                Change in the position's value if the stock and volatility move together. Green is a gain, red a loss.
              </p>
              <ScenarioTable grid={result.grid} />
            </section>

            {result.legs[0] && <ImpliedVolCard market={result.market} leg={result.legs[0]} />}
          </>
        )}
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-slate-500">
        Educational tool using the Black-Scholes model: European options, no dividends, one volatility for every leg.
        Not investment advice. Source on{" "}
        <a className="underline" href="https://github.com/MiniPandiez/options-strategy-analyzer">GitHub</a>.
      </footer>
    </div>
  );
}
