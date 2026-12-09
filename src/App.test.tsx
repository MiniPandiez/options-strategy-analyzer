import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("App", () => {
  it("shows the cost and Greeks of the default long call", () => {
    render(<App />);
    expect(screen.getByTestId("net-cost")).toHaveTextContent("$577.99");
    expect(screen.getByTestId("greek-delta")).toHaveTextContent("47.03");
    expect(screen.getByTestId("max-profit")).toHaveTextContent("Unlimited");
    expect(screen.getByTestId("max-loss")).toHaveTextContent("-$577.99");
  });

  it("switches strategy with a preset", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Long straddle" }));
    expect(screen.getByTestId("breakevens").textContent).toContain(" and ");
    expect(screen.getByRole("table", { name: /option legs/i }).querySelectorAll("tbody tr")).toHaveLength(2);
  });

  it("shows a credit and capped profit for an iron condor", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Iron condor" }));
    expect(screen.getByText("Net credit")).toBeInTheDocument();
    expect(screen.getByTestId("max-profit")).not.toHaveTextContent("Unlimited");
    expect(screen.getByTestId("max-loss")).not.toHaveTextContent("Unlimited");
  });

  it("adds and removes legs", async () => {
    render(<App />);
    const legs = () => within(screen.getByRole("table", { name: /option legs/i })).getAllByRole("row").length - 1;
    expect(legs()).toBe(1);
    expect(screen.getByRole("button", { name: "Remove leg 1" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Add leg" }));
    expect(legs()).toBe(2);
    await userEvent.click(screen.getByRole("button", { name: "Remove leg 2" }));
    expect(legs()).toBe(1);
  });

  it("explains invalid input instead of crashing", async () => {
    render(<App />);
    const spot = screen.getByLabelText("Stock price ($)");
    await userEvent.clear(spot);
    await userEvent.type(spot, "-5");
    expect(screen.getByRole("alert")).toHaveTextContent("Spot and strike must be positive.");
  });

  it("writes the strategy into the address bar so it can be shared", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: "Bull call spread" }));
    expect(window.location.search).toContain("legs=c%3A100%3A1%2Cc%3A110%3A-1");
  });

  it("loads a strategy from a shared link", () => {
    window.history.replaceState(null, "", "/?s=120&t=1&r=3&v=30&legs=p:110:-1");
    render(<App />);
    expect(screen.getByLabelText("Stock price ($)")).toHaveValue(120);
    expect(screen.getByLabelText("Leg 1 type")).toHaveValue("put");
    expect(screen.getByLabelText("Leg 1 strike")).toHaveValue(110);
    expect(screen.getByLabelText("Leg 1 contracts")).toHaveValue(-1);
  });

  it("solves implied volatility for the first leg", () => {
    render(<App />);
    expect(screen.getByTestId("implied-vol")).toHaveTextContent("%");
  });

  it("shows the stress test table", () => {
    render(<App />);
    expect(screen.getByRole("table", { name: /change in position value/i })).toBeInTheDocument();
  });
});
