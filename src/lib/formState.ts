import type { OptionType } from "./blackScholes";
import type { Leg, Market } from "./strategy";

/** What the user has typed. Kept as strings so a half-typed number is not rewritten under them. */
export interface MarketForm {
  spot: string;
  maturity: string;
  /** Percent, for example "4". */
  rate: string;
  /** Percent, for example "25". */
  vol: string;
}

export interface LegForm {
  id: string;
  type: OptionType;
  strike: string;
  quantity: string;
}

export interface FormState {
  market: MarketForm;
  legs: LegForm[];
}

let counter = 0;
export const newLegId = (): string => `leg-${++counter}`;

export const DEFAULT_STATE: FormState = {
  market: { spot: "100", maturity: "0.5", rate: "4", vol: "25" },
  legs: [{ id: "leg-0", type: "call", strike: "105", quantity: "1" }],
};

export function legsToForm(legs: Leg[]): LegForm[] {
  return legs.map((leg) => ({
    id: newLegId(),
    type: leg.type,
    strike: String(leg.strike),
    quantity: String(leg.quantity),
  }));
}

/** Convert what was typed into numbers. Throws a RangeError that explains the problem. */
export function toModel(state: FormState): { market: Market; legs: Leg[] } {
  const number = (text: string, label: string): number => {
    const value = Number(text);
    if (text.trim() === "" || !Number.isFinite(value)) throw new RangeError(`${label} must be a number.`);
    return value;
  };
  const market: Market = {
    spot: number(state.market.spot, "Stock price"),
    maturity: number(state.market.maturity, "Time to expiry"),
    rate: number(state.market.rate, "Risk-free rate") / 100,
    vol: number(state.market.vol, "Volatility") / 100,
  };
  const legs: Leg[] = state.legs.map((leg) => ({
    type: leg.type,
    strike: number(leg.strike, "Strike"),
    quantity: number(leg.quantity, "Quantity"),
  }));
  return { market, legs };
}

/** Shareable link format: ?s=100&t=0.5&r=4&v=25&legs=c:105:1,p:95:-1 */
export function toQuery(state: FormState): string {
  const params = new URLSearchParams({
    s: state.market.spot,
    t: state.market.maturity,
    r: state.market.rate,
    v: state.market.vol,
    legs: state.legs.map((leg) => `${leg.type === "call" ? "c" : "p"}:${leg.strike}:${leg.quantity}`).join(","),
  });
  return params.toString();
}

const isNumeric = (text: string | null): text is string => text !== null && text.trim() !== "" && Number.isFinite(Number(text));

/** Read a shared link. Anything missing or malformed falls back to the defaults. */
export function fromQuery(search: string): FormState {
  const params = new URLSearchParams(search);
  const pick = (key: string, fallback: string): string => {
    const value = params.get(key);
    return isNumeric(value) ? value : fallback;
  };
  const market: MarketForm = {
    spot: pick("s", DEFAULT_STATE.market.spot),
    maturity: pick("t", DEFAULT_STATE.market.maturity),
    rate: pick("r", DEFAULT_STATE.market.rate),
    vol: pick("v", DEFAULT_STATE.market.vol),
  };

  const legs: LegForm[] = [];
  for (const part of (params.get("legs") ?? "").split(",")) {
    const [kind, strike, quantity] = part.split(":");
    if ((kind !== "c" && kind !== "p") || !isNumeric(strike ?? null) || !isNumeric(quantity ?? null)) continue;
    legs.push({ id: newLegId(), type: kind === "c" ? "call" : "put", strike: strike!, quantity: quantity! });
    if (legs.length === 6) break;
  }
  return { market, legs: legs.length > 0 ? legs : DEFAULT_STATE.legs.map((leg) => ({ ...leg, id: newLegId() })) };
}
