import { useEffect, useState } from "react";

export type Quote = {
  symbol: string;
  name: string;
  exchange: string;
  region: Region;
  price: number;
  change: number;
};
export type Region = "US" | "Europe" | "Asia-Pacific" | "Emerging";

export const UNIVERSE: Omit<Quote, "change">[] = [
  { symbol: "AAPL", name: "Apple Inc.", exchange: "NASDAQ", region: "US", price: 228.4 },
  { symbol: "MSFT", name: "Microsoft", exchange: "NASDAQ", region: "US", price: 441.2 },
  { symbol: "NVDA", name: "NVIDIA", exchange: "NASDAQ", region: "US", price: 132.8 },
  { symbol: "JPM", name: "JPMorgan Chase", exchange: "NYSE", region: "US", price: 214.6 },
  { symbol: "HSBA.L", name: "HSBC Holdings", exchange: "LSE", region: "Europe", price: 7.12 },
  { symbol: "SHEL.L", name: "Shell plc", exchange: "LSE", region: "Europe", price: 26.4 },
  { symbol: "ASML.AS", name: "ASML Holding", exchange: "Euronext", region: "Europe", price: 702.5 },
  { symbol: "MC.PA", name: "LVMH", exchange: "Euronext", region: "Europe", price: 642.3 },
  { symbol: "7203.T", name: "Toyota Motor", exchange: "TSE", region: "Asia-Pacific", price: 2715 },
  { symbol: "6758.T", name: "Sony Group", exchange: "TSE", region: "Asia-Pacific", price: 3120 },
  {
    symbol: "RELIANCE.NS",
    name: "Reliance Industries",
    exchange: "NSE",
    region: "Emerging",
    price: 2945,
  },
  { symbol: "TCS.NS", name: "Tata Consultancy", exchange: "BSE", region: "Emerging", price: 4210 },
  { symbol: "INFY.NS", name: "Infosys", exchange: "NSE", region: "Emerging", price: 1876 },
];

export const INDICES = [
  { symbol: "S&P 500", exchange: "NYSE", price: 5842.1 },
  { symbol: "NASDAQ", exchange: "NASDAQ", price: 18_420.5 },
  { symbol: "FTSE 100", exchange: "LSE", price: 8_264.3 },
  { symbol: "NIKKEI 225", exchange: "TSE", price: 38_912.7 },
  { symbol: "EURO STOXX 50", exchange: "Euronext", price: 4_978.2 },
  { symbol: "NIFTY 50", exchange: "NSE", price: 25_812.4 },
  { symbol: "SENSEX", exchange: "BSE", price: 84_266.9 },
];

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

