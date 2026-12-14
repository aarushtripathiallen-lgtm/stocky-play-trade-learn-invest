import type { LearningModule } from "./types";

export const MODULE_3: LearningModule = {
  id: 3,
  title: "Fundamental Analysis and Valuation",
  blurb:
    "Judge a business by its numbers: revenue, EPS, P/E, market cap, debt and peer comparison.",
  difficulty: "Intermediate",
  quizLevel: "investor",
  lessons: [
    {
      slug: "what-is-fundamental-analysis",
      title: "What Is Fundamental Analysis?",
      difficulty: "Beginner",
      minutes: 5,
      intro:
        "Fundamental analysis values a business by examining what it earns and owns, rather than how its chart looks. This lesson frames the approach you will use across this module.",
      sections: [
        {
          heading: "Price versus value",
          body: "A share has two numbers attached to it: the price the market currently charges and an estimate of what the business is actually worth — its intrinsic value. Fundamental analysis estimates that value from earnings, growth, debt and competitive position. If estimated value sits well above price, the stock may be attractively priced; if price runs far ahead of value, caution is warranted. The estimate is always uncertain, which is why margins of safety matter.",
        },
        {
          heading: "The two layers of investigation",
          body: "Quantitative analysis works with figures: revenue growth, margins, EPS, debt ratios, cash flow. Qualitative analysis asks what the figures cannot: how strong is the brand, how durable the competitive advantage (the 'moat'), how capable the management, what regulations or technology shifts could disrupt the industry. A great valuation of a deteriorating business is worthless; both layers matter.",
        },
        {
          heading: "How it differs from technical analysis",
          body: "Technical analysis, covered in Module 2, studies price and volume patterns to time decisions. Fundamental analysis studies the business to decide whether to own it at a given price. They answer different questions — what to buy and when — and many disciplined investors use both, with fundamentals deciding the target list and technicals informing entries. Neither offers certainty; both reward consistent process.",
        },
      ],
      facts: [
        { label: "Intrinsic value", value: "An estimate of what the business is truly worth" },
        { label: "Quantitative inputs", value: "Revenue, margins, EPS, debt, cash flow" },
        { label: "Qualitative inputs", value: "Moat, management, industry and regulation" },
        { label: "Technical analysis", value: "Studies price and volume, not the business" },
      ],
      example: {
        title: "Same price, different value",
        body: "Two ₹500 stocks: Company A earns ₹40 per share and grows steadily; Company B earns ₹4 and is shrinking. Identical prices, radically different businesses. Fundamental analysis exists precisely to see that difference before the market fully reprices it.",
      },
      takeaways: [
        "Fundamental analysis estimates value from business performance.",
        "Price below estimated value creates opportunity; the reverse creates risk.",
        "Numbers and business quality must both be examined.",
        "It answers what to own; technical analysis helps with when.",
      ],
    },
    {
      slug: "revenue-and-profitability",
      title: "Revenue and Profitability",
      difficulty: "Intermediate",
      minutes: 6,
      intro:
        "Revenue shows the scale of a business; margins show how much of each rupee survives as profit. This lesson walks down the income statement and explains why both growth and quality matter.",
      sections: [
        {
          heading: "The top line and its growth",
          body: "Revenue — the top line — is the total money a company earns from selling goods and services before any costs. Analysts track revenue growth year over year (YoY) because consistent growth usually signals demand for the product. Growth alone is not virtue, though: revenue bought with heavy discounts or reckless spending can destroy value even while the top line expands.",
        },
        {
          heading: "Walking down to profit",
          body: "Costs are deducted in stages. Gross profit subtracts the direct cost of producing goods or services, giving gross margin — how efficiently the core product is made. Operating profit subtracts day-to-day running costs, giving operating margin — the health of the overall business engine. Net profit subtracts interest and tax, giving net margin — what finally accrues to shareholders. Each step reveals a different leak in the bucket.",
        },
        {
          heading: "Margins are relative, never absolute",
          body: "A 5% net margin can be excellent for a grocery retailer operating on huge turnover, and poor for a software company whose peers earn 25%. That is why margins are always compared with the company's own history and with sector peers. Rising margins alongside rising revenue is the strongest combination: the business is growing and becoming more efficient at the same time.",
        },
      ],
      facts: [
        { label: "Revenue", value: "Total sales before costs — the top line" },
        { label: "Gross margin", value: "Efficiency of the core product or service" },
        { label: "Operating margin", value: "Profitability of the whole business engine" },
        { label: "Net margin", value: "What remains for shareholders after interest and tax" },
        { label: "Comparison rule", value: "Judge margins against history and sector peers" },
      ],
      example: {
        title: "Reading two income statements",
        body: "Company A: revenue ₹1,000 crore, net profit ₹80 crore — an 8% net margin. Company B: revenue ₹500 crore, net profit ₹100 crore — a 20% margin. B is smaller but far more profitable per rupee earned. Whether A's scale advantage beats B's efficiency is the analyst's judgement call.",
      },
      takeaways: [
        "Revenue measures scale; margins measure quality of that scale.",
        "Gross, operating and net margins each expose different cost leaks.",
        "Compare margins with the company's history and its sector.",
        "Growth with rising margins is the most valuable combination.",
      ],
    },
    {
      slug: "earnings-per-share",
      title: "Earnings Per Share (EPS)",
      difficulty: "Intermediate",
      minutes: 5,
      intro:
        "EPS converts a company's entire profit statement into one per-share number you can track year after year. This lesson defines it, distinguishes basic from diluted, and flags the ways it can mislead.",
      sections: [
        {
          heading: "Profit per ownership unit",
          body: "Earnings per share equals net profit divided by the number of outstanding shares. If a company earns ₹500 crore with 100 crore shares, EPS is ₹5. It lets you answer 'how much did my slice of the business earn?' directly, and its trend matters more than any single year: steady EPS growth across years is the simplest evidence of a compounding business.",
        },
        {
          heading: "Basic versus diluted",
          body: "Basic EPS uses shares outstanding today. Diluted EPS assumes every option, convertible security and warrant outstanding were converted into shares, enlarging the count and shrinking per-share earnings. Diluted EPS is the more honest figure because employee stock options really do get exercised; when the gap between basic and diluted is wide, new share issuance is quietly diluting existing owners.",
        },
        {
          heading: "When EPS flatters or frightens",
          body: "EPS can rise for reasons other than business strength: a share buyback shrinks the denominator, or a one-off asset sale inflates the numerator. It can fall for reasons unrelated to operations, such as a one-time charge. Always ask what drove the EPS change — operations, capital structure, or accounting events — and prefer EPS that grows because the underlying business grows.",
        },
      ],
      facts: [
        { label: "EPS formula", value: "Net profit ÷ outstanding shares" },
        { label: "Basic EPS", value: "Uses current share count" },
        { label: "Diluted EPS", value: "Assumes all convertible securities convert; more honest" },
        {
          label: "Buyback effect",
          value: "Reduces share count, lifting EPS without profit growth",
        },
      ],
      example: {
        title: "Two routes to the same EPS",
        body: "Company A grows profit 20% and keeps shares constant: EPS ₹5 → ₹6. Company B keeps profit flat at ₹500 crore but buys back 17% of its shares: EPS also ₹5 → ₹6. Identical optics, very different businesses — A's earnings power grew, B's merely got sliced thinner.",
      },
      takeaways: [
        "EPS is net profit expressed per share of ownership.",
        "Prefer diluted EPS; it accounts for future share issuance.",
        "Check what drove EPS growth — operations or engineering.",
        "The multi-year EPS trend says more than any single year.",
      ],
    },
    {
      slug: "price-to-earnings-ratio",
      title: "Price-to-Earnings (P/E) Ratio",
      difficulty: "Intermediate",
      minutes: 6,
      intro:
        "P/E is the most quoted valuation ratio in markets. This lesson shows what it actually measures, why identical P/Es can mean opposite things, and the classic traps in reading it.",
      sections: [
        {
          heading: "What you pay per rupee of earnings",
          body: "P/E equals share price divided by earnings per share — the price of one rupee of annual profit. A stock at ₹300 with EPS ₹15 has a P/E of 20: buyers pay 20 rupees for each rupee of yearly earnings. Flipped over, earnings yield is EPS ÷ price — 5% here — a useful way to compare against bond yields and deposit rates.",
        },
        {
          heading: "Trailing and forward P/E",
          body: "Trailing P/E uses the last twelve months of reported earnings; forward P/E uses analysts' estimated next-twelve-month earnings. A fast-growing company can show a scary trailing P/E of 60 and a modest forward P/E of 30 if profits are doubling. Forward figures are estimates, though — and estimates can be wrong, which is why prudent investors sanity-check them against the company's actual track record.",
        },
        {
          heading: "Why a 'low' P/E is not automatically cheap",
          body: "A high P/E can mean overvaluation, or simply that the market expects strong growth or the business is unusually profitable and stable. A low P/E can mean a bargain, or that earnings are at a cyclical peak about to fall, or the business is declining. P/E is only meaningful in context: compare with the company's own history, its sector average, and the broader market. Cyclical stocks at single-digit P/Es are a classic trap for exactly this reason.",
        },
      ],
      facts: [
        { label: "P/E", value: "Price ÷ EPS = price paid per rupee of annual earnings" },
        { label: "Earnings yield", value: "EPS ÷ price; comparable with bond yields" },
        { label: "Trailing P/E", value: "Based on last 12 months of actual earnings" },
        { label: "Forward P/E", value: "Based on estimated future earnings" },
        { label: "Golden rule", value: "Compare within the sector and against history" },
      ],
      example: {
        title: "Two 20s that mean different things",
        body: "Steady consumer firm: P/E 20, earnings growing 10% yearly, sector average 22 — reasonably priced. Construction firm: P/E 20, but earnings just peaked at a record cyclical high; next year profit may halve, pushing the real P/E to 40. Same ratio, opposite conclusions.",
      },
      takeaways: [
        "P/E is the price of one rupee of current annual earnings.",
        "Trailing uses actual results; forward relies on estimates.",
        "High P/E can signal expected growth or overvaluation.",
        "Low P/E can signal value or impending earnings decline.",
        "Always contextualise: sector, history and market averages.",
      ],
    },
    {
      slug: "market-capitalization",
      title: "Market Capitalization",
      difficulty: "Intermediate",
      minutes: 5,
      intro:
        "Market capitalisation sizes companies, shapes indices and drives index funds' flows. This lesson defines it and explains how regulators classify large, mid and small caps.",
      sections: [
        {
          heading: "One multiplication, many uses",
          body: "Market cap is the current share price multiplied by total outstanding shares — the market's collective valuation of the entire company. It is how indices decide weight (giants move the NIFTY 50 more), how funds describe their style, and how investors gauge whether a company can realistically double in size. A ₹100-crore company needs only modest success to double; a ₹10-lakh-crore giant must find enormous new markets to do the same.",
        },
        {
          heading: "Large, mid and small caps",
          body: "SEBI's classification sorts listed companies by market cap: the top 100 by size are large caps, ranks 101–250 are mid caps, and everything beyond is small cap. The labels imply behaviour as much as size: large caps tend to be more liquid and widely researched; mid caps offer growth with somewhat more risk; small caps can grow fast but suffer thin trading volumes, sharper drawdowns and patchier disclosure quality.",
        },
        {
          heading: "Size changes the risk profile",
          body: "Small caps frequently fall 40–60% in market stress while large indices fall far less, and small-cap positions can be hard to exit quickly without moving the price. That is why portfolio construction (Module 5) treats cap segments as a risk dial, not just a return dial. Market cap also changes daily with price, so classifications are periodically re-ranked rather than permanent labels.",
        },
      ],
      facts: [
        { label: "Formula", value: "Market cap = price × total outstanding shares" },
        { label: "Large cap", value: "Top 100 companies by market cap (SEBI)" },
        { label: "Mid cap", value: "Ranks 101–250" },
        { label: "Small cap", value: "Everything beyond rank 250" },
        { label: "Small-cap risk", value: "Lower liquidity, deeper drawdowns, less coverage" },
      ],
      example: {
        title: "Why giants grow slowly",
        body: "A ₹10-lakh-crore company would need to add value equal to an entire mid-sized firm just to grow 5%. A ₹5,000-crore company can double with one strong product cycle. Size is the gravity of investing: smaller caps can fly, larger caps cruise — with matching stability.",
      },
      takeaways: [
        "Market cap is the market's total price tag on a company.",
        "SEBI sorts caps: top 100 large, 101–250 mid, beyond 250 small.",
        "Smaller caps offer growth with liquidity and drawdown risks.",
        "Cap classifications shift as prices move.",
      ],
    },
    {
      slug: "debt-and-financial-health",
      title: "Debt and Financial Health",
      difficulty: "Intermediate",
      minutes: 6,
      intro:
        "Debt can fuel growth or sink a sound business when conditions turn. This lesson gives you the core ratios for judging whether a company's borrowing is disciplined or dangerous.",
      sections: [
        {
          heading: "Why debt cuts both ways",
          body: "Borrowing lets a company expand faster than its own cash would allow — leverage. When returns on that expansion exceed the interest cost, owners win. When business slows, interest still falls due, and the same leverage amplifies losses. Debt holders are paid before shareholders, so highly indebted companies in distress can leave equity holders with little. Debt also reduces flexibility: it must be serviced on schedule regardless of profits.",
        },
        {
          heading: "The core health ratios",
          body: "Debt-to-equity (D/E) compares total borrowings with shareholders' funds; a D/E above roughly 2 signals heavy reliance on lenders, though the acceptable level varies widely by sector. Interest coverage — operating profit divided by interest expense — shows how comfortably earnings pay the interest bill; below about 2, a moderate downturn could strain payments. Also check whether the company holds substantial cash against its debt (net debt) rather than looking at borrowings alone.",
        },
        {
          heading: "Context changes the thresholds",
          body: "Banks and finance companies are built on borrowing — deposits and lending are the business model — so D/E means something different there. Capital-heavy sectors like infrastructure run higher structural debt than software firms. The analytical habit is always: compare the ratio with sector peers and the company's own trend, and read the cash flow statement to confirm profits actually convert into cash that can service the debt.",
        },
      ],
      facts: [
        { label: "Debt-to-equity", value: "Total debt ÷ shareholders' equity" },
        {
          label: "Interest coverage",
          value: "Operating profit ÷ interest expense; higher is safer",
        },
        { label: "Net debt", value: "Total debt minus cash and equivalents" },
        { label: "Sector rule", value: "Compare only against sector peers" },
      ],
      example: {
        title: "Two D/Es, two stories",
        body: "A retailer with D/E 1.6 and interest coverage 8 can easily service loans from steady cash flow. A cyclical manufacturer with D/E 2.2 and coverage 1.8 is one weak year from trouble. The raw ratios are similar; the resilience is not.",
      },
      takeaways: [
        "Debt amplifies both growth and distress.",
        "Watch D/E and interest coverage together, not alone.",
        "Net debt and cash conversion reveal true repayment capacity.",
        "Always benchmark debt ratios against sector norms.",
      ],
    },
    {
      slug: "reading-financial-statements",
      title: "Reading Financial Statements",
      difficulty: "Intermediate",
      minutes: 7,
      intro:
        "Every listed company publishes three statements. This lesson explains what each one answers and how they interlock into a single picture of financial reality.",
      sections: [
        {
          heading: "The income statement: performance over time",
          body: "The income statement reports revenue, expenses and profit for a period — a movie of the business in motion. Walking top to bottom you see revenue, costs, operating profit, interest, tax and finally net profit. It answers: did the business earn money, and how much survived each stage? The ratios from earlier lessons — margins, EPS — all derive from this statement.",
        },
        {
          heading: "The balance sheet: a snapshot of what is owned and owed",
          body: "The balance sheet lists assets (cash, inventory, factories, receivables) and liabilities (loans, payables), with shareholders' equity as the residual — a photograph on one date. It answers: what does the company own, what does it owe, and what is the owners' stake? Asset quality matters: receivables piling up faster than sales, or inventory bloating, can signal trouble before profits do.",
        },
        {
          heading: "The cash flow statement: the reality check",
          body: "The cash flow statement tracks actual cash moving in and out across operations, investing and financing. It is the auditor of the other two statements because profit is an opinion that can include non-cash items, while cash is a fact. A company reporting rising profits while operating cash flow stays negative deserves suspicion. Mature healthy businesses typically show operating cash flow persistently above net profit.",
        },
      ],
      facts: [
        { label: "Income statement", value: "Revenue → profit for a period" },
        { label: "Balance sheet", value: "Assets, liabilities and equity at one date" },
        {
          label: "Cash flow statement",
          value: "Actual cash across operating, investing, financing",
        },
        { label: "Key check", value: "Operating cash flow should sustainably exceed net profit" },
      ],
      example: {
        title: "Profit yes, cash no",
        body: "A company reports ₹300 crore net profit, but the cash flow statement shows ₹40 crore operating cash flow — customers are not paying their invoices. Receivables on the balance sheet confirm the pile-up. Three statements, one honest story: earnings quality is weak.",
      },
      takeaways: [
        "Income statement = performance; balance sheet = position; cash flow = reality.",
        "Equity is what remains for owners after liabilities.",
        "Watch receivables and inventory trends, not just profit.",
        "Profits are opinions; cash is a fact.",
      ],
    },
    {
      slug: "comparing-companies",
      title: "Comparing Companies and Competitors",
      difficulty: "Intermediate",
      minutes: 6,
      intro:
        "A company is only as good as its ranking among rivals. This lesson builds a simple, disciplined framework for peer comparison — and shows the traps that make comparisons misleading.",
      sections: [
        {
          heading: "Compare like with like",
          body: "Comparison only works within similar businesses: a software company against other software companies, a bank against banks. Across sectors, everything distorts — banks always look cheap on P/E, software always looks expensive — because business models differ. Start with three to five genuine competitors, then line up revenue growth, margins, returns on capital, leverage and valuation multiples side by side.",
        },
        {
          heading: "Returns on capital separate the pack",
          body: "Return on equity (ROE) — net profit divided by shareholders' equity — measures how productively owners' money is employed; return on capital employed (ROCE) extends this to all capital including debt. A company earning 25% ROCE consistently, versus peers at 12%, is deploying capital far more efficiently — and businesses that compound capital high above their cost of capital create value almost mechanically over time.",
        },
        {
          heading: "Growth, quality and price together",
          body: "The comparison matrix ends with trade-offs: one peer grows fastest, another is highest quality, another is cheapest. There is rarely a single winner on all three axes — the analytical judgement is what price fairly balances the differences. Also weigh the moat: brand strength, switching costs, cost advantages or network effects that let a company defend its returns. A cheaper competitor with a weaker moat is often the more expensive holding over a decade.",
        },
      ],
      facts: [
        { label: "ROE", value: "Net profit ÷ shareholders' equity" },
        { label: "ROCE", value: "Return on all capital employed, debt included" },
        { label: "Peer set", value: "3–5 genuinely comparable competitors" },
        {
          label: "Moat",
          value: "Durable advantage protecting returns: brand, cost, network, switching costs",
        },
      ],
      example: {
        title: "A three-way comparison",
        body: "Among three FMCG peers: Company A grows 12% with 22% ROCE at P/E 45; B grows 8% with 18% ROCE at P/E 32; C grows 4% with 10% ROCE at P/E 18. C is cheapest per rupee of earnings but weakest per rupee of capital. The matrix, not one number, drives the conclusion.",
      },
      takeaways: [
        "Only compare companies against genuine sector peers.",
        "Returns on capital reveal efficiency that growth alone hides.",
        "No peer wins on growth, quality and price simultaneously.",
        "A durable moat often matters more than a cheaper multiple.",
      ],
    },
  ],
};
