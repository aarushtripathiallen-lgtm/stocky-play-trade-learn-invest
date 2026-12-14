import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, Languages, ShieldCheck } from "lucide-react";
import { SectionHead } from "@/components/stocky/Sections";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/lib/app-state";

export const Route = createFileRoute("/tutor")({
  head: () => ({
    meta: [
      { title: "AI Financial Tutor — STOCKY AI" },
      {
        name: "description",
        content:
          "A multilingual AI tutor that explains stocks, trading and economics in plain language, strictly for financial education.",
      },
      { property: "og:title", content: "AI Financial Tutor — STOCKY AI" },
      {
        property: "og:description",
        content:
          "A multilingual AI tutor that explains stocks, trading and economics in plain language, strictly for financial education.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TutorPage,
});

const PROMPTS = [
  "Hello!",
  "Namaste",
  "Explain P/E Ratio",
  "What is RSI?",
  "Analyze current market sentiment",
  "What is a SIP?",
  "How does inflation affect stocks?",
];

function TutorPage() {
  const { ask, setTutorOpen } = useAppState();
  return (
    <section className="mx-auto max-w-5xl px-6 py-20">
      <SectionHead
        eyebrow="AI Tutor"
        title="Your Multilingual Financial Tutor"
        sub="Greet it in any language, then ask about stocks, trading, investing or economics."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {[
          [Bot, "Context-aware", "Knows the chart you last opened in Markets."],
          [Languages, "12 languages", "Greetings and answers in your chosen language."],
          [ShieldCheck, "Finance-only", "Politely declines anything outside financial education."],
        ].map(([I, t, d]) => {
          const Icon = I as typeof Bot;
          return (
            <div key={t as string} className="glass reveal p-6">
              <Icon className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-semibold">{t as string}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d as string}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-10 flex flex-wrap gap-2">
        {PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => ask(p)}
            className="rounded-full border border-primary/30 px-4 py-2 text-sm text-primary transition hover:bg-primary/10"
          >
            {p}
          </button>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={() => setTutorOpen(true)} className="glow">
          Open Stocky AI Assistant
        </Button>
        <Button asChild variant="outline">
          <Link to="/glossary">Explore the Financial Glossary</Link>
        </Button>
      </div>
    </section>
  );
}
