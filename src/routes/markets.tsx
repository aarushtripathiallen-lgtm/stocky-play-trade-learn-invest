import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Charts } from "@/components/stocky/Charts";
import { MARKET_REGIONS } from "@/lib/market";

export const Route = createFileRoute("/markets")({
  validateSearch: (s) =>
    z
      .object({
        region: z
          .enum(MARKET_REGIONS as [string, ...string[]])
          .optional()
          .catch(undefined),
      })
      .parse(s),
  head: () => ({
    meta: [
      { title: "Markets Terminal — STOCKY AI" },
      {
        name: "description",
        content:
          "Explore US, India, Europe, Asia-Pacific and crypto markets with live-style charts, RSI, MACD and ticker search.",
      },
      { property: "og:title", content: "Markets Terminal — STOCKY AI" },
      {
        property: "og:description",
        content:
          "Explore US, India, Europe, Asia-Pacific and crypto markets with live-style charts, RSI, MACD and ticker search.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketsPage,
});

function MarketsPage() {
  const { region } = Route.useSearch();
  return <Charts initialRegion={region as (typeof MARKET_REGIONS)[number] | undefined} />;
}
