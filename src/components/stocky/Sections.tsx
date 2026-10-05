import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Logo } from "./Logo";
import { ArrowRight, BadgeCheck, CheckCircle2, Globe2, GraduationCap, Mail, ShieldCheck, Star, Users } from "lucide-react";
import { NEWS, TAPE, useLiveQuotes } from "@/lib/market";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-24 pb-24">
      <div className="bg-grid absolute inset-0" />
      <div className="animate-float absolute -top-20 left-1/4 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="animate-float absolute top-40 right-10 h-80 w-80 rounded-full bg-bull/10 blur-3xl [animation-delay:-4s]" />
      <div className="relative mx-auto max-w-5xl px-6 text-center animate-in fade-in slide-in-from-bottom-6 duration-1000">
        <div className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 font-mono text-xs text-primary">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-bull" /> UN SDG-8 · Financial Inclusion Platform
        </div>
        <h1 className="shimmer-title text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          Institutional-Grade Intelligence & Risk-Free Learning for Retail Investors.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Live global markets, AI sentiment analysis and a $100,000 paper-trading sandbox — so anyone can learn to invest before risking a single rupee, dollar or yen.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link to="/markets" className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3.5 font-semibold text-primary-foreground glow transition hover:brightness-110">
            Launch Terminal <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </Link>
          <Link to="/sandbox" className="glass inline-flex items-center justify-center px-7 py-3.5 font-semibold transition hover:border-primary/50">
            Explore Paper Trading Sandbox
          </Link>
        </div>
      </div>
    </section>
  );
}

