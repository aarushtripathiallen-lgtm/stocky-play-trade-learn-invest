import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  Menu,
  Wallet,
  X,
  UserRound,
} from "lucide-react";

import { CURRENCIES, useAppState, type Currency } from "@/lib/app-state";
import { useAuth } from "@/lib/auth/AuthProvider";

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
      {
        label: "Meet the team",
        to: "/about",
        hash: "team",
        note: "Aarush Tripathi and Team",
      },
    ],
  },
  {
    title: "Technical Architecture",
    items: [
      {
        label: "Under the Hood",
        to: "/under-the-hood",
        note: "AI, data and UI stack",
      },
    ],
  },
];

const TABS: { label: string; to: string; mega?: Mega }[] = [
  { label: "Dashboard", to: "/" },
  { label: "Markets", to: "/markets", mega: MARKETS_MENU },
  { label: "Watchlist", to: "/watchlist" },
  { label: "News & Sentiment", to: "/news" },
  { label: "Sandbox", to: "/sandbox" },
  { label: "AI Tutor", to: "/tutor" },
  { label: "Learn", to: "/learn" },
  { label: "Glossary", to: "/glossary" },
  { label: "Quiz", to: "/quiz" },
  { label: "About & SDG-8", to: "/about", mega: ABOUT_MENU },
  { label: "Under the Hood", to: "/under-the-hood" },
];

function MegaPanel({
  mega,
  onPick,
}: {
  mega: Mega;
  onPick: () => void;
}) {
  return (
    <div
      className={`mega-panel absolute ${
        mega === ABOUT_MENU ? "right-0" : "left-0"
      } top-full z-50 w-[640px] pt-3`}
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

  const { user, loading: authLoading } = useAuth();

  const [openMega, setOpenMega] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);

  const tabCls =
    "flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary";

  const accountLabel = authLoading
    ? "Account"
    : user
      ? "My Account"
      : "Sign in";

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

                {t.mega && (
                  <ChevronDown className="h-3 w-3 opacity-60" />
                )}
              </Link>

              {t.mega && openMega === t.label && (
                <MegaPanel
                  mega={t.mega}
                  onPick={() => setOpenMega(null)}
                />
              )}
            </div>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <select
            value={currency}
            onChange={(e) =>
              setCurrency(e.target.value as Currency)
            }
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
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-bull shadow-[0_0_8px_var(--bull)]" />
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

            <CountUp
              value={equity}
              format={(n) => money(n)}
            />

            <span className="hidden 2xl:inline">
              Portfolio
            </span>
          </Link>

          {/* Account entry */}
          <a
            href="/auth"
            title={
              user
                ? "Open your Stocky account"
                : "Sign in or create an account"
            }
            className="flex items-center gap-2 whitespace-nowrap rounded-full border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-semibold text-foreground transition hover:border-primary hover:bg-primary/20"
          >
            <UserRound className="h-4 w-4 text-primary" />

            <span className="hidden sm:inline">
              {accountLabel}
            </span>
          </a>

          <button
            className="p-2 xl:hidden"
            onClick={() => setMobile(!mobile)}
            aria-label="Toggle menu"
            aria-expanded={mobile}
          >
            {mobile ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobile && (
        <nav
          className="grid gap-1 border-t border-border px-4 py-3 xl:hidden"
          aria-label="Mobile"
        >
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

          <a
            href="/auth"
            onClick={() => setMobile(false)}
            className={tabCls}
          >
            <UserRound className="h-4 w-4" />
            {accountLabel}
          </a>
        </nav>
      )}

      <Ticker />
    </header>
  );
}

