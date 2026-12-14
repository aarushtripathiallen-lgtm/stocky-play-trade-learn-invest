import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  ComposedChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getHistory } from "@/lib/market.functions";
import { useRealQuotes } from "@/lib/use-quotes";
import {
  assetFor,
  computeIndicators,
  MARKET_REGIONS,
  MARKETS,
  type MarketAsset,
  type MarketRegion,
} from "@/lib/market";
import { useAppState } from "@/lib/app-state";
import { SectionHead } from "./Sections";

const TFS = ["1D", "1W", "1M", "1Y"];
const PILLS = ["All Assets", "Tech & AI", "Clean Energy", "Indices", "Top Gainers"] as const;
type Pill = (typeof PILLS)[number];
const tip = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    fontSize: 12,
  },
};

export function Charts({ initialRegion }: { initialRegion?: MarketRegion | undefined }) {
  const { setChartContext: onContext } = useAppState();
  const [custom, setCustom] = useState<MarketAsset[]>([]);
  const all = useMemo(() => [...MARKETS, ...custom], [custom]);
  const { quotes: real, updatedAt } = useRealQuotes(all.map((a) => a.symbol));
  const quotes = all.map((a) => {
    const r = real[a.symbol];
    return {
      ...a,
      name: r?.name ?? a.name,
      price: r?.price ?? NaN,
      change: r?.change ?? 0,
      live: !!r,
    };
  });
  const [region, setRegion] = useState<MarketRegion | "Search">(initialRegion ?? "US & Americas");
  const [pill, setPill] = useState<Pill>("All Assets");
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (initialRegion) setRegion(initialRegion);
  }, [initialRegion]);
  const inRegion = quotes.filter((q) =>
    region === "Search" ? custom.some((c) => c.symbol === q.symbol) : q.region === region,
  );
  const list =
    pill === "All Assets"
      ? inRegion
      : pill === "Indices"
        ? inRegion.filter((q) => q.category === "Index")
        : pill === "Top Gainers"
          ? [...inRegion].sort((a, b) => b.change - a.change).slice(0, 3)
          : inRegion.filter((q) => q.category === pill);
  const [sym, setSym] = useState("^GSPC");
  const sel = quotes.find((q) => q.symbol === sym) ?? quotes[0]!;
  const [tf, setTf] = useState("1M");
  const [ind, setInd] = useState({ MA: true, RSI: true, MACD: false });
  const fetchHistory = useServerFn(getHistory);
  const hist = useQuery({
    queryKey: ["history", sel.symbol, tf],
    queryFn: () => fetchHistory({ data: { symbol: sel.symbol, tf: tf as "1M" } }),
    refetchInterval: tf === "1D" ? 60_000 : 300_000,
  });
  const live = useMemo(() => {
    if (!hist.data) return [];
    const pts = computeIndicators(hist.data.points).slice(-hist.data.keep);
    if (pts.length && Number.isFinite(sel.price))
      pts[pts.length - 1] = { ...pts[pts.length - 1]!, close: sel.price };
    return pts;
  }, [hist.data, sel.price]);
  const last = live[live.length - 1] ?? { close: sel.price, rsi: undefined, macd: undefined };

  useEffect(() => {
    onContext(
      `Viewing ${sel.name} (${sel.symbol}, ${sel.exchange}) on ${tf} chart, price ${Number.isFinite(sel.price) ? sel.price.toFixed(2) : "loading"} (live Yahoo Finance), RSI ${last.rsi?.toFixed(1)}, MACD ${last.macd?.toFixed(2)}`,
    );
  }, [sel.symbol, tf, Math.round(sel.price)]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (r: MarketRegion) => {
    setRegion(r);
    setPill("All Assets");
    setSym(quotes.find((q) => q.region === r)!.symbol);
  };
  const search = (e: FormEvent) => {
    e.preventDefault();
    const t = query.trim().toUpperCase();
    if (!/^[A-Z0-9.^=-]{1,15}$/.test(t)) return;
    const known = MARKETS.find((m) => m.symbol === t);
    if (known) {
      setRegion(known.region);
      setPill("All Assets");
    } else {
      if (!custom.some((c) => c.symbol === t)) setCustom((c) => [...c, assetFor(t)]);
      setRegion("Search");
    }
    setSym(t);
    setQuery("");
  };
  const first = live[0]?.close ?? last.close;
  const up = last.close >= first;

  return (
    <section id="markets" className="mx-auto max-w-7xl px-6 py-24">
      <SectionHead
        eyebrow="Markets · Trading Terminal"
        title="Global Market Explorer"
        sub="Browse regions, filter by theme, or search any yfinance-style ticker to load its chart, RSI and MACD."
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {MARKET_REGIONS.map((r) => (
          <button
            key={r}
            onClick={() => pick(r)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${region === r ? "bg-primary text-primary-foreground" : "glass hover:border-primary/40"}`}
          >
            {r}
          </button>
        ))}
        <form
          onSubmit={search}
          className="ml-auto flex items-center gap-2 rounded-lg border border-input bg-muted px-3 py-1.5"
          role="search"
        >
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ticker e.g. MSFT, INFY.NS"
            aria-label="Search ticker symbol"
            className="w-48 bg-transparent font-mono text-sm outline-none"
          />
        </form>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {PILLS.map((p) => (
          <button
            key={p}
            onClick={() => setPill(p)}
            className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${pill === p ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <div className="glass divide-y divide-border overflow-hidden">
          {list.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">
              No assets match this filter in {region}.
            </p>
          )}
          {list.map((q) => (
            <button
              key={q.symbol}
              onClick={() => setSym(q.symbol)}
              className={`flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-primary/5 ${q.symbol === sel.symbol ? "bg-primary/10" : ""}`}
            >
              <div>
                <div className="font-mono text-sm font-semibold">{q.symbol}</div>
                <div className="text-xs text-muted-foreground">
                  {q.name} · {q.exchange}
                </div>
              </div>
              <div className="text-right font-mono text-sm">
                <div>{q.live ? q.price.toFixed(2) : "…"}</div>
                <div className={q.change >= 0 ? "text-bull text-xs" : "text-bear text-xs"}>
                  {q.change >= 0 ? "+" : ""}
                  {q.change.toFixed(2)}%
                </div>
              </div>
            </button>
          ))}
        </div>
        <div className="glass p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-sm text-muted-foreground">
                {sel.name} · {sel.exchange}
              </div>
              <div className="flex items-baseline gap-3 font-mono">
                <span className="text-3xl font-bold">
                  {Number.isFinite(sel.price) ? sel.price.toFixed(2) : "—"}
                </span>
                <span className={up ? "text-bull" : "text-bear"}>
                  {((last.close / first - 1) * 100).toFixed(2)}% {tf}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex rounded-lg bg-muted p-1">
                {TFS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTf(t)}
                    className={`rounded-md px-3 py-1 font-mono text-xs ${tf === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {(Object.keys(ind) as (keyof typeof ind)[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setInd({ ...ind, [k]: !ind[k] })}
                  className={`rounded-lg border px-3 py-1 font-mono text-xs ${ind[k] ? "border-primary text-primary" : "border-border text-muted-foreground"}`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
            <span className="live-pill">● LIVE · Yahoo Finance</span>
            {updatedAt ? `updated ${new Date(updatedAt).toLocaleTimeString()}` : ""}
          </div>
          {hist.isLoading && (
            <p className="mt-6 text-sm text-muted-foreground">Loading price history…</p>
          )}
          {!hist.isLoading && !hist.data && (
            <p className="mt-6 text-sm text-bear">
              No data found for {sel.symbol}. Check the ticker symbol (e.g. INFY.NS, ^GSPC,
              BTC-USD).
            </p>
          )}
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <AreaChart data={live}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--primary)" stopOpacity={0.4} />
                    <stop offset="1" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" hide />
                <YAxis
                  domain={["auto", "auto"]}
                  orientation="right"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip {...tip} formatter={(v) => Number(v).toFixed(2)} />
                <Area
                  dataKey="close"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fill="url(#g)"
                  isAnimationActive={false}
                />
                {ind.MA && (
                  <Area
                    dataKey="ma20"
                    stroke="var(--chart-3)"
                    fill="none"
                    strokeWidth={1.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                )}
                {ind.MA && (
                  <Area
                    dataKey="ma50"
                    stroke="var(--chart-4)"
                    fill="none"
                    strokeWidth={1.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {ind.RSI && (
            <div className="mt-3 h-24">
              <div className="font-mono text-xs text-muted-foreground">
                RSI(14) {last.rsi?.toFixed(1)} — above 70 overbought, below 30 oversold
              </div>
              <ResponsiveContainer>
                <LineChart data={live}>
                  <YAxis domain={[0, 100]} hide />
                  <ReferenceLine y={70} stroke="var(--bear)" strokeDasharray="3 3" />
                  <ReferenceLine y={30} stroke="var(--bull)" strokeDasharray="3 3" />
                  <Line
                    dataKey="rsi"
                    stroke="var(--chart-3)"
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Tooltip {...tip} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          {ind.MACD && (
            <div className="mt-6 h-24">
              <div className="font-mono text-xs text-muted-foreground">
                MACD(12,26,9) — crossovers signal momentum shifts
              </div>
              <ResponsiveContainer>
                <ComposedChart
                  data={live.map((d) => ({ ...d, hist: (d.macd ?? 0) - (d.signal ?? 0) }))}
                >
                  <YAxis hide />
                  <Bar dataKey="hist" fill="var(--chart-4)" isAnimationActive={false} />
                  <Line
                    dataKey="macd"
                    stroke="var(--primary)"
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    dataKey="signal"
                    stroke="var(--chart-5)"
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Tooltip {...tip} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
