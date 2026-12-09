import type { MarketForm as MarketValues } from "../lib/formState";
import { inputClass } from "./ui";

interface Props {
  values: MarketValues;
  onChange: (values: MarketValues) => void;
}

const fields: { name: keyof MarketValues; label: string; step: string }[] = [
  { name: "spot", label: "Stock price ($)", step: "any" },
  { name: "maturity", label: "Time to expiry (years)", step: "any" },
  { name: "rate", label: "Risk-free rate (%)", step: "0.25" },
  { name: "vol", label: "Volatility (%)", step: "any" },
];

export default function MarketForm({ values, onChange }: Props) {
  return (
    <form className="grid grid-cols-2 gap-4 sm:grid-cols-4" onSubmit={(event) => event.preventDefault()} aria-label="Market inputs">
      {fields.map(({ name, label, step }) => (
        <label key={name} className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          {label}
          <input
            className={inputClass}
            type="number"
            inputMode="decimal"
            step={step}
            value={values[name]}
            onChange={(event) => onChange({ ...values, [name]: event.target.value })}
          />
        </label>
      ))}
    </form>
  );
}