const CANDLES = [
  { x: 42, high: 645, low: 752, open: 716, close: 680 },
  { x: 92, high: 622, low: 726, open: 672, close: 705 },
  { x: 142, high: 640, low: 780, open: 700, close: 744 },
  { x: 192, high: 666, low: 760, open: 742, close: 690 },
  { x: 242, high: 610, low: 718, open: 690, close: 632 },
  { x: 292, high: 590, low: 694, open: 634, close: 670 },
  { x: 342, high: 610, low: 750, open: 670, close: 724 },
  { x: 392, high: 655, low: 735, open: 720, close: 674 },
  { x: 442, high: 600, low: 700, open: 674, close: 620 },
  { x: 492, high: 566, low: 674, open: 620, close: 648 },
  { x: 542, high: 580, low: 715, open: 648, close: 690 },
  { x: 592, high: 610, low: 700, open: 690, close: 632 },
  { x: 642, high: 548, low: 660, open: 632, close: 575 },
  { x: 692, high: 530, low: 642, open: 575, close: 610 },
  { x: 742, high: 552, low: 680, open: 610, close: 656 },
  { x: 792, high: 570, low: 660, open: 656, close: 590 },
  { x: 842, high: 520, low: 620, open: 590, close: 548 },
  { x: 892, high: 505, low: 610, open: 548, close: 580 },
  { x: 942, high: 520, low: 635, open: 580, close: 620 },
  { x: 992, high: 550, low: 632, open: 620, close: 570 },
  { x: 1042, high: 485, low: 590, open: 570, close: 510 },
  { x: 1092, high: 470, low: 570, open: 510, close: 540 },
  { x: 1142, high: 485, low: 600, open: 540, close: 582 },
  { x: 1192, high: 500, low: 590, open: 582, close: 530 },
  { x: 1242, high: 445, low: 555, open: 530, close: 475 },
  { x: 1292, high: 430, low: 540, open: 475, close: 505 },
  { x: 1342, high: 450, low: 575, open: 505, close: 548 },
  { x: 1392, high: 465, low: 555, open: 548, close: 485 },
  { x: 1442, high: 405, low: 520, open: 485, close: 430 },
  { x: 1492, high: 390, low: 490, open: 430, close: 455 },
] as const;

/** Decorative market-chart artwork. It is intentionally not presented as live market data. */
export function MarketChartBackdrop() {
  return (
    <div className="stocky-market-backdrop" aria-hidden="true">
      <svg
        className="stocky-market-svg"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <linearGradient
            id="stocky-market-cyan"
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.05" />
            <stop offset="48%" stopColor="#22d3ee" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#67e8f9" stopOpacity="0.12" />
          </linearGradient>

          <linearGradient
            id="stocky-market-green"
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.04" />
            <stop offset="55%" stopColor="#34d399" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.08" />
          </linearGradient>

          <linearGradient
            id="stocky-market-red"
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.02" />
            <stop offset="50%" stopColor="#fb7185" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#fb7185" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        <g className="stocky-market-candles">
          {CANDLES.map((candle) => {
            const rising = candle.close >= candle.open;
            const color = rising ? "#34d399" : "#fb7185";

            return (
              <g key={candle.x}>
                <line
                  x1={candle.x}
                  y1={candle.high}
                  x2={candle.x}
                  y2={candle.low}
                  stroke={color}
                  strokeWidth="2"
                />

                <rect
                  x={candle.x - 7}
                  y={Math.min(candle.open, candle.close)}
                  width="14"
                  height={Math.max(
                    9,
                    Math.abs(candle.close - candle.open),
                  )}
                  rx="2"
                  fill={color}
                />
              </g>
            );
          })}
        </g>

        <path
          className="stocky-market-line stocky-market-line--main"
          d="M-40 438 C35 432 52 390 112 402 S190 470 250 435 S334 350 402 372 S484 450 546 407 S638 305 710 328 S802 412 866 365 S950 270 1020 294 S1110 382 1172 342 S1260 245 1328 262 S1420 340 1480 294 S1550 225 1640 238"
          fill="none"
          stroke="url(#stocky-market-cyan)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <path
          className="stocky-market-line stocky-market-line--secondary"
          d="M-40 555 C48 530 78 574 146 548 S248 484 318 515 S410 590 476 555 S568 470 634 488 S728 564 796 526 S894 438 960 458 S1058 540 1128 502 S1222 420 1292 445 S1390 510 1450 465 S1540 410 1640 425"
          fill="none"
          stroke="url(#stocky-market-green)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <path
          className="stocky-market-line stocky-market-line--tertiary"
          d="M-40 300 C44 325 78 278 142 292 S242 354 308 322 S402 250 470 268 S562 336 628 306 S716 228 782 246 S878 316 942 282 S1034 208 1100 228 S1190 292 1256 260 S1348 190 1410 208 S1512 270 1640 224"
          fill="none"
          stroke="url(#stocky-market-red)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <g
          className="stocky-market-axis-labels"
          fill="currentColor"
        >
          <text x="72" y="130">MARKET FLOW</text>
          <text x="1360" y="820">PRICE ACTION</text>
          <text x="72" y="842">
            LEARN · ANALYZE · PRACTICE
          </text>
        </g>
      </svg>

      <div className="stocky-market-edge-fade" />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <MarketChartBackdrop />

      <div className="stocky-app-frame">
        <TopBar />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
        <Tutor />
      </div>

      <SplashIntro />
    </>
  );
}