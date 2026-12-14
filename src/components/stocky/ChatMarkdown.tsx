import { useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SlidersHorizontal } from "lucide-react";
import { CountUp } from "./CountUp";

const TAGS: [RegExp, string][] = [
  [/\[\s*🟢?\s*LIVE[^\]]*\]/gi, "`§LIVE`"],
  [/\[\s*⚡?\s*CALCULATED[^\]]*\]/gi, "`§CALC`"],
  [/\[\s*🎯?\s*SCENARIO ASSUMPTION[^\]]*\]/gi, "`§ASSUME`"],
];
const BADGE: Record<string, [string, string]> = {
  "§LIVE": ["badge-live", "🟢 LIVE: yfinance"],
  "§CALC": ["badge-calc", "⚡ CALCULATED"],
  "§ASSUME": ["badge-assume", "🎯 SCENARIO"],
};

const withBadges = (t: string) => TAGS.reduce((acc, [re, rep]) => acc.replace(re, rep), t);

export function ChatMarkdown({ text, streaming }: { text: string; streaming: boolean }) {
  return (
    <div className="chat-md space-y-2 leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:text-primary">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code: ({ children }) => {
            const key = String(children);
            const b = BADGE[key];
            return b ? (
              <span className={`chat-badge ${b[0]}`}>{b[1]}</span>
            ) : (
              <code className="rounded bg-muted px-1 font-mono text-xs">{children}</code>
            );
          },
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-border px-2 py-1.5 text-left font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-border/60 px-2 py-1.5 align-top">{children}</td>
          ),
        }}
      >
        {withBadges(text)}
      </ReactMarkdown>
      {streaming && <span className="chat-cursor" aria-hidden="true" />}
    </div>
  );
}

export const hasScenarioTable = (t: string) =>
  /\|/.test(t) && /bull/i.test(t) && /bear/i.test(t) && /base/i.test(t);

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  suffix: string;
}) {
  return (
    <label className="block text-xs">
      <span className="flex justify-between text-muted-foreground">
        <span>{label}</span>
        <span className="font-mono text-foreground">
          {value}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="mt-1 w-full accent-[var(--primary)]"
      />
    </label>
  );
}

export function ScenarioCalculator({
  ticker,
  price: p0,
  pe: pe0,
  currency,
}: {
  ticker?: string;
  price?: number;
  pe?: number | null;
  currency?: string;
}) {
  const [price, setPrice] = useState(p0 ?? 100);
  const [startPe, setStartPe] = useState(Math.round((pe0 ?? 25) * 10) / 10);
  const [cagr, setCagr] = useState(15);
  const [termPe, setTermPe] = useState(Math.round(pe0 ?? 25));
  const target = price * Math.pow(1 + cagr / 100, 5) * (termPe / (startPe || 1));
  const multiple = target / (price || 1);
  const annual = (Math.pow(multiple, 1 / 5) - 1) * 100;
  const fmt = (n: number) =>
    `${currency && currency !== "USD" ? `${currency} ` : "$"}${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  const card = (label: string, node: ReactNode) => (
    <div className="rounded-lg bg-muted/60 p-2.5">
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className="font-mono text-sm font-bold">{node}</div>
    </div>
  );
  return (
    <div className="glass mt-3 space-y-3 p-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center gap-2 text-xs font-semibold">
        <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
        Adjust Scenario Assumptions
        {ticker && <span className="font-mono text-muted-foreground">· {ticker}</span>}
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <label className="text-muted-foreground">
          Starting price
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(+e.target.value)}
            className="mt-1 w-full rounded border border-input bg-muted px-2 py-1 font-mono text-foreground"
          />
        </label>
        <label className="text-muted-foreground">
          Starting P/E
          <input
            type="number"
            value={startPe}
            onChange={(e) => setStartPe(+e.target.value)}
            className="mt-1 w-full rounded border border-input bg-muted px-2 py-1 font-mono text-foreground"
          />
        </label>
      </div>
      <Slider
        label="5-Year EPS CAGR"
        value={cagr}
        min={-20}
        max={60}
        step={1}
        onChange={setCagr}
        suffix="%"
      />
      <Slider
        label="Terminal P/E Multiple"
        value={termPe}
        min={5}
        max={80}
        step={1}
        onChange={setTermPe}
        suffix="x"
      />
      <div className="grid grid-cols-3 gap-2">
        {card("Target price", <CountUp value={target} format={fmt} />)}
        {card("5-yr multiple", <CountUp value={multiple} format={(n) => `${n.toFixed(2)}x`} />)}
        {card("Implied CAGR", <CountUp value={annual} format={(n) => `${n.toFixed(1)}%`} />)}
      </div>
      <p className="text-[10px] text-muted-foreground">
        Target = Price × (1 + CAGR)^5 × (Terminal P/E ÷ Starting P/E). Educational estimate, not
        advice.
      </p>
    </div>
  );
}
