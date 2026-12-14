import type { QuizLevel } from "./types";

export type QuizQuestion = {
  id: string;
  level: QuizLevel;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  /** Why the correct option is right, in simple language. */
  explanation: string;
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ---------- NOVICE: market basics ----------
  {
    id: "nov-1",
    level: "novice",
    topic: "Stock ownership",
    question: "What do you actually receive when you buy a share of a listed company?",
    options: [
      "A loan you have given to the company, repayable with fixed interest",
      "Partial ownership of the company, with a claim on its profits and assets",
      "A guarantee of quarterly dividend payments from the company",
      "The right to set the company's product prices",
    ],
    correctIndex: 1,
    explanation:
      "A share is a unit of ownership. Owners share in profits (sometimes as dividends) and have a claim on assets — but dividends are never guaranteed and a share is not a loan with fixed interest.",
  },
  {
    id: "nov-2",
    level: "novice",
    topic: "Indian indices",
    question: "The NIFTY 50 index represents which group of companies?",
    options: [
      "All companies listed on the NSE",
      "The 50 largest companies listed on the NSE",
      "The 30 largest companies listed on the BSE",
      "Only information-technology companies",
    ],
    correctIndex: 1,
    explanation:
      "NIFTY 50 is a basket of the 50 largest NSE-listed companies. The BSE's basket of 30 large companies is called the SENSEX, and NIFTY does not include every NSE stock.",
  },
  {
    id: "nov-3",
    level: "novice",
    topic: "Primary vs secondary market",
    question: "In which market does the money from a trade go directly to the issuing company?",
    options: [
      "The secondary market, whenever shares are sold",
      "The primary market, when new shares are issued (for example in an IPO)",
      "Both markets equally, on every trade",
      "Neither — exchanges keep all trade money",
    ],
    correctIndex: 1,
    explanation:
      "In the primary market the company issues fresh shares and receives the money. In the secondary market, investors trade existing shares with each other and the company receives nothing.",
  },
  {
    id: "nov-4",
    level: "novice",
    topic: "OHLC basics",
    question: "On a daily price chart, what does the 'Close' represent?",
    options: [
      "The first price traded that day",
      "The highest price reached that day",
      "The last price traded when the day ended",
      "The average of all prices traded that day",
    ],
    correctIndex: 2,
    explanation:
      "Close is the final traded price of the period — the market's end-of-day consensus. The first price is the Open, and most indicators and return calculations use closes.",
  },
  {
    id: "nov-5",
    level: "novice",
    topic: "Demat accounts",
    question: "In India, which account holds your shares in electronic form?",
    options: [
      "A demat account",
      "A trading account",
      "A savings bank account",
      "A fixed deposit account",
    ],
    correctIndex: 0,
    explanation:
      "The demat account stores securities electronically. The trading account is used to place buy and sell orders; it does not hold the shares.",
  },
  {
    id: "nov-6",
    level: "novice",
    topic: "SENSEX",
    question: "The SENSEX is composed of how many companies, from which exchange?",
    options: [
      "50 companies from the NSE",
      "30 companies from the BSE",
      "30 companies from the NSE",
      "500 companies from the BSE",
    ],
    correctIndex: 1,
    explanation:
      "The SENSEX tracks 30 large, well-established companies on the BSE — Asia's oldest stock exchange. The NSE's benchmark of 50 companies is the NIFTY 50.",
  },
  // ---------- INVESTOR: charts, ratios, valuation ----------
  {
    id: "inv-1",
    level: "investor",
    topic: "Candlesticks",
    question:
      "After a two-week decline, a candle appears with a small body near the top and a long lower wick. What does this shape suggest?",
    options: [
      "Sellers dominated from open to close",
      "Price fell during the session but buyers pushed it back up by the close",
      "The stock did not trade at all",
      "The price gap-up made the chart invalid",
    ],
    correctIndex: 1,
    explanation:
      "A long lower wick means prices fell intraday and were rejected — buyers stepped in. This 'hammer' shape hints at demand after a decline, but it remains a hint that needs confirmation from the next session.",
  },
  {
    id: "inv-2",
    level: "investor",
    topic: "Volume",
    question:
      "A stock keeps making new highs, but its trading volume steadily declines. What is the most reasonable reading?",
    options: [
      "The rally is getting stronger and safer",
      "The move has shrinking participation, so the trend deserves caution",
      "Volume has no relationship to price trends",
      "The exchange is about to halt trading",
    ],
    correctIndex: 1,
    explanation:
      "Rising prices on falling volume mean fewer participants are behind the move — a warning sign. Genuine, healthy trends are typically confirmed by above-average volume.",
  },
  {
    id: "inv-3",
    level: "investor",
    topic: "P/E ratio",
    question:
      "A stock trades at a P/E of 40 while its sector average is 15. What is the most sensible interpretation?",
    options: [
      "It is definitely a cheap stock because high P/E means high quality",
      "The market expects much higher growth — compare its history and peers before judging it expensive",
      "It must be sold immediately; P/E above 20 is always illegal",
      "The company earns more than its share price",
    ],
    correctIndex: 1,
    explanation:
      "A high P/E can signal expected growth — or overvaluation. Judgement needs context: the company's own earnings trend and the sector average. Ratios alone never settle it.",
  },
  {
    id: "inv-4",
    level: "investor",
    topic: "EPS calculation",
    question:
      "A company reports net profit of ₹200 crore and has 100 crore shares outstanding. What is its EPS?",
    options: ["₹20", "₹2", "₹0.50", "₹200"],
    correctIndex: 1,
    explanation:
      "EPS = net profit ÷ shares = ₹200 crore ÷ 100 crore shares = ₹2 per share. EPS expresses total profit on a per-share basis so owners can track their slice.",
  },
  {
    id: "inv-5",
    level: "investor",
    topic: "Market capitalization",
    question:
      "A company has 10 crore shares outstanding, each trading at ₹500. What is its market capitalisation?",
    options: ["₹500 crore", "₹5,000 crore", "₹50,000 crore", "₹50 crore"],
    correctIndex: 1,
    explanation:
      "Market cap = price × shares = ₹500 × 10 crore = ₹5,000 crore. It measures the market's total price tag on the company, not the value of one share.",
  },
  {
    id: "inv-6",
    level: "investor",
    topic: "RSI",
    question:
      "A stock's 14-period RSI reads 78. What does this conventionally indicate, and what is the catch?",
    options: [
      "It is oversold and must bounce immediately",
      "It is overbought — stretched momentum — but it can stay overbought for weeks in a strong uptrend",
      "The stock is guaranteed to crash tomorrow",
      "The stock has stopped trading",
    ],
    correctIndex: 1,
    explanation:
      "RSI above 70 is conventionally called overbought: momentum is stretched. But strong trends keep RSI elevated for long stretches, so it signals caution, never a guaranteed reversal.",
  },
  // ---------- PRO: risk, portfolio, analysis ----------
  {
    id: "pro-1",
    level: "pro",
    topic: "RSI divergence",
    question:
      "Price makes a new low, but RSI makes a higher low than on the previous decline. What is this divergence usually read as?",
    options: [
      "Downward momentum is weakening — a possible reversal is building",
      "The downtrend is accelerating",
      "The indicator is broken and should be ignored",
      "Volume has risen sharply",
    ],
    correctIndex: 0,
    explanation:
      "A bullish divergence — price lower low, RSI higher low — shows the selling momentum behind the new price low is fading. It is an early warning of a possible turn, not a certainty.",
  },
  {
    id: "pro-2",
    level: "pro",
    topic: "Debt ratios",
    question:
      "A manufacturer has debt-to-equity of 2.5 while its sector peers average 0.8. What is the most reasonable conclusion?",
    options: [
      "It is safer than peers because more debt always means more assets",
      "It carries materially more leverage than peers, so earnings and solvency are more sensitive to downturns",
      "The ratio is meaningless without knowing the share price",
      "It must be a bank, so nothing can be concluded",
    ],
    correctIndex: 1,
    explanation:
      "D/E well above sector norms signals heavier reliance on lenders: interest must be paid in bad years too, which amplifies losses. Check interest coverage and cash flow to complete the picture.",
  },
  {
    id: "pro-3",
    level: "pro",
    topic: "Diversification",
    question:
      "The diversification benefit of adding a new holding to a portfolio is greatest when the new asset's returns are:",
    options: [
      "Perfectly correlated with the existing portfolio",
      "Highly correlated, but from a different country",
      "Lowly or negatively correlated with the existing portfolio",
      "Identical to the largest existing position",
    ],
    correctIndex: 2,
    explanation:
      "Correlation drives the benefit: assets that do not move together cushion each other's shocks. Twenty highly correlated stocks provide almost no more protection than one.",
  },
  {
    id: "pro-4",
    level: "pro",
    topic: "Concentration risk",
    question: "Which action most directly reduces concentration risk in a personal portfolio?",
    options: [
      "Buying more of the stock you already understand best",
      "Capping any single stock at a modest share of the portfolio and rebalancing drifted weights",
      "Trading the same stock more frequently",
      "Adding ten funds that all hold the same large-cap stocks",
    ],
    correctIndex: 1,
    explanation:
      "Concentration risk is about position weight. Capping single-stock weight and rebalancing limits the damage any one company's failure can cause. Overlapping funds and familiarity do not.",
  },
  {
    id: "pro-5",
    level: "pro",
    topic: "MACD",
    question:
      "The MACD line crosses below its 9-period EMA signal line. What does this crossover conventionally suggest?",
    options: [
      "Bullish momentum is building",
      "Bearish momentum may be building — a potential sell-side hint",
      "The stock is oversold",
      "Trading volume has peaked",
    ],
    correctIndex: 1,
    explanation:
      "A MACD line crossing below the signal line is a bearish crossover, hinting momentum is turning down. MACD lags price, so it is evidence to weigh with trend and volume, not an automatic order.",
  },
  {
    id: "pro-6",
    level: "pro",
    topic: "SIP and compounding",
    question:
      "A ₹10,000 monthly SIP earns an assumed 12% annualised return. Roughly what is its value after 10 years?",
    options: [
      "About ₹12 lakh — the invested amount",
      "About ₹23 lakh",
      "About ₹50 lakh",
      "About ₹5 lakh — compounding reduces principal",
    ],
    correctIndex: 1,
    explanation:
      "Each instalment compounds at 1% monthly; 120 instalments of ₹10,000 (principal ₹12 lakh) grow to roughly ₹23 lakh. The illustration assumes a steady 12% — real returns vary year to year.",
  },
];

