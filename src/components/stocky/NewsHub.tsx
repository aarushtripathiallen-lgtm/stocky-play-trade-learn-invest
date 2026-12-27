import { useEffect, useState, type FormEvent } from "react";
import { Search, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import {
  getScoredNews,
  searchMarketAssets,
} from "@/lib/market.functions";
import { CountUp } from "./CountUp";
import { SectionHead } from "./Sections";

const NEWS_TICKERS = [
  "NVDA",
  "AAPL",
  "TSLA",
  "MSFT",
  "RELIANCE.NS",
  "TCS.NS",
  "^GSPC",
  "^NSEI",
  "BTC-USD",
];

const NEWS_PILLS = ["All News", "Bullish", "Bearish", "Neutral", "High Impact"] as const;
type NewsPill = (typeof NEWS_PILLS)[number];

type SearchAsset = {
  symbol: string;
  name: string;
  exchange: string;
  assetType: string;
};

const tone = {
  Bullish: "text-bull bg-bull/10 border-bull/30",
  Bearish: "text-bear bg-bear/10 border-bear/30",
  Neutral: "text-neutral bg-neutral/10 border-neutral/30",
};
const bar = {
  Bullish: "bg-bull",
  Bearish: "bg-bear",
  Neutral: "bg-neutral",
};
const impactW = { High: 90, Medium: 60, Low: 30 } as const;

export function NewsHub() {
  const [symbol, setSymbol] = useState("NVDA");
  const [pill, setPill] = useState<NewsPill>("All News");
  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(searchText.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  const searchAssets = useServerFn(searchMarketAssets);
  const assetSearch = useQuery({
    queryKey: ["news-asset-search", searchTerm],
    queryFn: () => searchAssets({ data: { query: searchTerm } }),
    enabled: searchTerm.length >= 2,
    staleTime: 60_000,
  });

  const fetchNews = useServerFn(getScoredNews);
  const q = useQuery({
    queryKey: ["news", symbol],
    queryFn: () => fetchNews({ data: { symbol } }),
    staleTime: 30_000,
    retry: false,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });

  const all = q.data?.items ?? [];
  const items = all.filter(
    (item) =>
      pill === "All News" ||
      item.sentiment === pill ||
      (pill === "High Impact" && item.impact === "High"),
  );
  const avg = all.length ? all.reduce((sum, item) => sum + item.score, 0) / all.length : 0;
  const mood = avg > 0.15 ? "Bullish" : avg < -0.15 ? "Bearish" : "Neutral";
  const suggestionsReady = searchTerm === searchText.trim();

  function chooseAsset(asset: SearchAsset) {
    setSymbol(asset.symbol);
    setSearchText("");
    setSearchTerm("");
    setPill("All News");
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = searchText.trim();
    if (!term) return;

    const exact = assetSearch.data?.find(
      (asset) => asset.symbol.toUpperCase() === term.toUpperCase(),
    );
    if (exact) {
      chooseAsset(exact);
      return;
    }

    const directTicker = /^[A-Z0-9.^=-]{1,15}$/i.test(term);
    if (directTicker) {
      setSymbol(term.toUpperCase());
      setSearchText("");
      setSearchTerm("");
      setPill("All News");
    }
  }

  return (
    <section id="news" className="mx-auto max-w-7xl px-6 py-24">
      <SectionHead
        eyebrow="News & Sentiment · NLP Engine"
        title="AI News Sentiment & Impact Scoring"
        sub="Search companies, indices, commodities and cryptocurrencies. Headlines are retrieved from Yahoo Finance and scored by AI when the scoring service is available."
      />

      <div className="mb-6 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {NEWS_TICKERS.map((ticker) => (
              <button
                key={ticker}
                type="button"
                onClick={() => {
                  setSymbol(ticker);
                  setPill("All News");
                }}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                  symbol === ticker ? "bg-primary text-primary-foreground" : "glass hover:border-primary/40"
                }`}
              >
                {ticker}
              </button>
            ))}
          </div>

          <div className="relative">
            <form
              onSubmit={submitSearch}
              className="flex max-w-2xl items-center gap-2 rounded-lg border border-input bg-muted px-3 py-2"
              role="search"
            >
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search company, ticker or asset (e.g. Gold, GC=F, Bitcoin)…"
                aria-label="Search news by company, ticker or asset"
                aria-autocomplete="list"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
              >
                Search
              </button>
            </form>

            {searchText.trim().length >= 2 && suggestionsReady && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-80 max-w-2xl overflow-y-auto rounded-xl border border-border bg-popover shadow-2xl">
                {assetSearch.isFetching && (
                  <p className="p-4 text-sm text-muted-foreground">Searching Yahoo Finance…</p>
                )}
                {assetSearch.isError && (
                  <p className="p-4 text-sm text-bear">Asset search is temporarily unavailable. You can still submit a ticker symbol.</p>
                )}
                {!assetSearch.isFetching && !assetSearch.isError && assetSearch.data?.length === 0 && (
                  <p className="p-4 text-sm text-muted-foreground">No matching assets found. Try a ticker or another name.</p>
                )}
                {!assetSearch.isFetching && assetSearch.data?.map((asset) => (
                  <button
                    key={asset.symbol}
                    type="button"
                    onClick={() => chooseAsset(asset)}
                    className="flex w-full items-center justify-between gap-3 border-b border-border px-4 py-3 text-left last:border-b-0 hover:bg-primary/10"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{asset.name}</span>
                      <span className="mt-0.5 block font-mono text-xs text-muted-foreground">{asset.symbol}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-xs text-muted-foreground">{asset.exchange}</span>
                      <span className="mt-1 block text-[10px] uppercase tracking-wide text-primary">{asset.assetType}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {NEWS_PILLS.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setPill(filter)}
                className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${
                  pill === filter ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="glass p-5" aria-live="polite">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Overall {symbol} sentiment</span>
            <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${tone[mood]}`}>{mood}</span>
          </div>
          <div className="mt-3 font-mono text-3xl font-bold">
            <CountUp value={avg} format={(value) => `${value >= 0 ? "+" : ""}${value.toFixed(2)}`} />
          </div>
          <div className="relative mt-3 h-2 rounded-full bg-gradient-to-r from-bear via-neutral to-bull">
            <span
              className="absolute top-1/2 h-4 w-1.5 -translate-y-1/2 rounded bg-foreground shadow transition-all duration-700"
              style={{ left: `calc(${((avg + 1) / 2) * 100}% - 3px)` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground">
            <span>-1 Bearish</span><span>+1 Bullish</span>
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        {q.isLoading && <p className="text-sm text-muted-foreground">Loading live headlines and AI scores…</p>}
        {q.isFetching && !q.isLoading && <p className="text-xs text-muted-foreground">Updating news…</p>}
        <button
          type="button"
          onClick={() => void q.refetch()}
          disabled={q.isFetching}
          className="ml-auto inline-flex items-center gap-2 rounded-lg border border-primary/40 px-3 py-1.5 text-xs text-primary transition hover:bg-primary/10 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${q.isFetching ? "animate-spin" : ""}`} />
          Refresh News Feed
        </button>
      </div>

      {q.isError && (
        <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
          Unable to load live headlines right now. Please check your connection and try again.
        </p>
      )}

      {q.data?.error && (
        <p role="status" className="mb-4 rounded-lg border border-border p-4 text-sm text-neutral">
          {q.data.error}
        </p>
      )}

      {!q.isLoading && !q.isError && all.length === 0 && !q.data?.error && (
        <p className="text-sm text-muted-foreground">No headlines were returned for {symbol}. This means the news provider did not return matching articles for this query; it does not prove that no news exists elsewhere.</p>
      )}

      {all.length > 0 && items.length === 0 && (
        <p className="mb-4 text-sm text-muted-foreground">No headlines match this filter.</p>
      )}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((news, index) => (
          <article
            key={news.id}
            className="glass reveal p-6 transition hover:-translate-y-1 hover:border-primary/40"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-mono text-muted-foreground">
                {news.publisher} · {new Date(news.time).toLocaleString(undefined, {
                  month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                })}
              </span>
              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-semibold ${tone[news.sentiment]}`}>
                {news.sentiment}
              </span>
            </div>
            <h3 className="mt-4 font-semibold leading-snug">
              <a href={news.link} target="_blank" rel="noreferrer" className="hover:text-primary">
                {news.title}
              </a>
            </h3>
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between font-mono text-xs text-muted-foreground">
                <span>Impact · {news.impact}</span>
                <span className="text-foreground">score {news.score >= 0 ? "+" : ""}{news.score.toFixed(2)}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div className={`h-full rounded-full transition-all duration-700 ${bar[news.sentiment]}`} style={{ width: `${impactW[news.impact]}%` }} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
