import type { Leg } from "./strategy";

export interface Preset {
  name: string;
  description: string;
  legs: Leg[];
}

const round = (value: number): number => Math.max(Math.round(value), 1);

/** Common strategies, with strikes set around the current stock price. */
export function presets(spot: number): Preset[] {
  const atm = round(spot);
  return [
    {
      name: "Long call",
      description: "Bets on a rise. The most you can lose is what you paid.",
      legs: [{ type: "call", strike: atm, quantity: 1 }],
    },
    {
      name: "Long put",
      description: "Bets on a fall, or protects shares you own.",
      legs: [{ type: "put", strike: atm, quantity: 1 }],
    },
    {
      name: "Bull call spread",
      description: "Buy a call, sell a higher one. Cheaper than a long call, with a capped gain.",
      legs: [
        { type: "call", strike: atm, quantity: 1 },
        { type: "call", strike: round(spot * 1.1), quantity: -1 },
      ],
    },
    {
      name: "Long straddle",
      description: "Buy a call and a put at the same strike. Gains from a big move either way.",
      legs: [
        { type: "call", strike: atm, quantity: 1 },
        { type: "put", strike: atm, quantity: 1 },
      ],
    },
    {
      name: "Iron condor",
      description: "Sell a call and put spread. Collects a credit if the stock stays in a range.",
      legs: [
        { type: "put", strike: round(spot * 0.9), quantity: 1 },
        { type: "put", strike: round(spot * 0.95), quantity: -1 },
        { type: "call", strike: round(spot * 1.05), quantity: -1 },
        { type: "call", strike: round(spot * 1.1), quantity: 1 },
      ],
    },
  ];
}
