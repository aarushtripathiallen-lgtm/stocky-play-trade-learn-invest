export const START_CAPITAL = 100_000;
export type Pos = { qty: number; cost: number };
export type Snap = { t: number; v: number };
export type PortfolioState = {
  cash: number;
  positions: Record<string, Pos>;
  history: Snap[];
  log: string[];
};

export const freshPortfolio = (): PortfolioState => ({
  cash: START_CAPITAL,
  positions: {},
  history: [{ t: Date.now(), v: START_CAPITAL }],
  log: [],
});

export function equityDomain(history: Snap[]): [number, number] {
  const values = history.map((point) => point.v).filter(Number.isFinite);
  const min = values.length ? Math.min(...values) : START_CAPITAL;
  const max = values.length ? Math.max(...values) : START_CAPITAL;
  const padding = Math.max(500, (max - min) * 0.1);
  return [Math.floor((min - padding) / 100) * 100, Math.ceil((max + padding) / 100) * 100];
}

export function executeTrade(
  state: PortfolioState,
  side: "BUY" | "SELL",
  symbol: string,
  qty: number,
  price: (symbol: string) => number,
  now: number,
): PortfolioState {
  const p = price(symbol),
    total = p * qty,
    pos = state.positions[symbol];
  if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(p) || p <= 0)
    throw new Error("Enter a valid quantity and wait for a live price.");
  if (side === "BUY" && total > state.cash) throw new Error("Insufficient virtual cash.");
  if (side === "SELL" && (!pos || pos.qty < qty)) throw new Error("You don't hold enough shares.");
  const positions = { ...state.positions };
  if (side === "BUY")
    positions[symbol] = {
      qty: (pos?.qty ?? 0) + qty,
      cost: ((pos?.cost ?? 0) * (pos?.qty ?? 0) + total) / ((pos?.qty ?? 0) + qty),
    };
  else if (pos) {
    if (pos.qty === qty) delete positions[symbol];
    else positions[symbol] = { cost: pos.cost, qty: pos.qty - qty };
  }
  const cash = state.cash + (side === "BUY" ? -total : total);
  const value =
    cash +
    Object.entries(positions).reduce((sum, [key, holding]) => sum + holding.qty * price(key), 0);
  return {
    cash,
    positions,
    history: [...state.history, { t: now, v: value }].slice(-3000),
    log: [`${side} ${qty} ${symbol} @ ${p.toFixed(2)}`, ...state.log].slice(0, 6),
  };
}
