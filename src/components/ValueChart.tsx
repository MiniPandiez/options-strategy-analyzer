import type { CurvePoint } from "../lib/scenarios";

interface Props {
  points: CurvePoint[];
  spot: number;
  strike: number;
}

const W = 640;
const H = 300;
const PAD = { top: 16, right: 16, bottom: 36, left: 48 };

export default function ValueChart({ points, spot, strike }: Props) {
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return null;

  const xMin = first.spot;
  const xMax = last.spot;
  const yMax = Math.max(...points.map((p) => Math.max(p.value, p.payoff)), 1e-9);
  const x = (s: number) => PAD.left + ((s - xMin) / (xMax - xMin)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - v / yMax) * (H - PAD.top - PAD.bottom);
  const line = (pick: (p: CurvePoint) => number) =>
    points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.spot).toFixed(1)},${y(pick(p)).toFixed(1)}`).join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => xMin + f * (xMax - xMin));

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label="Option value today and payoff at expiry for a range of stock prices"
      >
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-slate-200" />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-slate-500 text-[11px]">
              {t.toFixed(0)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={`x${t}`} x={x(t)} y={H - 12} textAnchor="middle" className="fill-slate-500 text-[11px]">
            {t.toFixed(0)}
          </text>
        ))}
        <line x1={x(strike)} x2={x(strike)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-slate-400" strokeDasharray="4 4" />
        <line x1={x(spot)} x2={x(spot)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-amber-500" strokeDasharray="2 3" />
        <path d={line((p) => p.payoff)} fill="none" className="stroke-slate-500" strokeWidth={2} />
        <path d={line((p) => p.value)} fill="none" className="stroke-sky-600" strokeWidth={2.5} />
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
        <span><span className="mr-1 inline-block h-0.5 w-4 bg-sky-600 align-middle" />Value today</span>
        <span><span className="mr-1 inline-block h-0.5 w-4 bg-slate-500 align-middle" />Payoff at expiry</span>
        <span><span className="mr-1 inline-block h-0.5 w-4 bg-amber-500 align-middle" />Current stock price</span>
        <span><span className="mr-1 inline-block h-0.5 w-4 bg-slate-400 align-middle" />Strike</span>
      </figcaption>
    </figure>
  );
}
