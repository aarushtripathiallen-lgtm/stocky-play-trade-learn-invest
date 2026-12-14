import { createFileRoute } from "@tanstack/react-router";
import { NewsHub } from "@/components/stocky/Sections";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News & Sentiment — STOCKY AI" },
      {
        name: "description",
        content:
          "Financial headlines scored Bullish, Bearish or Neutral with quantitative impact scores and topic filters.",
      },
      { property: "og:title", content: "News & Sentiment — STOCKY AI" },
      {
        property: "og:description",
        content:
          "Financial headlines scored Bullish, Bearish or Neutral with quantitative impact scores and topic filters.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewsHub,
});
