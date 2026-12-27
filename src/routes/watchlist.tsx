import { createFileRoute } from "@tanstack/react-router";
import { Watchlist } from "@/components/stocky/Watchlist";

export const Route = createFileRoute("/watchlist")({
  head: () => ({
    meta: [
      { title: "My Watchlist — STOCKY AI" },
      {
        name: "description",
        content:
          "Track your saved stocks, indices, commodities and other investment assets with live quotes and historical charts.",
      },
      { property: "og:title", content: "My Watchlist — STOCKY AI" },
      {
        property: "og:description",
        content:
          "Track your saved investment assets with live quotes and historical charts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WatchlistPage,
});

function WatchlistPage() {
  return <Watchlist />;
}
