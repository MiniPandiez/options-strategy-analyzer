export const money = (value: number): string => `${value < 0 ? "-" : ""}$${Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const signedMoney = (value: number): string => `${value < 0 ? "-" : "+"}${money(Math.abs(value))}`;

export const percent = (value: number, digits = 2): string => `${(value * 100).toFixed(digits)}%`;

export const signedPercent = (value: number): string => `${value >= 0 ? "+" : "-"}${Math.abs(value * 100).toFixed(0)}%`;

export const signedPoints = (value: number): string => `${value >= 0 ? "+" : "-"}${Math.abs(value * 100).toFixed(0)} pts`;
