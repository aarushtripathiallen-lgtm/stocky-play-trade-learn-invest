import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Menu, Wallet, X } from "lucide-react";
import { CURRENCIES, useAppState, type Currency } from "@/lib/app-state";
import { Logo } from "./Logo";
import { CountUp } from "./CountUp";
import { Footer, Ticker } from "./Sections";
import { SplashIntro } from "./SplashIntro";
import { Tutor } from "./Tutor";

type Mega = {
  title: string;
  items: {
    label: string;
    to: string;
    search?: Record<string, string>;
    hash?: string;
    note: string;
  }[];
}[];

const MARKETS_MENU: Mega = [
  {
    title: "Americas",
    items: [
      {
        label: "S&P 500 · NASDAQ · Dow",
        to: "/markets",
        search: { region: "US & Americas" },
        note: "^GSPC, ^IXIC, ^DJI",
      },
      {
        label: "Apple · Tesla",
        to: "/markets",
        search: { region: "US & Americas" },
        note: "AAPL, TSLA",
      },
    ],
  },
  {
    title: "Europe",
    items: [
      {
        label: "FTSE · DAX · CAC",
        to: "/markets",
        search: { region: "Europe" },
        note: "^FTSE, ^GDAXI, ^FCHI",
      },
      {
        label: "India & South Asia",
        to: "/markets",
        search: { region: "India & South Asia" },
        note: "^NSEI, ^BSESN, RELIANCE.NS",
      },
    ],
  },
  {
    title: "Asia-Pacific",
    items: [
      {
        label: "Nikkei · Hang Seng · ASX",
        to: "/markets",
        search: { region: "Asia-Pacific" },
        note: "^N225, ^HSI, ^AXJO",
      },
    ],
  },
  {
    title: "Crypto / Forex",
    items: [
      {
        label: "Bitcoin · Bovespa",
        to: "/markets",
        search: { region: "Emerging & Forex/Crypto" },
        note: "BTC-USD, ^BVSP",
      },
    ],
  },
];

const ABOUT_MENU: Mega = [
  {
    title: "Mission",
    items: [
      {
        label: "Why Stocky AI",
        to: "/about",
        hash: "mission",
        note: "Financial inclusion for all",
      },
    ],
  },
  {
    title: "SDG-8 Impact Metrics",
    items: [
      {
        label: "Impact dashboard",
        to: "/about",
        hash: "impact-metrics",
        note: "Reach, access, learning",
      },
    ],
  },
  {
    title: "Research Team",
    items: [
      { label: "Meet the team", to: "/about", hash: "team", note: "Aarush Tripathi and Team" },
    ],
  },
  {
    title: "Technical Architecture",
    items: [{ label: "Under the Hood", to: "/under-the-hood", note: "AI, data and UI stack" }],
  },
];

const TABS: { label: string; to: string; mega?: Mega }[] = [
  { label: "Dashboard", to: "/" },
  { label: "Markets", to: "/markets", mega: MARKETS_MENU },
  { label: "News & Sentiment", to: "/news" },
  { label: "Sandbox", to: "/sandbox" },
  { label: "AI Tutor", to: "/tutor" },
  { label: "Learn", to: "/learn" },
  { label: "Glossary", to: "/glossary" },
  { label: "Quiz", to: "/quiz" },
  { label: "About & SDG-8", to: "/about", mega: ABOUT_MENU },
  { label: "Under the Hood", to: "/under-the-hood" },
];

function MegaPanel({ mega, onPick }: { mega: Mega; onPick: () => void }) {
  return (
    <div
      className={`mega-panel absolute ${mega === ABOUT_MENU ? "right-0" : "left-0"} top-full z-50 w-[640px] pt-3`}
    >
      <div className="glass grid grid-cols-4 gap-5 bg-popover/95 p-5 shadow-2xl">
        {mega.map((col) => (
          <div key={col.title}>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              {col.title}
            </p>
            <ul className="mt-3 space-y-3">
              {col.items.map((it) => (
                <li key={it.label}>
                  <Link
                    {...({
                      to: it.to,
                      search: it.search,
                      ...(it.hash ? { hash: it.hash } : {}),
                    } as { to: "/markets" })}
                    onClick={onPick}
                    className="block rounded-md text-sm font-medium text-foreground transition hover:text-primary"
                  >
                    {it.label}
                    <span className="mt-0.5 block font-mono text-[11px] font-normal text-muted-foreground">
                      {it.note}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function TopBar() {
  const { currency, setCurrency, money, equity } = useAppState();
  const [openMega, setOpenMega] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const tabCls =
    "flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-4 px-4 lg:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 font-mono text-sm font-bold tracking-[0.22em]"
          aria-label="STOCKY AI home"
        >
          <Logo />
          <span>
            STOCKY<span className="text-primary">AI</span>
          </span>
        </Link>
        <nav
          className="hidden flex-1 items-center justify-center gap-0.5 xl:flex"
          aria-label="Main"
        >
          {TABS.map((t) => (
            <div
              key={t.label}
              className="relative"
              onMouseEnter={() => t.mega && setOpenMega(t.label)}
              onMouseLeave={() => setOpenMega(null)}
            >
              <Link
                to={t.to}
                activeOptions={{ exact: t.to === "/" }}
                className={tabCls}
                onClick={() => setOpenMega(null)}
              >
                {t.label}
                {t.mega && <ChevronDown className="h-3 w-3 opacity-60" />}
              </Link>
              {t.mega && openMega === t.label && (
                <MegaPanel mega={t.mega} onPick={() => setOpenMega(null)} />
              )}
            </div>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            aria-label="Currency"
            className="rounded-lg border border-border bg-muted px-2 py-1.5 font-mono text-xs"
          >
            {(Object.keys(CURRENCIES) as Currency[]).map((c) => (
              <option key={c} value={c}>
                {CURRENCIES[c].label}
              </option>
            ))}
          </select>
          <span className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-bull/40 bg-bull/10 px-3 py-1 text-xs font-medium text-bull sm:flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-bull shadow-[0_0_8px_var(--bull)]" />{" "}
            Markets Open
          </span>
          <Link
            to="/sandbox"
            className="hidden items-center gap-2 whitespace-nowrap rounded-full border border-primary/30 bg-primary/5 py-1 pl-1 pr-3 font-mono text-xs md:flex"
            title="Virtual paper balance"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground">
              <Wallet className="h-3.5 w-3.5" />
            </span>
            <CountUp value={equity} format={(n) => money(n)} />
            <span className="hidden 2xl:inline"> Portfolio</span>
          </Link>
          <button
            className="p-2 xl:hidden"
            onClick={() => setMobile(!mobile)}
            aria-label="Toggle menu"
          >
            {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobile && (
        <nav className="grid gap-1 border-t border-border px-4 py-3 xl:hidden" aria-label="Mobile">
          {TABS.map((t) => (
            <Link
              key={t.label}
              to={t.to}
              activeOptions={{ exact: t.to === "/" }}
              onClick={() => setMobile(false)}
              className={tabCls}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      )}
      <Ticker />
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SplashIntro />
      <TopBar />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
      <Tutor />
    </>
  );
}
