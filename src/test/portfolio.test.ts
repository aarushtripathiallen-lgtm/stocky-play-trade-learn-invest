import { describe, expect, it } from "vitest";
import { equityDomain, executeTrade, freshPortfolio } from "@/lib/portfolio";

describe("genuine paper portfolio history", () => {
  it("starts with $100,000 and only the real starting snapshot", () => {
    const state = freshPortfolio();
    expect(state.cash).toBe(100_000);
    expect(state.history).toHaveLength(1);
    expect(state.history[0]?.v).toBe(100_000);
    expect(state.log).toEqual([]);
    expect(state.positions).toEqual({});
  });
  it("records a purchase without fabricating a gain", () => {
    const state = executeTrade(freshPortfolio(), "BUY", "AAPL", 10, () => 200, 123456);
    expect(state.cash).toBe(98_000);
    expect(state.positions["AAPL"]).toEqual({ qty: 10, cost: 200 });
    expect(state.history.at(-1)).toEqual({ t: 123456, v: 100_000 });
    expect(state.history).toHaveLength(2);
  });
  it("realizes only the observed price change when selling", () => {
    const bought = executeTrade(freshPortfolio(), "BUY", "AAPL", 10, () => 200, 100);
    const sold = executeTrade(bought, "SELL", "AAPL", 10, () => 210, 200);
    expect(sold.cash).toBe(100_100);
    expect(sold.positions).toEqual({});
    expect(sold.history.at(-1)).toEqual({ t: 200, v: 100_100 });
  });
  it("keeps weighted cost and partial sales accurate", () => {
    const first = executeTrade(freshPortfolio(), "BUY", "AAPL", 10, () => 200, 100);
    const second = executeTrade(first, "BUY", "AAPL", 10, () => 220, 200);
    const sold = executeTrade(second, "SELL", "AAPL", 5, () => 230, 300);
    expect(sold.positions["AAPL"]).toEqual({ qty: 15, cost: 210 });
    expect(sold.cash).toBe(96_950);
    expect(sold.history.at(-1)?.v).toBe(100_400);
  });
  it("rejects insufficient cash and shares without modifying history", () => {
    const state = freshPortfolio();
    expect(() => executeTrade(state, "BUY", "AAPL", 1001, () => 100, 1)).toThrow(
      "Insufficient virtual cash.",
    );
    expect(() => executeTrade(state, "SELL", "AAPL", 1, () => 100, 1)).toThrow(
      "You don't hold enough shares.",
    );
    expect(state.history).toHaveLength(1);
  });
  it("pads a flat $100,000 curve by $500 instead of microscopic ticks", () => {
    expect(
      equityDomain([
        { t: 1, v: 100_000 },
        { t: 2, v: 100_000 },
      ]),
    ).toEqual([99_500, 100_500]);
  });
  it("preserves compatibility with the persisted portfolio shape", () => {
    const state = executeTrade(freshPortfolio(), "BUY", "AAPL", 10, () => 200, 100);
    expect(
      executeTrade(JSON.parse(JSON.stringify(state)), "SELL", "AAPL", 10, () => 200, 200).cash,
    ).toBe(100_000);
  });
});
