export const money = (value: number): string =>
  `${value < 0 ? "-" : ""}$${Math.abs(value).toFixed(4)}`;

export const signedMoney = (value: number): string =>
  `${value >= 0 ? "+" : "-"}$${Math.abs(value).toFixed(2)}`;

export const percent = (value: number, digits = 2): string => `${(value * 100).toFixed(digits)}%`;

export const signedPercent = (value: number): string => `${value >= 0 ? "+" : "-"}${Math.abs(value * 100).toFixed(0)}%`;

export const signedPoints = (value: number): string => `${value >= 0 ? "+" : "-"}${Math.abs(value * 100).toFixed(0)} pts`;
