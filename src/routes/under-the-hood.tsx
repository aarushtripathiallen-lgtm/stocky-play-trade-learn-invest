import { createFileRoute } from "@tanstack/react-router";
import { Brain, Database, Layers, ShieldCheck } from "lucide-react";
import { SectionHead } from "@/components/stocky/Sections";

export const Route = createFileRoute("/under-the-hood")({
  head: () => ({
    meta: [
      { title: "Under the Hood — STOCKY AI Architecture" },
      {
        name: "description",
        content:
          "How STOCKY AI works: the AI tutor engine and guardrails, the sentiment pipeline, market data and the UI stack.",
      },
      { property: "og:title", content: "Under the Hood — STOCKY AI Architecture" },
      {
        property: "og:description",
        content:
          "How STOCKY AI works: the AI tutor engine and guardrails, the sentiment pipeline, market data and the UI stack.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UnderTheHood,
});

const BLOCKS = [
  {
    icon: Brain,
    t: "AI & Chatbot Engine",
    pts: [
      "Large language model served through a secure server-side AI gateway — API keys never reach the browser.",
      "Custom system prompt defines the Stocky AI Assistant as an educational financial tutor, aware of the chart you are viewing.",
      "When a question mentions a ticker, live fundamentals are fetched and injected into the prompt; every number is tagged LIVE, CALCULATED or SCENARIO.",
      "Replies stream token-by-token in the language you pick (12 supported), with greetings answered by a warm introduction.",
    ],
  },
  {
    icon: ShieldCheck,
    t: "Financial Guardrails",
    pts: [
      "A shared topic classifier runs in both the browser and the server, so direct requests cannot bypass it.",
      "Non-financial prompts are refused with a fixed, translated message before any AI call is made.",
      "The system prompt reinforces the same rule as a second layer of defence.",
    ],
  },
  {
    icon: Database,
    t: "Data Pipelines & NLP",
    pts: [
      "Headlines (Reuters, Bloomberg, FT, Economic Times, Nikkei, CNBC) are labelled Bullish, Bearish or Neutral with a 0–100 impact score.",
      "Market explorer uses yfinance-style symbols (^GSPC, ^NSEI, RELIANCE.NS, BTC-USD…) across five regions.",
      "Live prices, price history, fundamentals (market cap, P/E, EPS, growth, margins) and news come from Yahoo Finance — the same source the yfinance library uses — via the app server. RSI(14), MACD(12,26,9) and 20/50 moving averages are computed from real closes.",
      "Each new headline is scored by AI for sentiment (−1 to +1) and impact (High/Medium/Low), refreshed every 60 seconds.",
    ],
  },
  {
    icon: Layers,
    t: "Tech Stack & UI",
    pts: [
      "React 19 with TanStack Start (file-based routing, server routes) and TypeScript.",
      "Tailwind CSS v4 design tokens with glassmorphism surfaces, Recharts for visualisations.",
      "Paper portfolio, currency and chat history are stored locally in the browser — no account required.",
    ],
  },
];

function UnderTheHood() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <SectionHead
        eyebrow="Under the Hood"
        title="Technical Architecture"
        sub="A transparent look at how the platform is built."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {BLOCKS.map((b, i) => (
          <article
            key={b.t}
            className="glass reveal p-6"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <b.icon className="h-6 w-6 text-primary" />
            <h3 className="mt-3 text-lg font-semibold">{b.t}</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              {b.pts.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <pre className="glass mt-8 overflow-x-auto p-5 font-mono text-xs text-muted-foreground">{`Browser (React UI) ──► Guardrail check ──► /api/chat (server) ──► Guardrail check ──► AI gateway ──► LLM
       │                                                                                    │
       └── Simulated market + news data ◄───────────── streamed reply ◄───────────────────────┘`}</pre>
    </section>
  );
}
