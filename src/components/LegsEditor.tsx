import type { OptionType } from "../lib/blackScholes";
import { newLegId, type LegForm } from "../lib/formState";
import type { Preset } from "../lib/presets";
import { inputClass } from "./ui";

interface Props {
  legs: LegForm[];
  presets: Preset[];
  onChange: (legs: LegForm[]) => void;
  onPreset: (preset: Preset) => void;
}

const MAX_LEGS = 6;

export default function LegsEditor({ legs, presets, onChange, onPreset }: Props) {
  const update = (id: string, patch: Partial<LegForm>) =>
    onChange(legs.map((leg) => (leg.id === id ? { ...leg, ...patch } : leg)));

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Strategy presets">
        {presets.map((preset) => (
          <button
            key={preset.name}
            type="button"
            title={preset.description}
            onClick={() => onPreset(preset)}
            className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-sky-600 hover:text-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
          >
            {preset.name}
          </button>
        ))}
      </div>

      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Option legs in the strategy</caption>
        <thead>
          <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
            <th scope="col" className="pb-2 pr-3">Leg</th>
            <th scope="col" className="pb-2 pr-3">Type</th>
            <th scope="col" className="pb-2 pr-3">Strike ($)</th>
            <th scope="col" className="pb-2 pr-3">Contracts (+ buy, - sell)</th>
            <th scope="col" className="pb-2"><span className="sr-only">Remove</span></th>
          </tr>
        </thead>
        <tbody>
          {legs.map((leg, index) => (
            <tr key={leg.id}>
              <th scope="row" className="py-1 pr-3 text-left font-medium text-slate-700">{index + 1}</th>
              <td className="py-1 pr-3">
                <select
                  aria-label={`Leg ${index + 1} type`}
                  className={inputClass}
                  value={leg.type}
                  onChange={(event) => update(leg.id, { type: event.target.value as OptionType })}
                >
                  <option value="call">Call</option>
                  <option value="put">Put</option>
                </select>
              </td>
              <td className="py-1 pr-3">
                <input
                  aria-label={`Leg ${index + 1} strike`}
                  className={`${inputClass} w-28`}
                  type="number"
                  step="any"
                  value={leg.strike}
                  onChange={(event) => update(leg.id, { strike: event.target.value })}
                />
              </td>
              <td className="py-1 pr-3">
                <input
                  aria-label={`Leg ${index + 1} contracts`}
                  className={`${inputClass} w-28`}
                  type="number"
                  step="1"
                  value={leg.quantity}
                  onChange={(event) => update(leg.id, { quantity: event.target.value })}
                />
              </td>
              <td className="py-1">
                <button
                  type="button"
                  aria-label={`Remove leg ${index + 1}`}
                  disabled={legs.length === 1}
                  onClick={() => onChange(legs.filter((l) => l.id !== leg.id))}
                  className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        type="button"
        disabled={legs.length >= MAX_LEGS}
        onClick={() => onChange([...legs, { id: newLegId(), type: "call", strike: legs[legs.length - 1]?.strike ?? "100", quantity: "1" }])}
        className="mt-3 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-sky-600 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Add leg
      </button>
    </div>
  );
}
