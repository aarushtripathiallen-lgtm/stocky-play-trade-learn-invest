import { createFileRoute } from "@tanstack/react-router";
import { Impact, SectionHead } from "@/components/stocky/Sections";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & SDG-8 — STOCKY AI" },
      {
        name: "description",
        content:
          "Our mission to advance UN Sustainable Development Goal 8 through free, risk-free financial education.",
      },
      { property: "og:title", content: "About & SDG-8 — STOCKY AI" },
      {
        property: "og:description",
        content:
          "Our mission to advance UN Sustainable Development Goal 8 through free, risk-free financial education.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <section id="mission" className="mx-auto max-w-5xl scroll-mt-28 px-6 py-20">
        <SectionHead
          eyebrow="Mission"
          title="Financial Literacy as Economic Inclusion"
          sub="UN SDG-8 calls for decent work and economic growth for all. Access to knowledge about saving, investing and risk is a foundation of that growth."
        />
        <p className="reveal max-w-3xl leading-relaxed text-muted-foreground">
          STOCKY AI gives first-time investors a place to learn how markets work — reading charts,
          understanding sentiment and practising trades — without risking real money. Every tool is
          free and every answer from the AI tutor is educational, never personal investment advice.
        </p>
      </section>
      <div className="scroll-mt-28">
        <Impact />
      </div>
      <section id="team" className="mx-auto max-w-5xl scroll-mt-28 px-6 py-20">
        <SectionHead eyebrow="Research Team" title="Built as a Capstone Project" />
        <div className="glass reveal p-6">
          <p className="font-semibold">Aarush Tripathi and Team</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Stocky AI Capstone Project Aligned with UN SDG-8 · Contact:{" "}
            <a
              className="text-primary hover:underline"
              href="mailto:aarushtripathi.apsr469@gmail.com"
            >
              aarushtripathi.apsr469@gmail.com
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
