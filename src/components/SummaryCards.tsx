import type { PositionSummary } from "../lib/strategy";
import { money } from "../lib/format";
import { cardClass } from "./ui";

function Card({ label, value, testId, tone }: { label: string; value: string; testId: string; tone?: "good" | "bad" }) {
  const colour = tone === "good" ? "text-emerald-700" : tone === "bad" ? "text-rose-700" : "text-slate-900";
  return (
    <div className={cardClass}>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className={`mt-1 text-2xl font-bold tabular-nums ${colour}`} data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}

export default function SummaryCards({ summary }: { summary: PositionSummary }) {
  const cost = summary.valuation.price;
  const { maxProfit, maxLoss, breakevens } = summary;
  return (
    <section aria-label="Position summary">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card label={cost >= 0 ? "Net cost (debit)" : "Net credit"} value={money(Math.abs(cost))} testId="net-cost" />
        <Card
          label="Max profit at expiry"
          value={maxProfit === null ? "Unlimited" : money(maxProfit)}
          testId="max-profit"
          tone="good"
        />
        <Card
          label="Max loss at expiry"
          value={maxLoss === null ? "Unlimited" : maxLoss >= 0 ? "None" : money(maxLoss)}
          testId="max-loss"
          tone="bad"
        />
        <Card
          label={breakevens.length === 1 ? "Break-even" : "Break-evens"}
          value={breakevens.length === 0 ? "None" : breakevens.map((b) => `$${b.toFixed(2)}`).join(" and ")}
          testId="breakevens"
        />
      </dl>
    </section>
  );
}
