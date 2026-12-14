import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bot, LineChart, Newspaper, Wallet } from "lucide-react";
import { Hero, Testimonials } from "@/components/stocky/Sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "STOCKY AI — Institutional-Grade Intelligence for Retail Investors" },
      {
        name: "description",
        content:
          "Global market explorer, AI news sentiment, a $100K paper-trading sandbox and a multilingual AI tutor. Aligned with UN SDG-8.",
      },
      {
        property: "og:title",
        content: "STOCKY AI — Institutional-Grade Intelligence for Retail Investors",
      },
      {
        property: "og:description",
        content:
          "Global market explorer, AI news sentiment, a $100K paper-trading sandbox and a multilingual AI tutor. Aligned with UN SDG-8.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const CARDS = [
  {
    to: "/markets",
    icon: LineChart,
    t: "Markets Terminal",
    d: "Charts, RSI, MACD and ticker search across 5 regions.",
  },
  {
    to: "/news",
    icon: Newspaper,
    t: "News & Sentiment",
    d: "NLP-scored headlines with impact meters and filters.",
  },
  {
    to: "/sandbox",
    icon: Wallet,
    t: "Paper Trading",
    d: "Practise with $100,000 of virtual capital.",
  },
  { to: "/tutor", icon: Bot, t: "AI Tutor", d: "Ask finance questions in 12 languages." },
] as const;

function Dashboard() {
  return (
    <>
      <Hero />
      <section className="mx-auto grid max-w-7xl gap-5 px-6 pb-8 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((c, i) => (
          <Link
            key={c.to}
            to={c.to}
            className="glass reveal group p-6 transition hover:-translate-y-1 hover:border-primary/40"
            style={{ animationDelay: `${i * 90}ms` }}
          >
            <c.icon className="h-6 w-6 text-primary" />
            <h3 className="mt-4 font-semibold">{c.t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{c.d}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs text-primary">
              Open <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </section>
      <Testimonials />
    </>
  );
}
