import type { LearningModule } from "./types";

export const MODULE_5: LearningModule = {
  id: 5,
  title: "Portfolio Management and Investment Concepts",
  blurb:
    "Build, measure and maintain a portfolio: allocation, horizons, SIPs, compounding, performance and rebalancing.",
  difficulty: "Advanced",
  quizLevel: "pro",
  lessons: [
    {
      slug: "what-is-a-portfolio",
      title: "What Is a Portfolio?",
      difficulty: "Advanced",
      minutes: 5,
      intro:
        "A portfolio is more than a list of holdings — it is a single system whose behaviour differs from any part of it. This lesson establishes the portfolio-level view that the rest of this module builds on.",
      sections: [
        {
          heading: "One system, many parts",
          body: "A portfolio is the complete collection of investments you own — stocks, funds, bonds, gold, cash — together with the weight each occupies. Judging any single line in isolation misleads: a holding that fell 20% may have cushioned a crash that hit other holdings harder. Professionals evaluate the system's total risk and return, because interactions between parts, not the parts alone, determine outcomes.",
        },
        {
          heading: "Weights drive behaviour",
          body: "Each position's percentage weight decides how much it can move your results. A 2% speculative position that doubles adds 2%; the same story at 30% changes your life — one way or the other. This is why experienced investors treat position sizing as the primary decision, before the buy or sell call itself: the weight you choose is the risk you accept.",
        },
        {
          heading: "The portfolio has a job description",
          body: "A portfolio exists to fund real goals — retirement, education, a home — each with its own timeline and required return. Framing it that way reverses the usual question. Instead of 'which stock looks exciting?', it becomes 'what combination of assets, at what weights, credibly funds my goals at acceptable risk?'. Every tool in this module — allocation, horizons, SIPs, rebalancing — is a mechanism for serving that job description.",
        },
      ],
      facts: [
        { label: "Portfolio", value: "All holdings plus their weights, judged as one system" },
        { label: "Weight", value: "Position value ÷ total portfolio value" },
        {
          label: "Key insight",
          value: "Interactions between holdings matter more than any single pick",
        },
        { label: "Purpose", value: "Fund real goals at acceptable risk" },
      ],
      example: {
        title: "The weight is the decision",
        body: "Two investors both 'believe' in the same hot small cap. One allocates 3%, the other 35%. When the stock halves, the first loses 1.5% of his portfolio and shrugs; the second loses 17.5% and exits investing altogether. Same idea, same stock — the sizing made all the difference.",
      },
      takeaways: [
        "Judge the portfolio as a system, not its parts separately.",
        "Weights, not opinions, determine your actual risk.",
        "A portfolio serves named goals with real timelines.",
        "Position sizing is the first risk decision you make.",
      ],
    },
    {
      slug: "asset-allocation",
      title: "Asset Allocation",
      difficulty: "Advanced",
      minutes: 6,
      intro:
        "Ask seasoned professionals what drives long-run portfolio results and one answer dominates: how you split money across asset classes. This lesson explains allocation and gives workable starting patterns.",
      sections: [
        {
          heading: "The split that matters most",
          body: "Asset allocation divides capital among equities, fixed income, gold and cash. Studies of portfolio behaviour consistently find that the allocation decision — not stock picking or timing — explains the majority of the variation in long-term returns and volatility. Allocation sets the ceiling on growth and the floor under drawdowns; everything inside is refinement.",
        },
        {
          heading: "What each class contributes",
          body: "Equities deliver long-term growth but with deep, irregular drawdowns. Fixed income (bonds, deposits, debt funds) provides steadier income and stability. Gold historically hedges currency stress and crisis periods. Cash provides optionality and emergency coverage. Each plays a role none of the others can: growth, stability, hedge, flexibility. The mix, not the maximum, is the design goal.",
        },
        {
          heading: "Choosing your mix",
          body: "Allocation follows horizon, risk tolerance and goals. Long horizons and stable incomes support higher equity weights; near-term goals demand debt and cash. Common starting patterns: a conservative 30% equity / 60% debt / 10% gold-cash mix; a balanced 60/30/10; an aggressive 80/15/5. A widely cited shortcut puts roughly (100 − age)% in equities, adjusted for personal circumstances. Whatever the mix, write it down — the allocation you document is the one rebalancing can defend.",
        },
      ],
      facts: [
        {
          label: "Allocation effect",
          value: "Explains most long-run variation in returns and volatility",
        },
        { label: "Equities", value: "Growth engine; deep drawdowns" },
        { label: "Fixed income", value: "Stability and income" },
        { label: "Gold", value: "Crisis and currency hedge" },
        { label: "Cash", value: "Emergencies and optionality" },
      ],
      example: {
        title: "Two allocations through one crash",
        body: "In a 40% equity-market fall, a 90% equity portfolio loses about 36%; a 40/60 portfolio loses roughly 16% and its debt holdings provide dry powder to rebalance into beaten-down equities. The second investor slept — and recovered faster — purely because of the split chosen years earlier.",
      },
      takeaways: [
        "Allocation, not selection, dominates long-term outcomes.",
        "Each asset class plays a distinct, non-interchangeable role.",
        "Set the mix by horizon and tolerance, then write it down.",
        "Debt holdings create the ability to buy during crashes.",
      ],
    },
    {
      slug: "investment-horizon",
      title: "Investment Horizon",
      difficulty: "Advanced",
      minutes: 5,
      intro:
        "Time changes the meaning of every other investment variable. This lesson shows how horizon should dictate asset choice — and what happens when the two are mismatched.",
      sections: [
        {
          heading: "Horizon transforms risk",
          body: "The same asset is safe or dangerous depending on when you need the money. Equity indices have historically never produced negative returns over very long Indian holding periods, yet routinely fall 30–50% within single years. A 20-year investor can treat such falls as noise or even opportunity; a 6-month investor treats them as fatal. Horizon, not courage, is what makes equity risk survivable.",
        },
        {
          heading: "Match assets to goals",
          body: "The practical rule: bucket money by when it will be spent. Under three years — liquid funds, deposits, short-term debt; equity's short-run volatility makes it a poor fit. Three to seven years — balanced mixes of debt and equity. Beyond seven years — equity-heavy allocations become appropriate, because time allows compounding to outweigh interim drawdowns. Each goal gets its own bucket; mixing them all into one portfolio obscures every deadline.",
        },
        {
          heading: "Forced selling converts noise into loss",
          body: "Most catastrophic investment outcomes trace to horizon mismatch: money earmarked for next year's fees invested in equity, then sold at a crash low. Before any purchase, name the date you will need the money. If that date can arrive within a few years, volatility — not company quality — becomes your dominant risk, and the asset must reflect that. Long horizons are the one advantage every beginner actually possesses; spending it wisely is the whole game.",
        },
      ],
      facts: [
        { label: "Under 3 years", value: "Debt and liquid instruments dominate" },
        { label: "3–7 years", value: "Balanced equity–debt mixes" },
        { label: "7+ years", value: "Equity-heavy allocations become appropriate" },
        { label: "Key danger", value: "Forced selling at a drawdown low" },
      ],
      example: {
        title: "Two deadlines, same fund",
        body: "A ₹2 lakh equity fund investment: Investor A needs ₹2 lakh for a wedding in eight months and the market falls 25% — she sells at ₹1.5 lakh, a permanent loss. Investor B has the same fall on money tagged for retirement in 2046 — an entry point. Identical fund, identical fall; the deadline decided everything.",
      },
      takeaways: [
        "Horizon, not temperament alone, defines tolerable risk.",
        "Bucket each goal by deadline and match assets to it.",
        "Equity suits long horizons; near-term money needs stability.",
        "Naming the exit date before buying prevents forced selling.",
      ],
    },
    {
      slug: "sip-and-compounding",
      title: "SIP and Compounding",
      difficulty: "Advanced",
      minutes: 6,
      intro:
        "Two quiet superpowers belong to ordinary investors: disciplined regular investing and compound growth. This lesson shows how SIPs harness both — with honest numbers.",
      sections: [
        {
          heading: "What a SIP actually does",
          body: "A Systematic Investment Plan invests a fixed amount at fixed intervals — typically monthly — into a fund or basket of stocks. Because each instalment buys at that month's prevailing price, you automatically buy more units when prices are low and fewer when high: rupee-cost averaging. This converts market volatility from a decision problem into an arithmetic advantage, and — equally important — removes the temptation to time entries.",
        },
        {
          heading: "Compounding: returns on returns",
          body: "Compounding means growth applied to accumulated growth. ₹1,00,000 at 12% becomes ₹1,12,000 in year one; in year two the 12% applies to ₹1,12,000, and so on. Over decades the curve steepens dramatically: money doubles roughly every six years at 12% (the rule of 72: 72 ÷ 12 ≈ 6). The strongest lever is time — starting five years earlier can matter more than earning an extra percentage point of return.",
        },
        {
          heading: "An honest illustration",
          body: "A ₹10,000 monthly SIP at an assumed 12% annualised return grows to roughly ₹23 lakh in 10 years (invested principal ₹12 lakh) and to roughly ₹1 crore in 20 years (principal ₹24 lakh). Note what the numbers do not promise: returns are never linear, actual sequences vary widely, and these are illustrations of arithmetic, not forecasts. The lesson SIPs truly teach is behavioural — consistency through every market mood is what captures long-run returns.",
        },
      ],
      facts: [
        { label: "SIP mechanism", value: "Fixed instalments; averaging across price levels" },
        { label: "Rupee-cost averaging", value: "More units bought at low prices automatically" },
        { label: "Rule of 72", value: "Years to double ≈ 72 ÷ annual return %" },
        { label: "Illustration", value: "₹10k/month at 12% → ~₹23L in 10 yrs (not a forecast)" },
      ],
      example: {
        title: "Starting early vs starting big",
        body: "Asha invests ₹5,000/month from age 25 to 35, then stops. Ravi invests ₹5,000/month from 35 to 60. At 12%, Asha's ten years of instalments — despite being smaller in total — can end near Ravi's lifetime total, purely because compounding ran longer. Time in the market beat size of the market.",
      },
      takeaways: [
        "SIPs automate averaging and remove timing decisions.",
        "Compounding pays returns on returns; time is the dominant lever.",
        "Rule of 72: money doubles in ≈ 72 ÷ return years.",
        "Illustrations are arithmetic, not guarantees; consistency is the point.",
      ],
    },
    {
      slug: "portfolio-performance",
      title: "Understanding Portfolio Performance",
      difficulty: "Advanced",
      minutes: 6,
      intro:
        "Most investors misjudge their own performance because they use the wrong yardstick. This lesson covers the measures that matter — and the benchmark habit that keeps you honest.",
      sections: [
        {
          heading: "Absolute, annualised, and money-weighted",
          body: "Absolute return is simple total growth: ₹1,00,000 to ₹1,40,000 is 40%. Annualised measures normalise for time: the same 40% over four years is about 8.8% CAGR (compound annual growth rate — the single steady rate that would produce the same result). When money flows in and out at different times, XIRR handles irregular cash flows and is the right measure for SIP portfolios; a simple CAGR on the total can badly distort the picture.",
        },
        {
          heading: "Benchmark against a stated alternative",
          body: "Raw numbers mean nothing without comparison. If your portfolio returned 9% while the NIFTY 50 returned 15%, you underperformed a fund you could have bought in one click; if you returned 9% in a year the index fell 5%, you did well. Always compare like with like: an equity portfolio against an equity index, a small-cap fund against a small-cap index. State the benchmark when you build the portfolio, so later evaluation is against a commitment, not a mood.",
        },
        {
          heading: "Judging results without fooling yourself",
          body: "Short windows lie: three good months reflect luck more than skill. Judge over multi-year spans, in line with your horizon. Separate skill from market beta — when the whole market rises 20%, a 15% portfolio return is underperformance, not success. And beware benchmark-fiddling: quietly switching to a weaker yardstick after underperformance is the most common self-deception in investing. Honest measurement is uncomfortable and irreplaceable.",
        },
      ],
      facts: [
        { label: "CAGR", value: "The single steady annual rate matching the result" },
        { label: "XIRR", value: "Return measure handling irregular deposits and withdrawals" },
        { label: "Benchmark", value: "A stated, comparable index chosen in advance" },
        { label: "Evaluation window", value: "Multi-year, matched to your horizon" },
      ],
      example: {
        title: "Averaging 14% honestly",
        body: "A portfolio: +30%, −10%, +8%, +18% over four years. Cumulative growth ≈ 1.30 × 0.90 × 1.08 × 1.18 ≈ 1.49 — about 10.5% CAGR, far below the naive 'average of yearly returns' (11.5%). Compounding arithmetic is unforgiving; measuring it right changes decisions.",
      },
      takeaways: [
        "Use CAGR for steady flows and XIRR for irregular ones.",
        "Compare only against a benchmark committed to in advance.",
        "Evaluate over years, not months, and separate market luck from skill.",
        "Naive averages of yearly returns overstate true growth.",
      ],
    },
    {
      slug: "rebalancing",
      title: "Rebalancing Concepts",
      difficulty: "Advanced",
      minutes: 5,
      intro:
        "Portfolios drift. Rebalancing is the maintenance that pulls them back to the risk you chose — and it imposes a valuable discipline almost as a side effect.",
      sections: [
        {
          heading: "Why portfolios drift",
          body: "Start at 60% equity / 40% debt. A strong equity year can leave you at 70/30 without a single trade — you now hold materially more risk than you chose. Drift is systematic: winners grow, losers shrink, and the portfolio's risk profile migrates toward whatever recently performed best. Left alone, allocation silently becomes a momentum bet made by nobody.",
        },
        {
          heading: "What rebalancing does",
          body: "Rebalancing sells portions of what has grown overweight and buys what has become underweight, restoring target weights. The discipline it enforces is mechanical: trim what ran up, add to what fell — a structured version of buying low and selling high, applied by rule rather than nerve. It converts a market move from a temptation into a maintenance task.",
        },
        {
          heading: "Practical methods and costs",
          body: "Common approaches: calendar rebalancing (say, annually) or threshold rebalancing (act when any asset class moves ±5% from target). Between full reviews, directing new SIP money into underweight assets rebalances without selling — tax-efficient and simple. Remember costs: capital-gains tax on sales, exit loads, and transaction charges mean overly frequent rebalancing bleeds returns; a modest band of movement is healthy, not a defect to be corrected weekly.",
        },
      ],
      facts: [
        { label: "Drift", value: "Weights migrate toward recent winners" },
        { label: "Calendar method", value: "Rebalance at fixed intervals" },
        { label: "Threshold method", value: "Act when weights move ±5% from target" },
        { label: "Cash-flow rebalancing", value: "Direct new contributions to underweights" },
        { label: "Costs", value: "Taxes and loads make over-frequency costly" },
      ],
      example: {
        title: "One deliberate trade",
        body: "Target 60/40; after a bull run the portfolio stands 75/25. Rebalancing sells 15% of equity — the part that grew fastest — and buys debt. When the crash arrives months later, the restored 40% debt cushion funds purchases of equity at beaten-down prices. The discipline paid twice.",
      },
      takeaways: [
        "Drift changes your risk without any decision being made.",
        "Rebalancing restores chosen weights and enforces sell-high, buy-low.",
        "Direct new money to underweights to rebalance tax-efficiently.",
        "Rebalance at intervals or thresholds, not compulsively.",
      ],
    },
    {
      slug: "learning-from-virtual-trading",
      title: "Learning from Virtual Trading",
      difficulty: "Advanced",
      minutes: 5,
      intro:
        "A paper-trading sandbox is the safest classroom in finance — if you treat it as a lab, not a casino. This lesson shows how to extract real skill from virtual trades.",
      sections: [
        {
          heading: "Why paper trading works",
          body: "Virtual trading lets you practise order placement, position sizing and portfolio management with real market prices and zero financial risk. You can test a strategy across weeks and observe its actual behaviour — drawdowns, win rates, emotional load — before any rupee is exposed. The Sandbox in this app provides exactly this: live prices, a $100,000 virtual balance and a genuine equity curve built only from your real simulated trades.",
        },
        {
          heading: "Keep a trading journal",
          body: "The learning lives in the record. For every virtual trade, note the thesis (why), the sizing (how much and why), the exit rule (when out) and later the outcome and what you would change. Reviewing the journal monthly reveals patterns invisible day to day: cutting winners too early, averaging down into losers, overtrading after a big win. Raw trades teach little; documented and reviewed trades teach systematically.",
        },
        {
          heading: "Simulate honestly — including the hard parts",
          body: "Paper trading has known gaps: virtual money carries no real fear, fills are instant, and there is no tax or brokerage friction. Compensate deliberately. Use realistic position sizes you would actually afford. Follow your written rules even when a 'sure thing' tempts you to abandon them. And treat repeated sandbox blow-ups as information: if a strategy fails without money at stake, it will fail faster with it. Graduate to small real positions only after a written strategy survives a fair sandbox trial.",
        },
      ],
      facts: [
        { label: "Sandbox value", value: "Live prices, zero capital risk, full practice" },
        { label: "Journal fields", value: "Thesis, sizing, exit rule, outcome, lesson" },
        { label: "Known gap", value: "No real emotional stakes in paper trades" },
        { label: "Graduation test", value: "A written strategy surviving a fair sandbox trial" },
      ],
      example: {
        title: "One month, one habit fixed",
        body: "A student's journal shows 22 trades in three weeks, nearly all after losses — revenge trading. Reviewing it, he sets a rule: maximum three trades weekly, each with a written thesis. His next month's results improve not because he found better stocks, but because he stopped funding his worst impulses.",
      },
      takeaways: [
        "Paper trading teaches process at zero financial risk.",
        "Journal every trade: thesis, sizing, exit, outcome, lesson.",
        "Compensate for the missing fear with realistic sizing and rules.",
        "Treat sandbox failure as a warning, not a practice round.",
      ],
    },
  ],
};