/** Simulated live quotes: deterministic on first render, then random-walk every 2s. */
export function useLiveQuotes<T extends { symbol: string; price: number }>(base: T[]) {
  const [quotes, setQuotes] = useState(() => base.map((q) => ({ ...q, base: q.price, change: 0 })));
  useEffect(() => {
    const id = setInterval(() => {
      setQuotes((prev) =>
        prev.map((q) => {
          const price = q.price * (1 + (Math.random() - 0.495) * 0.004);
          return { ...q, price, change: ((price - q.base) / q.base) * 100 };
        }),
      );
    }, 2000);
    return () => clearInterval(id);
  }, []);
  const key = base.map((b) => b.symbol).join("|");
  useEffect(() => {
    setQuotes((prev) =>
      base.map(
        (b) => prev.find((q) => q.symbol === b.symbol) ?? { ...b, base: b.price, change: 0 },
      ),
    );
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return quotes;
}

export type Candle = {
  t: string;
  close: number;
  ma20: number | undefined;
  ma50: number | undefined;
  rsi: number | undefined;
  macd: number | undefined;
  signal: number | undefined;
};
const POINTS: Record<string, number> = { "1D": 78, "1W": 70, "1M": 90, "1Y": 252 };

export function makeSeries(symbol: string, start: number, tf: string): Candle[] {
  const rnd = seeded([...(symbol + tf)].reduce((a, c) => a + c.charCodeAt(0), 0));
  const n = POINTS[tf] ?? 90;
  const vol = tf === "1D" ? 0.003 : tf === "1Y" ? 0.018 : 0.01;
  const closes: number[] = [];
  let p = start * (0.85 + rnd() * 0.1);
  for (let i = 0; i < n; i++) {
    p *= 1 + (rnd() - 0.48) * vol * 2;
    closes.push(p);
  }
  const scale = start / closes[n - 1]!;
  const c = closes.map((x) => x * scale);
  const ema = (k: number) => {
    const a = 2 / (k + 1);
    const out: number[] = [];
    c.forEach((x, i) => out.push(i ? x * a + out[i - 1]! * (1 - a) : x));
    return out;
  };
  const e12 = ema(12),
    e26 = ema(26);
  const macd = c.map((_, i) => e12[i]! - e26[i]!);
  const sig: number[] = [];
  macd.forEach((x, i) => sig.push(i ? x * 0.2 + sig[i - 1]! * 0.8 : x));
  return c.map((close, i) => {
    const avg = (k: number) =>
      i >= k - 1 ? c.slice(i - k + 1, i + 1).reduce((a, b) => a + b, 0) / k : undefined;
    let rsi: number | undefined;
    if (i >= 14) {
      let g = 0,
        l = 0;
      for (let j = i - 13; j <= i; j++) {
        const d = c[j]! - c[j - 1]!;
        if (d > 0) {
          g += d;
        } else {
          l -= d;
        }
      }
      rsi = 100 - 100 / (1 + g / (l || 1e-9));
    }
    return {
      t: String(i),
      close,
      ma20: avg(20),
      ma50: avg(50),
      rsi,
      macd: macd[i],
      signal: sig[i],
    };
  });
}

export const NEWS = [
  {
    category: "Macro Economic News",
    title: "Fed signals patience on rate cuts as inflation cools to 2.4%",
    source: "Reuters",
    region: "US",
    sentiment: "Bullish",
    impact: 82,
    tickers: ["SPX", "JPM"],
  },
  {
    category: "Tech & AI",
    title: "NVIDIA unveils next-gen AI accelerator, supply constraints persist",
    source: "Bloomberg",
    region: "US",
    sentiment: "Bullish",
    impact: 76,
    tickers: ["NVDA"],
  },
  {
    category: "Macro Economic News",
    title: "ECB holds rates; Lagarde warns of slowing eurozone manufacturing",
    source: "FT",
    region: "Europe",
    sentiment: "Bearish",
    impact: 64,
    tickers: ["ASML", "MC"],
  },
  {
    category: "Top Gainers",
    title: "Reliance Jio IPO filing expected to draw record retail participation",
    source: "Economic Times",
    region: "India",
    sentiment: "Bullish",
    impact: 71,
    tickers: ["RELIANCE"],
  },
  {
    category: "Macro Economic News",
    title: "Yen volatility pressures Japanese exporters ahead of BoJ meeting",
    source: "Nikkei",
    region: "Japan",
    sentiment: "Neutral",
    impact: 48,
    tickers: ["7203", "6758"],
  },
  {
    category: "Macro Economic News",
    title: "Brent crude slides 3% on demand concerns from China",
    source: "CNBC",
    region: "Global",
    sentiment: "Bearish",
    impact: 58,
    tickers: ["SHEL"],
  },
  {
    category: "Clean Energy",
    title: "Tesla and Adani Green lift clean-energy stocks on record solar storage orders",
    source: "Bloomberg",
    region: "Global",
    sentiment: "Bullish",
    impact: 67,
    tickers: ["TSLA", "ADANIGREEN"],
  },
] as const;

/* ---------- Global market explorer (yfinance-style symbols, simulated prices) ---------- */
export type MarketRegion =
  "US & Americas" | "India & South Asia" | "Europe" | "Asia-Pacific" | "Emerging & Forex/Crypto";
export type Category =
  "Tech & AI" | "Clean Energy" | "Financials" | "Index" | "Crypto & FX" | "Industrials";
export type MarketAsset = {
  symbol: string;
  name: string;
  exchange: string;
  region: MarketRegion;
  price: number;
  category: Category;
};

export const MARKET_REGIONS: MarketRegion[] = [
  "US & Americas",
  "India & South Asia",
  "Europe",
  "Asia-Pacific",
  "Emerging & Forex/Crypto",
];

export const MARKETS: MarketAsset[] = [
  {
    symbol: "^GSPC",
    name: "S&P 500",
    exchange: "NYSE",
    region: "US & Americas",
    price: 5842.1,
    category: "Index",
  },
  {
    symbol: "^IXIC",
    name: "NASDAQ Composite",
    exchange: "NASDAQ",
    region: "US & Americas",
    price: 18420.5,
    category: "Index",
  },
  {
    symbol: "^DJI",
    name: "Dow Jones Industrial",
    exchange: "NYSE",
    region: "US & Americas",
    price: 42310.7,
    category: "Index",
  },
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    exchange: "NASDAQ",
    region: "US & Americas",
    price: 228.4,
    category: "Tech & AI",
  },
  {
    symbol: "TSLA",
    name: "Tesla Inc.",
    exchange: "NASDAQ",
    region: "US & Americas",
    price: 251.3,
    category: "Clean Energy",
  },
  {
    symbol: "^NSEI",
    name: "NIFTY 50",
    exchange: "NSE",
    region: "India & South Asia",
    price: 25812.4,
    category: "Index",
  },
  {
    symbol: "^BSESN",
    name: "BSE SENSEX",
    exchange: "BSE",
    region: "India & South Asia",
    price: 84266.9,
    category: "Index",
  },
  {
    symbol: "RELIANCE.NS",
    name: "Reliance Industries",
    exchange: "NSE",
    region: "India & South Asia",
    price: 2945,
    category: "Industrials",
  },
  {
    symbol: "TCS.NS",
    name: "Tata Consultancy",
    exchange: "NSE",
    region: "India & South Asia",
    price: 4210,
    category: "Tech & AI",
  },
  {
    symbol: "^FTSE",
    name: "FTSE 100",
    exchange: "LSE",
    region: "Europe",
    price: 8264.3,
    category: "Index",
  },
  {
    symbol: "^GDAXI",
    name: "DAX 40",
    exchange: "XETRA",
    region: "Europe",
    price: 19120.6,
    category: "Index",
  },
  {
    symbol: "^FCHI",
    name: "CAC 40",
    exchange: "Euronext",
    region: "Europe",
    price: 7612.9,
    category: "Index",
  },
  {
    symbol: "^N225",
    name: "Nikkei 225",
    exchange: "TSE",
    region: "Asia-Pacific",
    price: 38912.7,
    category: "Index",
  },
  {
    symbol: "^HSI",
    name: "Hang Seng",
    exchange: "HKEX",
    region: "Asia-Pacific",
    price: 21134.2,
    category: "Index",
  },
  {
    symbol: "^AXJO",
    name: "S&P/ASX 200",
    exchange: "ASX",
    region: "Asia-Pacific",
    price: 8204.5,
    category: "Index",
  },
  {
    symbol: "^BVSP",
    name: "Bovespa",
    exchange: "B3",
    region: "Emerging & Forex/Crypto",
    price: 131540,
    category: "Index",
  },
  {
    symbol: "BTC-USD",
    name: "Bitcoin / USD",
    exchange: "Crypto",
    region: "Emerging & Forex/Crypto",
    price: 64210,
    category: "Crypto & FX",
  },
];

/** Builds a simulated asset for any typed ticker so the explorer can chart it. */
export function assetFor(raw: string): MarketAsset {
  const symbol = raw.trim().toUpperCase();
  const known =
    MARKETS.find((m) => m.symbol === symbol) ?? UNIVERSE.find((u) => u.symbol === symbol);
  if (known && "category" in known) return known;
  const seed = [...symbol].reduce((a, c) => a + c.charCodeAt(0) * 7, 0);
  return {
    symbol,
    name: known?.name ?? `${symbol} (custom ticker)`,
    exchange: known?.exchange ?? "Search",
    region: "US & Americas",
    price: known?.price ?? 20 + (seed % 480),
    category: "Tech & AI",
  };
}

export const TAPE = [
  { symbol: "^GSPC", label: "S&P 500", exchange: "NYSE" },
  { symbol: "^IXIC", label: "NASDAQ", exchange: "NASDAQ" },
  { symbol: "^STOXX50E", label: "EURO STOXX 50", exchange: "Euronext" },
  { symbol: "^NSEI", label: "NIFTY 50", exchange: "NSE" },
  { symbol: "^BSESN", label: "SENSEX", exchange: "BSE" },
  { symbol: "NVDA", label: "NVDA", exchange: "NASDAQ" },
  { symbol: "AAPL", label: "AAPL", exchange: "NASDAQ" },
  { symbol: "^FTSE", label: "FTSE 100", exchange: "LSE" },
  { symbol: "^N225", label: "NIKKEI 225", exchange: "TSE" },
  { symbol: "BTC-USD", label: "BTC-USD", exchange: "Crypto" },
];

export type Point = {
  t: number;
  close: number;
  ma20: number | undefined;
  ma50: number | undefined;
  rsi: number | undefined;
  macd: number | undefined;
  signal: number | undefined;
};

/** RSI(14), MACD(12,26,9) and 20/50 moving averages from real closes. */
export function computeIndicators(points: { t: number; close: number }[]): Point[] {
  const c = points.map((p) => p.close);
  const ema = (k: number, src: number[]) => {
    const a = 2 / (k + 1);
    const o: number[] = [];
    src.forEach((x, i) => o.push(i ? x * a + o[i - 1]! * (1 - a) : x));
    return o;
  };
  const e12 = ema(12, c),
    e26 = ema(26, c);
  const macd = c.map((_, i) => e12[i]! - e26[i]!);
  const sig = ema(9, macd);
  return points.map((p, i) => {
    const avg = (k: number) =>
      i >= k - 1 ? c.slice(i - k + 1, i + 1).reduce((a, b) => a + b, 0) / k : undefined;
    let rsi: number | undefined;
    if (i >= 14) {
      let g = 0,
        l = 0;
      for (let j = i - 13; j <= i; j++) {
        const d = c[j]! - c[j - 1]!;
        if (d > 0) {
          g += d;
        } else {
          l -= d;
        }
      }
      rsi = 100 - 100 / (1 + g / (l || 1e-9));
    }
    return {
      t: p.t,
      close: p.close,
      ma20: avg(20),
      ma50: avg(50),
      rsi,
      macd: macd[i],
      signal: sig[i],
    };
  });
}
