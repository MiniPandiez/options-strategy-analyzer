import type { OptionType } from "../lib/blackScholes";

export interface FormValues {
  spot: string;
  strike: string;
  maturity: string;
  rate: string;
  vol: string;
  type: OptionType;
}

interface Props {
  values: FormValues;
  onChange: (values: FormValues) => void;
}

const fields: { name: Exclude<keyof FormValues, "type">; label: string; step: string }[] = [
  { name: "spot", label: "Stock price ($)", step: "any" },
  { name: "strike", label: "Strike ($)", step: "any" },
  { name: "maturity", label: "Time to expiry (years)", step: "any" },
  { name: "rate", label: "Risk-free rate (%)", step: "0.25" },
  { name: "vol", label: "Volatility (%)", step: "any" },
];

export default function OptionForm({ values, onChange }: Props) {
  return (
    <form
      className="grid grid-cols-2 gap-4 sm:grid-cols-3"
      onSubmit={(event) => event.preventDefault()}
      aria-label="Option inputs"
    >
      {fields.map(({ name, label, step }) => (
        <label key={name} className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          {label}
          <input
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-200"
            type="number"
            inputMode="decimal"
            step={step}
            value={values[name]}
            onChange={(event) => onChange({ ...values, [name]: event.target.value })}
          />
        </label>
      ))}
      <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
        Option type
        <select
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-200"
          value={values.type}
          onChange={(event) => onChange({ ...values, type: event.target.value as OptionType })}
        >
          <option value="call">Call</option>
          <option value="put">Put</option>
        </select>
      </label>
    </form>
  );
}
