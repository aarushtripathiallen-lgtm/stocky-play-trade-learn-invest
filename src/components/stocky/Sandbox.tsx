import { useEffect, useState } from "react";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, YAxis } from "recharts";
import { UNIVERSE, useLiveQuotes } from "@/lib/market";
import { SectionHead } from "./Sections";
import { PORTFOLIO_EVENT, useAppState } from "@/lib/app-state";

type Pos = { qty: number; cost: number };
type State = { cash: number; positions: Record<string, Pos>; history: number[]; log: string[] };
const START: State = { cash: 100_000, positions: {}, history: [100_000], log: [] };
const KEY = "stocky-portfolio-v1";
const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export function Sandbox() {
  const quotes = useLiveQuotes(UNIVERSE);
  const { money } = useAppState();
  const fmt = (n: number) => money(n, 2);
  const [s, setS] = useState<State>(START);
  const [loaded, setLoaded] = useState(false);
  const [sym, setSym] = useState("AAPL");
  const [qty, setQty] = useState(10);
  const [msg, setMsg] = useState("");

  useEffect(() => { try { const r = localStorage.getItem(KEY); if (r) setS(JSON.parse(r)); } catch {} setLoaded(true); }, []);
  useEffect(() => { if (loaded) localStorage.setItem(KEY, JSON.stringify(s)); }, [s, loaded]);

  const price = (x: string) => quotes.find((q) => q.symbol === x)?.price ?? 0;
  const holdings = Object.entries(s.positions).map(([k, p]) => ({ k, ...p, value: p.qty * price(k) }));
  const invested = holdings.reduce((a, h) => a + h.value, 0);
  const equity = s.cash + invested;

  useEffect(() => {
    if (!loaded) return;
    const id = setInterval(() => setS((p) => ({ ...p, history: [...p.history, equity].slice(-120) })), 4000);
    return () => clearInterval(id);
  }, [loaded, equity]);

  useEffect(() => { if (loaded) window.dispatchEvent(new CustomEvent(PORTFOLIO_EVENT, { detail: equity })); }, [loaded, Math.round(equity)]); // eslint-disable-line react-hooks/exhaustive-deps

  const trade = (side: "BUY" | "SELL") => {
    const p = price(sym), cost = p * qty, pos = s.positions[sym];
    if (qty <= 0) return;
    if (side === "BUY" && cost > s.cash) return setMsg("Insufficient virtual cash.");
    if (side === "SELL" && (!pos || pos.qty < qty)) return setMsg("You don't hold enough shares.");
    const positions = { ...s.positions };
    if (side === "BUY") positions[sym] = { qty: (pos?.qty ?? 0) + qty, cost: ((pos?.cost ?? 0) * (pos?.qty ?? 0) + cost) / ((pos?.qty ?? 0) + qty) };
    else if (pos!.qty === qty) delete positions[sym];
    else positions[sym] = { cost: pos!.cost, qty: pos!.qty - qty };
    setS({ ...s, cash: s.cash + (side === "BUY" ? -cost : cost), positions, log: [`${side} ${qty} ${sym} @ ${p.toFixed(2)}`, ...s.log].slice(0, 6) });
    setMsg(`${side === "BUY" ? "Bought" : "Sold"} ${qty} ${sym} — risk-free!`);
  };

  const pnl = equity - 100_000;
  const pie = [{ name: "Cash", value: s.cash }, ...holdings.map((h) => ({ name: h.k, value: h.value }))];

  return (
    <section id="sandbox" className="mx-auto max-w-7xl px-6 py-24">
      <SectionHead eyebrow="05 · Paper Trading" title="Virtual Trading & Risk-Free Learning Sandbox" sub="Start with $100,000 in virtual capital. Make mistakes here, not with your savings." />
      <div className="mb-5 grid gap-4 sm:grid-cols-4">
        {[["Total equity", fmt(equity)], ["Cash", fmt(s.cash)], ["Invested", fmt(invested)], ["Total P&L", `${pnl >= 0 ? "+" : ""}${fmt(pnl)}`]].map(([l, v], i) => (
          <div key={l} className="glass p-5"><div className="text-xs text-muted-foreground">{l}</div><div className={`mt-1 font-mono text-xl font-bold ${i === 3 ? (pnl >= 0 ? "text-bull" : "text-bear") : ""}`}>{v}</div></div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="glass p-5">
          <h3 className="font-semibold">Execution Terminal</h3>
          <label className="mt-4 block text-xs text-muted-foreground">Instrument</label>
          <select value={sym} onChange={(e) => setSym(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-muted px-3 py-2.5 font-mono text-sm">
            {UNIVERSE.map((u) => <option key={u.symbol} value={u.symbol}>{u.symbol} · {u.exchange}</option>)}
          </select>
          <label className="mt-4 block text-xs text-muted-foreground">Quantity</label>
          <input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(0, +e.target.value))} className="mt-1 w-full rounded-lg border border-input bg-muted px-3 py-2.5 font-mono text-sm" />
          <div className="mt-4 flex justify-between font-mono text-sm"><span className="text-muted-foreground">Est. value</span><span>{fmt(price(sym) * qty)}</span></div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button onClick={() => trade("BUY")} className="rounded-lg bg-bull py-3 font-semibold text-primary-foreground transition hover:brightness-110">BUY</button>
            <button onClick={() => trade("SELL")} className="rounded-lg bg-bear py-3 font-semibold text-foreground transition hover:brightness-110">SELL</button>
          </div>
          {msg && <p className="mt-3 text-xs text-primary">{msg}</p>}
          <ul className="mt-4 space-y-1 font-mono text-xs text-muted-foreground">{s.log.map((l, i) => <li key={i}>{l}</li>)}</ul>
          <button onClick={() => { setS(START); setMsg("Portfolio reset."); }} className="mt-4 text-xs text-muted-foreground underline hover:text-foreground">Reset portfolio</button>
        </div>
        <div className="glass p-5 lg:col-span-2">
          <h3 className="font-semibold">Equity Growth Curve</h3>
          <div className="mt-3 h-56">
            <ResponsiveContainer>
              <AreaChart data={s.history.map((v, i) => ({ i, v }))}>
                <defs><linearGradient id="eq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--bull)" stopOpacity={0.4} /><stop offset="1" stopColor="var(--bull)" stopOpacity={0} /></linearGradient></defs>
                <YAxis domain={["auto", "auto"]} orientation="right" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} formatter={(v) => fmt(Number(v))} labelFormatter={() => ""} />
                <Area dataKey="v" stroke="var(--bull)" strokeWidth={2} fill="url(#eq)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="h-44">
              <ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" innerRadius={45} outerRadius={70} stroke="none">{pie.map((_, i) => <Cell key={i} fill={COLORS[i % 5]!} />)}</Pie><Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} formatter={(v) => fmt(Number(v))} /></PieChart></ResponsiveContainer>
            </div>
            <div className="space-y-2 text-sm">
              <div className="text-xs text-muted-foreground">Asset allocation</div>
              {pie.map((p, i) => (
                <div key={p.name} className="flex items-center justify-between font-mono"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[i % 5]! }} />{p.name}</span><span>{((p.value / equity) * 100).toFixed(1)}%</span></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
