import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getLiveQuotes } from "./market.functions";

export type LiveQuote = {
  symbol: string;
  name: string;
  exchange: string;
  price: number;
  change: number;
  currency: string;
  priceUsd: number;
};

/** Real prices from Yahoo Finance, refreshed every 15 seconds. */
export function useRealQuotes(symbols: string[], intervalMs = 15_000) {
  const fetchQuotes = useServerFn(getLiveQuotes);
  const key = [...symbols].sort().join(",");
  const q = useQuery({
    queryKey: ["quotes", key],
    queryFn: () => fetchQuotes({ data: { symbols } }),
    refetchInterval: intervalMs,
    staleTime: intervalMs / 2,
    enabled: symbols.length > 0,
  });
  const map: Record<string, LiveQuote> = {};
  for (const x of q.data ?? []) map[x.symbol] = x;
  return { quotes: map, isLoading: q.isLoading, isError: q.isError, updatedAt: q.dataUpdatedAt };
}
