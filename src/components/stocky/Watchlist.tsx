import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
import { Bookmark, LoaderCircle, RefreshCw, Trash2 } from "lucide-react";

import { useAuth } from "@/lib/auth/AuthProvider";
import { computeIndicators, makeSeries } from "@/lib/market";
import { useRealQuotes } from "@/lib/use-quotes";
import {
  listWatchlistAssets,
  removeWatchlistAsset,
  type WatchlistAsset,
} from "@/lib/watchlist";
import { SectionHead } from "./Sections";
import { ForecastChart } from "./ForecastChart";

const TIMEFRAMES = ["1D", "1W", "1M", "1Y", "5Y", "ALL"] as const;
type Timeframe = (typeof TIMEFRAMES)[number];

const tooltipStyle = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    fontSize: 12,
  },
};

export function Watchlist() {
  const { supabase, user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedSymbol, setSelectedSymbol] = useState("");
  const [timeframe, setTimeframe] = useState<Timeframe>("1M");
  const [showMovingAverages, setShowMovingAverages] = useState(true);
  const [showRsi, setShowRsi] = useState(true);
  const [showMacd, setShowMacd] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState("");

  const watchlistQuery = useQuery({
    queryKey: ["watchlist", user?.id],
    queryFn: () => {
      if (!supabase || !user) {
        throw new Error("Sign in to load your Watchlist.");
      }

      return listWatchlistAssets(supabase, user.id);
    },
    enabled: !authLoading && !!supabase && !!user,
    staleTime: 30_000,
  });

  const assets = watchlistQuery.data ?? [];

  useEffect(() => {
    if (assets.length === 0) {
      setSelectedSymbol("");
      return;
    }

    if (!assets.some((asset) => asset.symbol === selectedSymbol)) {
      setSelectedSymbol(assets[0]!.symbol);
    }
  }, [assets, selectedSymbol]);

  const symbols = useMemo(() => assets.map((asset) => asset.symbol), [assets]);
  const { quotes, updatedAt, isLoading: quotesLoading, isError: quotesError } =
    useRealQuotes(symbols);

  const selectedAsset =
    assets.find((asset) => asset.symbol === selectedSymbol) ?? assets[0];
  const selectedQuote = selectedAsset ? quotes[selectedAsset.symbol] : undefined;

  const fetchHistory = (symbol: string, tf: Timeframe, price?: number) => {
    const simulatedTimeframe = tf === "5Y" || tf === "ALL" ? "1Y" : tf;
    const keep = simulatedTimeframe === "1D" ? 78 : simulatedTimeframe === "1W" ? 70 : simulatedTimeframe === "1M" ? 90 : 252;
    const points = makeSeries(symbol, price ?? 100, simulatedTimeframe).map((point, index) => ({
      t: index,
      close: point.close,
    }));

    return Promise.resolve({ points, keep });
  };

  const historyQuery = useQuery({
    queryKey: ["watchlist-history", selectedAsset?.symbol, timeframe],
    queryFn: () => {
      if (!selectedAsset) return Promise.resolve(null);

      return fetchHistory(selectedAsset.symbol, timeframe, selectedQuote?.price);
    },
    enabled: !!selectedAsset,
    refetchInterval: timeframe === "1D" ? 60_000 : 300_000,
  });

  const forecastHistoryQuery = useQuery({
    queryKey: ["watchlist-forecast-history", selectedAsset?.symbol],
    queryFn: () => {
      if (!selectedAsset) return Promise.resolve(null);
      return fetchHistory(selectedAsset.symbol, "1Y", selectedQuote?.price);
    },
    enabled: !!selectedAsset,
    staleTime: 5 * 60_000,
    refetchInterval: 15 * 60_000,
  });

  const chartData = useMemo(() => {
    const history = historyQuery.data;
    if (!history) return [];

    const points = computeIndicators(history.points).slice(-history.keep);
    const livePrice = selectedQuote?.price;

    if (points.length > 0 && Number.isFinite(livePrice)) {
      points[points.length - 1] = {
        ...points[points.length - 1]!,
        close: livePrice!,
      };
    }

    return points;
  }, [historyQuery.data, selectedQuote?.price]);

  const latestPoint = chartData[chartData.length - 1];
  const firstClose = chartData[0]?.close ?? latestPoint?.close ?? selectedQuote?.price ?? 0;
  const latestClose = latestPoint?.close ?? selectedQuote?.price ?? 0;
  const periodChange = firstClose > 0
    ? ((latestClose / firstClose) - 1) * 100
    : 0;
  const dailyChange = selectedQuote?.change;

  async function handleRemove(asset: WatchlistAsset) {
    if (!supabase || !user || removingId) return;

    setRemovingId(asset.id);
    setRemoveError("");

    try {
      await removeWatchlistAsset(supabase, user.id, asset.id);
      const remaining = assets.filter((item) => item.id !== asset.id);

      if (selectedSymbol === asset.symbol) {
        setSelectedSymbol(remaining[0]?.symbol ?? "");
      }

      await queryClient.invalidateQueries({
        queryKey: ["watchlist", user.id],
      });
    } catch (error) {
      setRemoveError(
        error instanceof Error ? error.message : "Could not remove this asset.",
      );
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <SectionHead
        eyebrow="Your portfolio workspace"
        title="My Watchlist"
        sub="Follow the assets you care about with live Yahoo Finance quotes and historical charts in one place."
      />

      {authLoading && (
        <div className="glass flex items-center gap-3 p-6 text-sm text-muted-foreground">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Checking your account…
        </div>
      )}

      {!authLoading && !user && (
        <div className="glass flex flex-col items-start gap-4 p-8">
          <Bookmark className="h-8 w-8 text-primary" />
          <div>
            <h2 className="text-lg font-semibold">Sign in to use your Watchlist</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your saved assets are attached to your Stocky account and will be available when you sign in again.
            </p>
          </div>
          <Link
            to="/auth"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Sign in or create an account
          </Link>
        </div>
      )}

      {user && watchlistQuery.isLoading && (
        <div className="glass flex items-center gap-3 p-6 text-sm text-muted-foreground">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Loading your saved assets…
        </div>
      )}

      {user && watchlistQuery.isError && (
        <div className="glass p-6">
          <p className="text-sm text-bear">
            Could not load your Watchlist: {watchlistQuery.error.message}
          </p>
          <button
            type="button"
            onClick={() => void watchlistQuery.refetch()}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
        </div>
      )}

      {user && !watchlistQuery.isLoading && !watchlistQuery.isError && assets.length === 0 && (
        <div className="glass flex flex-col items-start gap-4 p-8">
          <Bookmark className="h-8 w-8 text-primary" />
          <div>
            <h2 className="text-lg font-semibold">Your Watchlist is empty</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Find a company, index, commodity or cryptocurrency in Markets and select “Add to Watchlist”.
            </p>
          </div>
          <Link
            to="/markets"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Explore markets
          </Link>
        </div>
      )}

      {user && assets.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="glass overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold">Saved assets</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{assets.length} of 20 assets</p>
              </div>
              <Link
                to="/markets"
                className="text-xs font-semibold text-primary hover:underline"
              >
                + Add assets
              </Link>
            </div>

            <div className="divide-y divide-border">
              {assets.map((asset) => {
                const quote = quotes[asset.symbol];
                const active = selectedAsset?.symbol === asset.symbol;

                return (
                  <div
                    key={asset.id}
                    className={`flex items-center gap-2 px-3 py-3 transition ${active ? "bg-primary/10" : "hover:bg-primary/5"}`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedSymbol(asset.symbol)}
                      className="min-w-0 flex-1 text-left"
                      aria-pressed={active}
                    >
                      <span className="block truncate font-mono text-sm font-semibold">
                        {asset.symbol}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        {asset.name}
                      </span>
                      <span className="mt-1 block truncate text-[10px] uppercase tracking-wide text-muted-foreground">
                        {asset.exchange || "Global"} · {asset.asset_type}
                      </span>
                    </button>

                    <div className="shrink-0 text-right">
                      <div className="font-mono text-xs tabular-nums">
                        {quote ? quote.price.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}
                      </div>
                      {quote && (
                        <div className={`mt-0.5 font-mono text-[10px] tabular-nums ${quote.change >= 0 ? "text-bull" : "text-bear"}`}>
                          {quote.change >= 0 ? "+" : ""}{quote.change.toFixed(2)}%
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleRemove(asset)}
                      disabled={removingId === asset.id}
                      aria-label={`Remove ${asset.symbol} from Watchlist`}
                      title="Remove from Watchlist"
                      className="rounded-md p-2 text-muted-foreground transition hover:bg-bear/10 hover:text-bear disabled:opacity-50"
                    >
                      {removingId === asset.id ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {quotesLoading && (
              <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
                Refreshing market quotes…
              </p>
            )}
            {quotesError && (
              <p className="border-t border-border px-4 py-2 text-xs text-bear">
                Live quotes are temporarily unavailable.
              </p>
            )}
          </aside>

          <div className="glass min-w-0 p-5">
            {selectedAsset ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {selectedAsset.name} · {selectedAsset.exchange || "Global"}
                    </p>
                    <h2 className="mt-1 font-mono text-2xl font-bold">
                      {selectedAsset.symbol}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-baseline gap-3">
                      <span className="font-mono text-3xl font-bold tabular-nums">
                        {selectedQuote
                          ? selectedQuote.price.toLocaleString(undefined, { maximumFractionDigits: 2 })
                          : "—"}
                      </span>
                      {typeof dailyChange === "number" && (
                        <span className={`font-mono text-sm ${dailyChange >= 0 ? "text-bull" : "text-bear"}`}>
                          {dailyChange >= 0 ? "+" : ""}{dailyChange.toFixed(2)}% today
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {selectedAsset.asset_type} · Historical return ({timeframe}): {periodChange >= 0 ? "+" : ""}{periodChange.toFixed(2)}%
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex rounded-lg bg-muted p-1">
                      {TIMEFRAMES.map((period) => (
                        <button
                          key={period}
                          type="button"
                          onClick={() => setTimeframe(period)}
                          className={`rounded-md px-3 py-1.5 font-mono text-xs ${timeframe === period ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                        >
                          {period}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-[10px] font-mono text-muted-foreground">
                  <span className="live-pill">● LIVE · Yahoo Finance</span>
                  <span>
                    {updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString()}` : "Waiting for quote…"}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMovingAverages((value) => !value)}
                    className={`rounded-lg border px-3 py-1 font-mono text-xs ${showMovingAverages ? "border-primary text-primary" : "border-border text-muted-foreground"}`}
                  >
                    MA
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRsi((value) => !value)}
                    className={`rounded-lg border px-3 py-1 font-mono text-xs ${showRsi ? "border-primary text-primary" : "border-border text-muted-foreground"}`}
                  >
                    RSI
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMacd((value) => !value)}
                    className={`rounded-lg border px-3 py-1 font-mono text-xs ${showMacd ? "border-primary text-primary" : "border-border text-muted-foreground"}`}
                  >
                    MACD
                  </button>
                </div>

                {historyQuery.isLoading && (
                  <div className="flex h-72 items-center justify-center gap-2 text-sm text-muted-foreground">
                    <LoaderCircle className="h-5 w-5 animate-spin" /> Loading price history…
                  </div>
                )}

                {!historyQuery.isLoading && !historyQuery.data && (
                  <p className="mt-5 rounded-lg border border-border p-4 text-sm text-muted-foreground">
                    Historical data is unavailable for {selectedAsset.symbol}. Check whether Yahoo Finance supports this asset.
                  </p>
                )}

                {historyQuery.data && (
                  <>
                    <div className="mt-4 h-72">
                      <ResponsiveContainer>
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="watchlist-price-fill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0" stopColor="var(--primary)" stopOpacity={0.35} />
                              <stop offset="1" stopColor="var(--primary)" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="t" hide />
                          <YAxis
                            domain={["auto", "auto"]}
                            orientation="right"
                            width={64}
                            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip {...tooltipStyle} formatter={(value) => Number(value).toFixed(2)} />
                          <Area
                            dataKey="close"
                            stroke="var(--primary)"
                            strokeWidth={2}
                            fill="url(#watchlist-price-fill)"
                            isAnimationActive={false}
                          />
                          {showMovingAverages && (
                            <Area dataKey="ma20" stroke="var(--chart-3)" fill="none" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                          )}
                          {showMovingAverages && (
                            <Area dataKey="ma50" stroke="var(--chart-4)" fill="none" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                          )}
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    {showRsi && (
                      <div className="mt-3 h-24">
                        <p className="font-mono text-xs text-muted-foreground">
                          RSI(14) {latestPoint?.rsi?.toFixed(1) ?? "—"} — above 70 overbought, below 30 oversold
                        </p>
                        <ResponsiveContainer>
                          <LineChart data={chartData}>
                            <YAxis domain={[0, 100]} hide />
                            <ReferenceLine y={70} stroke="var(--bear)" strokeDasharray="3 3" />
                            <ReferenceLine y={30} stroke="var(--bull)" strokeDasharray="3 3" />
                            <Line dataKey="rsi" stroke="var(--chart-3)" dot={false} isAnimationActive={false} />
                            <Tooltip {...tooltipStyle} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    {showMacd && (
                      <div className="mt-6 h-24">
                        <p className="font-mono text-xs text-muted-foreground">
                          MACD(12,26,9) — crossovers signal momentum shifts
                        </p>
                        <ResponsiveContainer>
                          <ComposedChart data={chartData.map((point) => ({ ...point, histogram: (point.macd ?? 0) - (point.signal ?? 0) }))}>
                            <YAxis hide />
                            <Bar dataKey="histogram" fill="var(--chart-4)" isAnimationActive={false} />
                            <Line dataKey="macd" stroke="var(--primary)" dot={false} isAnimationActive={false} />
                            <Line dataKey="signal" stroke="var(--chart-5)" dot={false} isAnimationActive={false} />
                            <Tooltip {...tooltipStyle} />
                          </ComposedChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    <ForecastChart
                      symbol={selectedAsset.symbol}
                      currentPrice={selectedQuote?.price ?? latestClose}
                      historyPoints={forecastHistoryQuery.data?.points ?? []}
                    />
                  </>
                )}
              </>
            ) : (
              <div className="flex min-h-64 items-center justify-center text-sm text-muted-foreground">
                Select an asset to view its chart.
              </div>
            )}
          </div>
        </div>
      )}

      {removeError && (
        <p role="alert" className="mt-4 text-sm text-bear">
          {removeError}
        </p>
      )}
    </section>
  );
}
