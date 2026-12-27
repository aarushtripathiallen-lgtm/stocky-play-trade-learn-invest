import { createFileRoute } from "@tanstack/react-router";
import { NewsHub } from "@/components/stocky/NewsHub";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News & Sentiment — STOCKY AI" },
      {
        name: "description",
        content:
          "Search financial headlines across stocks, indices, commodities and cryptocurrencies with AI sentiment and impact scoring.",
      },
      { property: "og:title", content: "News & Sentiment — STOCKY AI" },
      {
        property: "og:description",
        content:
          "Search financial headlines across stocks, indices, commodities and cryptocurrencies with AI sentiment and impact scoring.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewsPage,
});

function NewsPage() {
  return <NewsHub />;
}
