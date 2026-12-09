import type { ScenarioGrid } from "../lib/scenarios";
import { signedMoney, signedPercent, signedPoints } from "../lib/format";

function cellStyle(value: number, scale: number): React.CSSProperties {
  const strength = Math.min(Math.abs(value) / scale, 1) * 0.55;
  return { backgroundColor: value >= 0 ? `rgba(16, 185, 129, ${strength})` : `rgba(244, 63, 94, ${strength})` };
}

export default function ScenarioTable({ grid }: { grid: ScenarioGrid }) {
  const scale = Math.max(...grid.pnl.flat().map(Math.abs), 1e-9);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-sm">
        <caption className="sr-only">Change in option value for moves in the stock price and volatility</caption>
        <thead>
          <tr>
            <th scope="col" className="p-2 text-left text-xs font-medium text-slate-500">
              Volatility ↓ / Stock →
            </th>
            {grid.spotShocks.map((shock) => (
              <th key={shock} scope="col" className="p-2 text-right font-medium text-slate-700">
                {signedPercent(shock)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.volShocks.map((volShock, row) => (
            <tr key={volShock}>
              <th scope="row" className="p-2 text-left font-medium text-slate-700">
                {signedPoints(volShock)}
              </th>
              {grid.pnl[row]?.map((value, column) => (
                <td key={column} className="p-2 text-right tabular-nums text-slate-900" style={cellStyle(value, scale)}>
                  {signedMoney(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
