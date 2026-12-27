
// Server-only access to Yahoo Finance endpoints.
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";

const YAHOO_TIMEOUT_MS = 10_000;

// Prevent Yahoo requests from hanging indefinitely.
function fetchYahoo(url: string, init: RequestInit = {}) {
  return fetch(url, {
    ...init,
    signal: AbortSignal.timeout(YAHOO_TIMEOUT_MS),
  });
}

type Session = { cookie: string; crumb: string; at: number };
let session: Session | null = null;

async function getSession(): Promise<Session> {
  if (session && Date.now() - session.at < 30 * 60_000) {
    return session;
  }

  const r = await fetchYahoo("https://fc.yahoo.com", {
    headers: { "User-Agent": UA },
    redirect: "manual",
  });

  const raw = r.headers.get("set-cookie") ?? "";
  const cookie = raw
    .split(/,(?=\s*\w+=)/)
    .map((c) => c.split(";")[0]!.trim())
    .filter(Boolean)
    .join("; ");

  const c = await fetchYahoo(
    "https://query1.finance.yahoo.com/v1/test/getcrumb",
    {
      headers: { "User-Agent": UA, Cookie: cookie },
    },
  );

  const crumb = (await c.text()).trim();

  if (!c.ok || !crumb || crumb.includes("<")) {
    throw new Error("Yahoo session unavailable");
  }

  session = { cookie, crumb, at: Date.now() };
  return session;
}

async function getJson(url: string, auth = false): Promise<unknown> {
  const headers: {
    "User-Agent": string;
    Accept: string;
    Cookie?: string;
  } = {
    "User-Agent": UA,
    Accept: "application/json",
  };

  let u = url;

  if (auth) {
    const s = await getSession();
    headers.Cookie = s.cookie;

    u += `${url.includes("?") ? "&" : "?"}crumb=${encodeURIComponent(s.crumb)}`;
  }

  const r = await fetchYahoo(u, { headers });

  if (r.status === 401 && auth) {
    session = null;
  }

  if (!r.ok) {
    throw new Error(`Yahoo ${r.status}`);
  }

  return r.json();
}

/* ---------- FX: price of 1 USD in each currency ---------- */

let fxCache: {
  at: number;
  rates: Record<string, number>;
} | null = null;

async function fxRates() {
  if (fxCache && Date.now() - fxCache.at < 10 * 60_000) {
    return fxCache.rates;
  }

  const pairs = ["INR", "JPY", "EUR", "GBP", "HKD", "AUD", "BRL"];
  const rates: Record<string, number> = { USD: 1 };

  await Promise.all(
    pairs.map(async (c) => {
      try {
        rates[c] = (await chartMeta(`${c}=X`)).price;
      } catch (error) {
        console.warn(`Could not fetch FX rate for ${c}:`, error);
      }
    }),
  );

  rates["GBp"] = (rates["GBP"] ?? 0.79) * 100;

  fxCache = { at: Date.now(), rates };
  return rates;
}

type Meta = {
  regularMarketPrice?: number;
  chartPreviousClose?: number;
  previousClose?: number;
  currency?: string;
  longName?: string;
  shortName?: string;
  fullExchangeName?: string;
  exchangeName?: string;
};

type ChartJson = {
  chart: {
    result?: {
      meta: Meta;
      timestamp?: number[];
      indicators: {
        quote: { close: (number | null)[] }[];
      };
    }[];
  };
};

async function chartMeta(symbol: string) {
  const j = (await getJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=1d`,
  )) as ChartJson;

  const m = j.chart.result?.[0]?.meta;

  if (!m) {
    throw new Error("Unknown symbol");
  }

  const price = Number(m.regularMarketPrice);
  const prev = Number(m.chartPreviousClose ?? m.previousClose ?? price);

  return {
    price,
    prev,
    currency: String(m.currency ?? "USD"),
    name: String(m.longName ?? m.shortName ?? symbol),
    exchange: String(m.fullExchangeName ?? m.exchangeName ?? ""),
  };
}

export type LiveQuote = {
  symbol: string;
  name: string;
  exchange: string;
  price: number;
  change: number;
  currency: string;
  priceUsd: number;
};

export async function fetchQuotes(
  symbols: string[],
): Promise<LiveQuote[]> {
  const rates = await fxRates();

  const out = await Promise.all(
    symbols.map(async (symbol) => {
      try {
        const m = await chartMeta(symbol);
        const rate = rates[m.currency] ?? 1;

        return {
          symbol,
          name: m.name,
          exchange: m.exchange,
          price: m.price,
          change: m.prev
            ? ((m.price - m.prev) / m.prev) * 100
            : 0,
          currency: m.currency,
          priceUsd: m.price / rate,
        };
      } catch {
        return null;
      }
    }),
  );

  return out.filter((q): q is LiveQuote => q !== null);
}

const RANGES: Record<string, [string, string]> = {
  "1D": ["1d", "5m"],
  "1W": ["5d", "30m"],
  "1M": ["1mo", "1d"],
  "1Y": ["1y", "1d"],
  "5Y": ["5y", "1wk"],
  "ALL": ["max", "1mo"],
};

export async function fetchHistory(symbol: string, tf: string) {
  const [range, interval] = RANGES[tf] ?? RANGES["1M"]!;

  const lookback = tf === "1M" ? "6mo" : range;

  const j = (await getJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${lookback}&interval=${interval}`,
  )) as ChartJson;

  const r = j.chart.result?.[0];

  if (!r) {
    throw new Error("Unknown symbol");
  }

  const ts = r.timestamp ?? [];
  const closes = r.indicators.quote[0]?.close ?? [];

  const points = ts
    .map((t, i) => ({ t, close: closes[i] }))
    .filter(
      (p): p is { t: number; close: number } =>
        typeof p.close === "number",
    );

  const keep = tf === "1M" ? 22 : points.length;

  return {
    points,
    keep,
    currency: String(r.meta.currency ?? "USD"),
    name: String(r.meta.longName ?? r.meta.shortName ?? symbol),
  };
}

