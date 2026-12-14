import { useEffect, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  Cell,
  ReferenceLine,
  XAxis,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import { UNIVERSE } from "@/lib/market";
import { useRealQuotes } from "@/lib/use-quotes";
import { CountUp } from "./CountUp";
import { SectionHead } from "./Sections";
import { PORTFOLIO_EVENT, useAppState } from "@/lib/app-state";
import {
  equityDomain,
  executeTrade,
  freshPortfolio as fresh,
  START_CAPITAL,
  type PortfolioState as State,
  type Snap,
} from "@/lib/portfolio";

const RANGES = { "1D": 864e5, "1W": 6048e5, "1M": 2592e6, ALL: Infinity } as const;
const KEY = "stocky-portfolio-v2";
const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function Sandbox() {
  const { quotes: live, updatedAt } = useRealQuotes(
    UNIVERSE.map((u) => u.symbol),
    10_000,
  );
  const [range, setRange] = useState<keyof typeof RANGES>("ALL");
  const { money } = useAppState();
  const fmt = (n: number) => money(n, 2);
  const [s, setS] = useState<State>(fresh);
  const [loaded, setLoaded] = useState(false);
  const [sym, setSym] = useState("AAPL");
  const [qty, setQty] = useState(10);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    try {
      const r = localStorage.getItem(KEY);
      if (r) setS(JSON.parse(r));
    } catch (error) {
      console.warn("Could not restore sandbox state from local storage:", error);
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(s));
  }, [s, loaded]);

  const price = (x: string) => live[x]?.priceUsd ?? s.positions[x]?.cost ?? 0;
  const ready = Object.keys(live).length > 0;
  const holdings = Object.entries(s.positions).map(([k, p]) => ({
    k,
    ...p,
    value: p.qty * price(k),
  }));
  const invested = holdings.reduce((a, h) => a + h.value, 0);
  const equity = s.cash + invested;

  const equityRef = useRef(equity);
  equityRef.current = equity;
  useEffect(() => {
    if (!loaded || !ready || holdings.length === 0) return;
    const id = setInterval(
      () =>
        setS((p) => ({
          ...p,
          history: [...p.history, { t: Date.now(), v: equityRef.current }].slice(-3000),
        })),
      5000,
    );
    return () => clearInterval(id);
  }, [loaded, ready, holdings.length]);

  useEffect(() => {
    if (loaded) window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENT, { detail: equity }));
  }, [loaded, Math.round(equity)]); // eslint-disable-line react-hooks/exhaustive-deps

  const trade = (side: "BUY" | "SELL") => {
    if (!live[sym]) return setMsg("Waiting for a live price…");
    try {
      setS(executeTrade(s, side, sym, qty, price, Date.now()));
    } catch (error) {
      return setMsg(error instanceof Error ? error.message : "Trade could not be completed.");
    }
    setMsg(`${side === "BUY" ? "Bought" : "Sold"} ${qty} ${sym} — risk-free!`);
  };

  const pnl = equity - START_CAPITAL;
  const unreal = holdings.reduce((a, h) => a + h.value - h.qty * h.cost, 0);
  const costBasis = holdings.reduce((a, h) => a + h.qty * h.cost, 0);
  const curve = s.history.filter((h) => Date.now() - h.t <= RANGES[range]).map((h) => ({ ...h }));
  const hasPerformance =
    s.history.length > 1 &&
    (s.log.length > 0 || holdings.length > 0 || s.history.some((h) => h.v !== START_CAPITAL));
  const curveColor = equity >= START_CAPITAL ? "var(--bull)" : "var(--bear)";
  const pie = [
    { name: "Cash", value: s.cash },
    ...holdings.map((h) => ({ name: h.k, value: h.value })),
  ];

  return (
    <section id="sandbox" className="mx-auto max-w-7xl px-6 py-24">
      <SectionHead
        eyebrow="05 · Paper Trading"
        title="Virtual Trading & Risk-Free Learning Sandbox"
        sub="Start with $100,000 in virtual capital. Make mistakes here, not with your savings."
      />
      <div className="mb-5 grid gap-4 sm:grid-cols-4">
        {(
          [
            ["Total equity", equity],
            ["Cash", s.cash],
            ["Invested", invested],
            ["Total P&L", pnl],
          ] as const
        ).map(([l, v], i) => (
          <div key={l} className="glass p-5">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div
              className={`mt-1 font-mono text-xl font-bold ${i === 3 ? (pnl >= 0 ? "text-bull" : "text-bear") : ""}`}
            >
              <CountUp value={v} format={(n) => `${i === 3 && n >= 0 ? "+" : ""}${fmt(n)}`} />
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="glass p-5">
          <h3 className="font-semibold">Execution Terminal</h3>
          <label className="mt-4 block text-xs text-muted-foreground">Instrument</label>
          <select
            value={sym}
            onChange={(e) => setSym(e.target.value)}
            className="mt-1 w-full rounded-lg border border-input bg-muted px-3 py-2.5 font-mono text-sm"
          >
            {UNIVERSE.map((u) => (
              <option key={u.symbol} value={u.symbol}>
                {u.symbol} · {u.exchange}
                {live[u.symbol]
                  ? ` · ${live[u.symbol]!.price.toLocaleString()} ${live[u.symbol]!.currency}`
                  : ""}
              </option>
            ))}
          </select>
          <label className="mt-4 block text-xs text-muted-foreground">Quantity</label>
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(0, +e.target.value))}
            className="mt-1 w-full rounded-lg border border-input bg-muted px-3 py-2.5 font-mono text-sm"
          />
          <div className="mt-4 flex justify-between font-mono text-sm">
            <span className="text-muted-foreground">Est. value</span>
            <span>{fmt(price(sym) * qty)}</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              onClick={() => trade("BUY")}
              className="rounded-lg bg-bull py-3 font-semibold text-primary-foreground transition hover:brightness-110"
            >
              BUY
            </button>
            <button
              onClick={() => trade("SELL")}
              className="rounded-lg bg-bear py-3 font-semibold text-foreground transition hover:brightness-110"
            >
              SELL
            </button>
          </div>
          {msg && <p className="mt-3 text-xs text-primary">{msg}</p>}
          <ul className="mt-4 space-y-1 font-mono text-xs text-muted-foreground">
            {s.log.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
          <button
            onClick={() => {
              setS(fresh());
              setMsg("Portfolio reset.");
            }}
            className="mt-4 text-xs text-muted-foreground underline hover:text-foreground"
          >
            Reset portfolio
          </button>
        </div>
        <div className="glass p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold">Equity Growth Curve</h3>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-xs ${unreal >= 0 ? "border-bull/40 bg-bull/10 text-bull" : "border-bear/40 bg-bear/10 text-bear"}`}
                title="Unrealized P&L on open positions"
              >
                Unrealized {unreal >= 0 ? "+" : ""}
                {fmt(unreal)} ({costBasis ? ((unreal / costBasis) * 100).toFixed(2) : "0.00"}%)
              </span>
            </div>
            <div className="flex rounded-lg bg-muted p-1">
              {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`rounded-md px-2.5 py-0.5 font-mono text-xs ${range === r ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-1 font-mono text-[10px] text-muted-foreground">
            Live Yahoo Finance prices, converted to USD ·{" "}
            {updatedAt ? `updated ${new Date(updatedAt).toLocaleTimeString()}` : "loading prices…"}
          </p>
          <div className="mt-3 h-56">
            {!hasPerformance ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                <p className="font-medium">No recorded trading performance yet</p>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Starting balance: {fmt(START_CAPITAL)}. Your first completed trade starts the
                  equity history; gains and losses reflect actual recorded portfolio values.
                </p>
              </div>
            ) : curve.length < 2 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Not enough recorded snapshots in this range.
              </div>
            ) : (
              <ResponsiveContainer>
                <AreaChart data={curve}>
                  <defs>
                    <linearGradient id="eq" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor={curveColor} stopOpacity={0.4} />
                      <stop offset="1" stopColor={curveColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <YAxis
                    domain={equityDomain(curve)}
                    tickFormatter={(v: number) => money(v, 0)}
                    orientation="right"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={95}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                    }}
                    formatter={(v) => fmt(Number(v))}
                    labelFormatter={(_, p) =>
                      p[0] ? new Date((p[0].payload as Snap).t).toLocaleString() : ""
                    }
                  />
                  <XAxis
                    dataKey="t"
                    type="number"
                    domain={["dataMin", "dataMax"]}
                    tickFormatter={(t: number) =>
                      new Date(t).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })
                    }
                    minTickGap={40}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  />
                  <ReferenceLine
                    y={START_CAPITAL}
                    stroke="var(--muted-foreground)"
                    strokeDasharray="3 3"
                  />
                  <Area
                    dataKey="v"
                    stroke={curveColor}
                    strokeWidth={2}
                    fill="url(#eq)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="h-44">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={pie} dataKey="value" innerRadius={45} outerRadius={70} stroke="none">
                    {pie.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % 5]!} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                    }}
                    formatter={(v) => fmt(Number(v))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-sm">
              <div className="text-xs text-muted-foreground">Asset allocation</div>
              {pie.map((p, i) => (
                <div key={p.name} className="flex items-center justify-between font-mono">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ background: COLORS[i % 5]! }}
                    />
                    {p.name}
                  </span>
                  <span>{((p.value / equity) * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
