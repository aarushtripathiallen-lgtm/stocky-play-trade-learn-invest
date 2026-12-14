import { createFileRoute } from "@tanstack/react-router";
import { Sandbox } from "@/components/stocky/Sandbox";

export const Route = createFileRoute("/sandbox")({
  head: () => ({
    meta: [
      { title: "Paper Trading Sandbox — STOCKY AI" },
      {
        name: "description",
        content:
          "Practise buying and selling global equities with $100,000 of virtual capital and track your equity curve.",
      },
      { property: "og:title", content: "Paper Trading Sandbox — STOCKY AI" },
      {
        property: "og:description",
        content:
          "Practise buying and selling global equities with $100,000 of virtual capital and track your equity curve.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Sandbox,
});