export const QUIZ_LEVELS: { level: QuizLevel; label: string; blurb: string; count: number }[] = [
  {
    level: "novice",
    label: "Novice",
    blurb: "Basic stock market concepts: ownership, indices, accounts and markets.",
    count: 6,
  },
  {
    level: "investor",
    label: "Investor",
    blurb: "Candlesticks, volume, P/E, EPS, market cap and RSI.",
    count: 6,
  },
  {
    level: "pro",
    label: "Pro",
    blurb: "Divergences, leverage, diversification, concentration, MACD and SIP math.",
    count: 6,
  },
];

export function questionsForLevel(level: QuizLevel): QuizQuestion[] {
  return QUIZ_QUESTIONS.filter((q) => q.level === level);
}

/** Fisher–Yates shuffle used to vary question order between attempts. */
export function shuffleQuestions<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = out[i]!;
    out[i] = out[j]!;
    out[j] = t;
  }
  return out;
}

export function percentScore(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

export function performanceFeedback(percent: number): { headline: string; detail: string } {
  if (percent >= 80)
    return {
      headline: "Strong result",
      detail:
        "You have a firm grip on these concepts. Keep revising the few you missed — understanding, not scores, is what compounds.",
    };
  if (percent >= 50)
    return {
      headline: "Solid progress",
      detail:
        "A good foundation with some gaps. Revisit the suggested lessons and try again — repetition is how financial concepts stick.",
    };
  return {
    headline: "Keep learning",
    detail:
      "This round exposed useful gaps. Work through the suggested lessons below, then retake the quiz. Every analyst started exactly here.",
  };
}
