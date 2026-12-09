import type { PnlPoint } from "../lib/strategy";

/** Round tick values (multiples of 1, 2, 2.5, 5 times a power of ten) that include zero when it is in range. */
export function niceTicks(min: number, max: number, target = 5): number[] {
  const raw = (max - min) / target;
  if (!(raw > 0)) return [min];
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * magnitude >= raw) ?? 10) * magnitude;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) ticks.push(Math.round(v / step) * step || 0);
  return ticks;
}

const label = (value: number): string => `${value < 0 ? "-" : value > 0 ? "+" : ""}$${Math.abs(value).toLocaleString("en-US")}`;

interface Props {
  points: PnlPoint[];
  spot: number;
  breakevens: number[];
}

const W = 640;
const H = 320;
const PAD = { top: 16, right: 16, bottom: 36, left: 64 };

export default function PnlChart({ points, spot, breakevens }: Props) {
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return null;

  const xMin = first.spot;
  const xMax = last.spot;
  const values = points.flatMap((p) => [p.now, p.expiry, 0]);
  const yMin = Math.min(...values);
  const yMax = Math.max(...values);
  const span = yMax - yMin || 1;
  const x = (s: number) => PAD.left + ((s - xMin) / (xMax - xMin)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - (v - yMin) / span) * (H - PAD.top - PAD.bottom);
  const line = (pick: (p: PnlPoint) => number) =>
    points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.spot).toFixed(1)},${y(pick(p)).toFixed(1)}`).join(" ");

  const yTicks = niceTicks(yMin, yMax);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => xMin + f * (xMax - xMin));

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label="Profit and loss of the strategy across stock prices, now and at expiry"
      >
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-slate-100" />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-slate-500 text-[11px]">
              {label(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={`x${t}`} x={x(t)} y={H - 12} textAnchor="middle" className="fill-slate-500 text-[11px]">
            {t.toFixed(0)}
          </text>
        ))}
        <line x1={PAD.left} x2={W - PAD.right} y1={y(0)} y2={y(0)} className="stroke-slate-400" />
        <line x1={x(spot)} x2={x(spot)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-amber-500" strokeDasharray="2 3" />
        <path d={line((p) => p.expiry)} fill="none" className="stroke-slate-600" strokeWidth={2} />
        <path d={line((p) => p.now)} fill="none" className="stroke-sky-600" strokeWidth={2.5} />
        {breakevens
          .filter((b) => b >= xMin && b <= xMax)
          .map((b) => (
            <circle key={b} cx={x(b)} cy={y(0)} r={4.5} className="fill-white stroke-slate-900" strokeWidth={2} />
          ))}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
        <span><span className="mr-1 inline-block h-0.5 w-4 bg-sky-600 align-middle" />If the stock moved today</span>
        <span><span className="mr-1 inline-block h-0.5 w-4 bg-slate-600 align-middle" />At expiry</span>
        <span><span className="mr-1 inline-block h-0.5 w-4 bg-amber-500 align-middle" />Current stock price</span>
        <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full border-2 border-slate-900 bg-white align-middle" /> Break-even</span>
      </figcaption>
    </figure>
  );
}
