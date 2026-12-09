import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

describe("App", () => {
  it("shows the default call price and Greeks", () => {
    render(<App />);
    expect(screen.getByTestId("price")).toHaveTextContent("$5.7799");
    expect(screen.getByTestId("greek-delta")).toHaveTextContent("0.4703");
  });

  it("recalculates when the option type changes", async () => {
    render(<App />);
    await userEvent.selectOptions(screen.getByLabelText("Option type"), "put");
    expect(screen.getByTestId("price")).not.toHaveTextContent("$5.7799");
    expect(Number(screen.getByTestId("greek-delta").textContent)).toBeLessThan(0);
  });

  it("solves the implied volatility for the market price", () => {
    render(<App />);
    expect(screen.getByTestId("implied-vol")).toHaveTextContent("%");
  });

  it("explains invalid inputs instead of crashing", async () => {
    render(<App />);
    const spot = screen.getByLabelText("Stock price ($)");
    await userEvent.clear(spot);
    await userEvent.type(spot, "-5");
    expect(screen.getByRole("alert")).toHaveTextContent("Spot and strike must be positive.");
  });

  it("shows the stress test table", () => {
    render(<App />);
    expect(screen.getByRole("table", { name: /change in option value/i })).toBeInTheDocument();
  });
});
