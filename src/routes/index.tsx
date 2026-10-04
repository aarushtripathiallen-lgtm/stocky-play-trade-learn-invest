import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Footer, Hero, Impact, Nav, NewsHub, Testimonials, Ticker } from "@/components/stocky/Sections";
import { Charts } from "@/components/stocky/Charts";
import { Sandbox } from "@/components/stocky/Sandbox";
import { Tutor } from "@/components/stocky/Tutor";
import { SplashIntro } from "@/components/stocky/SplashIntro";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "STOCKY AI — Institutional-Grade Intelligence for Retail Investors" },
      { name: "description", content: "Global live charts, AI news sentiment, a $100K paper-trading sandbox and a multilingual AI tutor. Aligned with UN SDG-8." },
      { property: "og:title", content: "STOCKY AI — Risk-Free Investing Education" },
      { property: "og:description", content: "Learn to invest across global markets with AI insights and risk-free paper trading." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [context, setContext] = useState("");
  return (
    <main>
      <SplashIntro />
      <Nav />
      <Hero />
      <Ticker />
      <Charts onContext={setContext} />
      <NewsHub />
      <Sandbox />
      <Impact />
      <Testimonials />
      <Footer />
      <Tutor context={context} />
    </main>
  );
}
