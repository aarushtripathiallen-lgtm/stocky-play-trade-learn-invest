import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, Bar, ComposedChart, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { makeSeries, UNIVERSE, useLiveQuotes, type Region } from "@/lib/market";
import { SectionHead } from "./Sections";

const REGIONS: Region[] = ["US", "Europe", "Asia-Pacific", "Emerging"];
const TFS = ["1D", "1W", "1M", "1Y"];
const tip = { contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 } };

export function Charts({ onContext }: { onContext: (c: string) => void }) {
  const quotes = useLiveQuotes(UNIVERSE);
  const [region, setRegion] = useState<Region>("US");
  const list = quotes.filter((q) => q.region === region);
  const [sym, setSym] = useState("AAPL");
  const sel = quotes.find((q) => q.symbol === sym) ?? list[0];
  const [tf, setTf] = useState("1M");
  const [ind, setInd] = useState({ MA: true, RSI: true, MACD: false });
  const data = useMemo(() => makeSeries(sel.symbol, sel.base, tf), [sel.symbol, sel.base, tf]);
  const live = data.map((d, i) => (i === data.length - 1 ? { ...d, close: sel.price } : d));
  const last = live[live.length - 1];

  useEffect(() => {
    onContext(`Viewing ${sel.name} (${sel.symbol}, ${sel.exchange}) on ${tf} chart, price ${sel.price.toFixed(2)}, RSI ${last.rsi?.toFixed(1)}, MACD ${last.macd?.toFixed(2)}`);
  }, [sel.symbol, tf, Math.round(sel.price)]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (r: Region) => { setRegion(r); setSym(quotes.find((q) => q.region === r)!.symbol); };
  const up = live[live.length - 1].close >= live[0].close;

  return (
    <section id="markets" className="mx-auto max-w-7xl px-6 py-24">
      <SectionHead eyebrow="03 · Technical Analysis Terminal" title="Global Live Charts & Multi-Exchange Analysis" sub="Switch markets, timeframes and indicator overlays to learn how analysts read price action." />
      <div className="mb-5 flex flex-wrap gap-2">
        {REGIONS.map((r) => (
          <button key={r} onClick={() => pick(r)} className={`rounded-lg px-4 py-2 text-sm font-medium transition ${region === r ? "bg-primary text-primary-foreground" : "glass hover:border-primary/40"}`}>{r}</button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <div className="glass divide-y divide-border overflow-hidden">
          {list.map((q) => (
            <button key={q.symbol} onClick={() => setSym(q.symbol)} className={`flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-primary/5 ${q.symbol === sel.symbol ? "bg-primary/10" : ""}`}>
              <div><div className="font-mono text-sm font-semibold">{q.symbol}</div><div className="text-xs text-muted-foreground">{q.name} · {q.exchange}</div></div>
              <div className="text-right font-mono text-sm">
                <div>{q.price.toFixed(2)}</div>
                <div className={q.change >= 0 ? "text-bull text-xs" : "text-bear text-xs"}>{q.change >= 0 ? "+" : ""}{q.change.toFixed(2)}%</div>
              </div>
            </button>
          ))}
        </div>
        <div className="glass p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-sm text-muted-foreground">{sel.name} · {sel.exchange}</div>
              <div className="flex items-baseline gap-3 font-mono"><span className="text-3xl font-bold">{sel.price.toFixed(2)}</span><span className={up ? "text-bull" : "text-bear"}>{((last.close / live[0].close - 1) * 100).toFixed(2)}% {tf}</span></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex rounded-lg bg-muted p-1">{TFS.map((t) => <button key={t} onClick={() => setTf(t)} className={`rounded-md px-3 py-1 font-mono text-xs ${tf === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{t}</button>)}</div>
              {(Object.keys(ind) as (keyof typeof ind)[]).map((k) => (
                <button key={k} onClick={() => setInd({ ...ind, [k]: !ind[k] })} className={`rounded-lg border px-3 py-1 font-mono text-xs ${ind[k] ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{k}</button>
              ))}
            </div>
          </div>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <AreaChart data={live}>
                <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--primary)" stopOpacity={0.4} /><stop offset="1" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
                <XAxis dataKey="t" hide /><YAxis domain={["auto", "auto"]} orientation="right" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip {...tip} formatter={(v: number) => v?.toFixed(2)} />
                <Area dataKey="close" stroke="var(--primary)" strokeWidth={2} fill="url(#g)" isAnimationActive={false} />
                {ind.MA && <Area dataKey="ma20" stroke="var(--chart-3)" fill="none" strokeWidth={1.5} dot={false} isAnimationActive={false} />}
                {ind.MA && <Area dataKey="ma50" stroke="var(--chart-4)" fill="none" strokeWidth={1.5} dot={false} isAnimationActive={false} />}
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {ind.RSI && (
            <div className="mt-3 h-24">
              <div className="font-mono text-xs text-muted-foreground">RSI(14) {last.rsi?.toFixed(1)} — above 70 overbought, below 30 oversold</div>
              <ResponsiveContainer>
                <LineChart data={live}><YAxis domain={[0, 100]} hide /><ReferenceLine y={70} stroke="var(--bear)" strokeDasharray="3 3" /><ReferenceLine y={30} stroke="var(--bull)" strokeDasharray="3 3" /><Line dataKey="rsi" stroke="var(--chart-3)" dot={false} isAnimationActive={false} /><Tooltip {...tip} /></LineChart>
              </ResponsiveContainer>
            </div>
          )}
          {ind.MACD && (
            <div className="mt-6 h-24">
              <div className="font-mono text-xs text-muted-foreground">MACD(12,26,9) — crossovers signal momentum shifts</div>
              <ResponsiveContainer>
                <ComposedChart data={live.map((d) => ({ ...d, hist: (d.macd ?? 0) - (d.signal ?? 0) }))}><YAxis hide /><Bar dataKey="hist" fill="var(--chart-4)" isAnimationActive={false} /><Line dataKey="macd" stroke="var(--primary)" dot={false} isAnimationActive={false} /><Line dataKey="signal" stroke="var(--chart-5)" dot={false} isAnimationActive={false} /><Tooltip {...tip} /></ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