type Raw = { raw?: number; fmt?: string } | undefined;

type Summary = {
  quoteSummary: {
    result?: Record<string, Record<string, Raw>>[];
  };
};

export async function fetchFundamentals(symbol: string) {
  const j = (await getJson(
    `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=price,summaryDetail,defaultKeyStatistics,financialData`,
    true,
  )) as Summary;

  const r = j.quoteSummary.result?.[0];

  if (!r) {
    return null;
  }

  const v = (mod: string, key: string) => r[mod]?.[key]?.raw;

  const name = r["price"] as unknown as
    | {
        longName?: string;
        shortName?: string;
        currency?: string;
      }
    | undefined;

  return {
    symbol,
    name: name?.longName ?? name?.shortName ?? symbol,
    currency: name?.currency ?? "USD",
    price: v("price", "regularMarketPrice"),
    marketCap: v("price", "marketCap"),
    trailingPE: v("summaryDetail", "trailingPE"),
    forwardPE:
      v("summaryDetail", "forwardPE") ??
      v("defaultKeyStatistics", "forwardPE"),
    trailingEps: v("defaultKeyStatistics", "trailingEps"),
    revenueGrowthYoY: v("financialData", "revenueGrowth"),
    grossMargins: v("financialData", "grossMargins"),
    asOf: new Date().toISOString(),
  };
}

export type RawNews = {
  id: string;
  title: string;
  publisher: string;
  link: string;
  time: number;
  summary: string;
};

async function searchYahooNews(query: string): Promise<RawNews[]> {
  const j = (await getJson(
    `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&newsCount=8&quotesCount=0`,
  )) as {
    news?: {
      uuid: string;
      title: string;
      publisher: string;
      link: string;
      providerPublishTime: number;
      summary?: string;
    }[];
  };

  return (j.news ?? []).map((n) => ({
    id: n.uuid,
    title: n.title,
    publisher: n.publisher,
    link: n.link,
    time: n.providerPublishTime * 1000,
    summary: n.summary ?? "",
  }));
}

export async function fetchNews(
  symbol: string,
): Promise<RawNews[]> {
  let primaryError: unknown;

  // First, search using the exact ticker or asset symbol.
  try {
    const primary = await searchYahooNews(symbol);

    if (primary.length > 0) {
      return primary;
    }
  } catch (error) {
    primaryError = error;
  }

  // If no headlines are found, resolve the readable asset name.
  let assetName = "";

  try {
    const meta = await chartMeta(symbol);
    assetName = meta.name.trim();
  } catch {
    // Continue with the original search result.
  }

  if (
    assetName &&
    assetName.toUpperCase() !== symbol.trim().toUpperCase()
  ) {
    try {
      return await searchYahooNews(assetName);
    } catch (fallbackError) {
      if (primaryError) {
        throw primaryError;
      }

      throw fallbackError;
    }
  }

  if (primaryError) {
    throw primaryError;
  }

  return [];
}

export type AssetSearchResult = {
  symbol: string;
  name: string;
  exchange: string;
  assetType: string;
};

/** Search Yahoo Finance by company name, ticker, or asset name. */
export async function searchAssets(
  query: string,
): Promise<AssetSearchResult[]> {
  const clean = query.trim();

  if (!clean || clean.length > 80) {
    return [];
  }

  const j = (await getJson(
    `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(clean)}&quotesCount=12&newsCount=0&listsCount=0&enableFuzzyQuery=true`,
  )) as {
    quotes?: {
      symbol?: string;
      shortname?: string;
      longname?: string;
      quoteType?: string;
      typeDisp?: string;
      exchDisp?: string;
      exchange?: string;
    }[];
  };

  const seen = new Set<string>();

  return (j.quotes ?? [])
    .filter((q) => {
      if (!q.symbol) return false;

      const key = q.symbol.toUpperCase();

      if (seen.has(key)) return false;

      seen.add(key);
      return true;
    })
    .map((q) => ({
      symbol: q.symbol!,
      name: q.shortname || q.longname || q.symbol!,
      exchange: q.exchDisp || q.exchange || "Global",
      assetType: q.typeDisp || q.quoteType || "Asset",
    }));
}