export function Ticker() {
  const quotes = useLiveQuotes(TAPE);
  const row = [...quotes, ...quotes, ...quotes, ...quotes];
  return (
    <div className="relative overflow-hidden border-b border-border bg-card/80 py-1.5 backdrop-blur" aria-label="Live market ticker">
      <div className="animate-marquee flex w-max gap-10 font-mono text-xs">
        {row.map((q, i) => (
          <span key={i} className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-xs text-muted-foreground">{q.exchange}</span>
            <span className="font-semibold">{q.symbol}</span>
            <span>{q.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            <span className={q.change >= 0 ? "text-bull" : "text-bear"}>{q.change >= 0 ? "▲" : "▼"} {Math.abs(q.change).toFixed(2)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mb-10">
      <p className="reveal font-mono text-xs uppercase tracking-[0.25em] text-primary">{eyebrow}</p>
      <h2 className="reveal shimmer-title mt-3 text-3xl font-bold tracking-tight [animation-delay:120ms] sm:text-4xl">{title}</h2>
      {sub && <p className="reveal mt-3 max-w-2xl text-muted-foreground [animation-delay:240ms]">{sub}</p>}
    </div>
  );
}

const tone = { Bullish: "text-bull bg-bull/10 border-bull/30", Bearish: "text-bear bg-bear/10 border-bear/30", Neutral: "text-neutral bg-neutral/10 border-neutral/30" };
const bar = { Bullish: "bg-bull", Bearish: "bg-bear", Neutral: "bg-neutral" };

const NEWS_PILLS = ["All News", "Tech & AI", "Clean Energy", "Top Gainers", "Macro Economic News", "Bullish", "Bearish"] as const;

export function NewsHub() {
  const [pill, setPill] = useState<(typeof NEWS_PILLS)[number]>("All News");
  const items = NEWS.filter((n) => pill === "All News" || n.category === pill || n.sentiment === pill);
  return (
    <section id="news" className="mx-auto max-w-7xl px-6 py-24">
      <SectionHead eyebrow="News & Sentiment · NLP Engine" title="AI News Sentiment & Impact Scoring" sub="Headlines scored for market sentiment and potential price impact." />
      <div className="mb-6 flex flex-wrap gap-2">
        {NEWS_PILLS.map((p) => <button key={p} onClick={() => setPill(p)} className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${pill === p ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>{p}</button>)}
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((n, i) => (
          <article key={n.title} className="glass reveal p-6 transition hover:-translate-y-1 hover:border-primary/40">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-muted-foreground">{n.source} · {n.region} · {n.category}</span>
              <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${tone[n.sentiment]}`}>{n.sentiment}</span>
            </div>
            <h3 className="mt-4 font-semibold leading-snug">{n.title}</h3>
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between font-mono text-xs text-muted-foreground"><span>Impact score</span><span className="text-foreground">{n.impact}/100</span></div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${bar[n.sentiment]}`} style={{ width: `${n.impact}%` }} /></div>
            </div>
            <div className="mt-4 flex gap-2">{n.tickers.map((t) => <span key={t} className="rounded bg-secondary px-2 py-0.5 font-mono text-xs">${t}</span>)}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Impact() {
  const stats = [
    { icon: Users, v: "1.4B", l: "Unbanked adults we aim to educate" },
    { icon: ShieldCheck, v: "$0", l: "Capital at risk while learning" },
    { icon: Globe2, v: "12+", l: "Languages supported by the AI tutor" },
    { icon: GraduationCap, v: "100%", l: "Free educational access" },
  ];
  return (
    <section id="impact-metrics" className="relative border-y border-border bg-gradient-to-r from-primary/10 via-transparent to-bull/10 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHead eyebrow="SDG-8 Impact Metrics" title="Democratizing Finance for Everyone" sub="Decent work and economic growth begin with financial literacy." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="glass p-6">
              <s.icon className="h-6 w-6 text-primary" />
              <div className="mt-4 font-mono text-4xl font-bold">{s.v}</div>
              <p className="mt-2 text-sm text-muted-foreground">{s.l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const REVIEWS = [
  { n: "Priya Sharma", r: "College student · Pune", q: "I lost ₹40,000 of virtual money in my first week — and learned more than any course taught me. Now I understand RSI and stop-losses." },
  { n: "Marcus Okafor", r: "Nurse · Lagos", q: "The AI tutor explained P/E ratios in plain English, then in Yoruba for my mother. Finance finally feels accessible." },
  { n: "Elena Rossi", r: "Small business owner · Milan", q: "Sentiment scores plus charts across Euronext and NYSE in one view. It feels like a Bloomberg terminal built for beginners." },
  { n: "Kenji Watanabe", r: "Retiree · Osaka", q: "I practised for three months in the sandbox before investing my savings. That confidence is priceless." },
  { n: "Sofia Mendes", r: "Software engineer · São Paulo", q: "Clean, fast, and genuinely educational. The MACD overlay finally clicked for me." },
  { n: "Aisha Khan", r: "MBA candidate · Dubai", q: "We used Stocky AI for our finance club competition. The equity curve made results easy to compare." },
];

type Review = { n: string; r: string; q: string; rating?: number; submitted?: boolean };

export function Testimonials() {
  const [reviews, setReviews] = useState<Review[]>(REVIEWS);
  const [rating, setRating] = useState(5);
  const [submitted, setSubmitted] = useState(false);

  const submitReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const comment = String(form.get("comment") ?? "").trim();
    if (!name || !comment) return;
    setReviews((current) => [{ n: name, r: "Community member", q: comment, rating, submitted: true }, ...current]);
    event.currentTarget.reset();
    setRating(5);
    setSubmitted(true);
  };

  return (
    <section className="mx-auto max-w-7xl px-6 py-24" aria-labelledby="community-title">
      <SectionHead eyebrow="Community" title="Trusted by Learners Worldwide" />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((t, reviewIndex) => (
          <figure key={`${t.n}-${reviewIndex}`} className="glass p-6 animate-in fade-in duration-500">
            <div className="flex gap-0.5 text-neutral" aria-label={`${t.rating ?? 5} out of 5 stars`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < (t.rating ?? 5) ? "fill-current" : "text-muted"}`} />)}</div>
            <blockquote className="mt-4 text-sm leading-relaxed text-muted-foreground">"{t.q}"</blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/15 font-semibold text-primary">{t.n.split(" ").map((x) => x[0]).join("")}</span>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold">{t.n}{!t.submitted && <BadgeCheck className="h-4 w-4 text-primary" />}</div>
                <div className="text-xs text-muted-foreground">{t.r}{!t.submitted && " · Verified trader"}</div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-14 grid items-start gap-10 border-t border-border pt-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">Share your experience</p>
          <h3 id="community-title" className="mt-3 text-3xl font-bold">Add your voice</h3>
          <p className="mt-3 max-w-md text-muted-foreground">Tell the Stocky AI community what helped you learn. Your review appears here immediately.</p>
        </div>
        <form onSubmit={submitReview} className="glass grid gap-5 p-6 sm:grid-cols-2">
          <label className="text-sm font-medium">Your name
            <input name="name" required maxLength={60} placeholder="Name" className="mt-2 w-full rounded-lg border border-input bg-muted px-3 py-2.5 font-normal outline-none focus:border-primary" />
          </label>
          <fieldset>
            <legend className="text-sm font-medium">Your rating</legend>
            <div className="mt-2 flex h-11 items-center gap-1" aria-label="Select star rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <label key={value} className="cursor-pointer p-1" title={`${value} star${value === 1 ? "" : "s"}`}>
                  <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
                  <Star className={`h-6 w-6 transition ${value <= rating ? "fill-current text-neutral" : "text-muted-foreground hover:text-neutral"}`} />
                </label>
              ))}
            </div>
          </fieldset>
          <label className="text-sm font-medium sm:col-span-2">Your review
            <textarea name="comment" required maxLength={500} rows={4} placeholder="What did you learn with Stocky AI?" className="mt-2 w-full resize-none rounded-lg border border-input bg-muted px-3 py-2.5 font-normal outline-none focus:border-primary" />
          </label>
          <div className="flex items-center justify-between gap-4 sm:col-span-2">
            <p className="flex items-center gap-2 text-xs text-bull" role="status">{submitted && <><CheckCircle2 className="h-4 w-4" /> Review added</>}</p>
            <button type="submit" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110">Submit Review</button>
          </div>
        </form>
      </div>
    </section>
  );
}

const LEGAL = {
  privacy: {
    title: "Privacy Policy",
    body: [
      "STOCKY AI is an educational capstone project. We do not require an account and do not sell or share personal data.",
      "Your paper-trading portfolio, currency preference and tutor conversation are stored only in your own browser and can be reset at any time.",
      "Questions you send to the AI tutor are processed by an AI service solely to generate a reply. Do not share sensitive personal or financial information in the chat.",
      "Reviews you submit are shown only in your current browser session.",
    ],
  },
  terms: {
    title: "Terms of Use",
    body: [
      "STOCKY AI is provided for learning purposes only. All prices, charts and news are simulated or delayed and must not be relied on for real trading.",
      "Nothing on this platform, including AI tutor answers, is investment, legal or tax advice. Paper trades involve no real money.",
      "Investing involves risk, including loss of principal. Past performance does not guarantee future results. Consult a licensed financial advisor before investing.",
      "By using the platform you agree to use it responsibly and not to misuse the AI tutor or attempt to bypass its educational guardrails.",
    ],
  },
} as const;

export function Footer() {
  const [legal, setLegal] = useState<keyof typeof LEGAL | null>(null);
  const linkCls = "hover:text-primary transition-colors";
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-2.5 font-mono font-bold tracking-[0.2em]"><Logo className="h-8 w-8" />STOCKY<span className="text-primary">AI</span></Link>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">An educational fintech platform advancing UN Sustainable Development Goal 8 through financial literacy.</p>
          <a href="mailto:aarushtripathi.apsr469@gmail.com" className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline"><Mail className="h-4 w-4" />aarushtripathi.apsr469@gmail.com</a>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Platform</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/markets" className={linkCls}>Markets</Link></li>
            <li><Link to="/news" className={linkCls}>News</Link></li>
            <li><Link to="/sandbox" className={linkCls}>Sandbox</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Company</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className={linkCls}>About SDG-8</Link></li>
            <li><button type="button" onClick={() => setLegal("privacy")} className={linkCls}>Privacy</button></li>
            <li><button type="button" onClick={() => setLegal("terms")} className={linkCls}>Terms</button></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto max-w-7xl border-t border-border px-6 py-6 text-xs leading-relaxed text-muted-foreground">
        <p><strong className="text-foreground">Risk Disclaimer:</strong> STOCKY AI is an educational simulation. All market data, prices and news shown are simulated or delayed and must not be relied upon for trading. Paper trades involve no real money. Nothing on this platform constitutes investment, legal or tax advice. Investing in securities involves risk, including possible loss of principal. Past performance does not guarantee future results. Consult a licensed financial advisor before making investment decisions.</p>
        <p className="mt-3">Designed and Developed by Aarush Tripathi and Team | Stocky AI Capstone Project Aligned with UN SDG-8</p>
      </div>
      <Dialog open={legal !== null} onOpenChange={(o) => !o && setLegal(null)}>
        <DialogContent className="max-w-lg">
          {legal && (
            <>
              <DialogHeader>
                <DialogTitle>{LEGAL[legal].title}</DialogTitle>
                <DialogDescription>STOCKY AI · Educational capstone platform</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">{LEGAL[legal].body.map((p) => <p key={p}>{p}</p>)}</div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </footer>
  );
}
