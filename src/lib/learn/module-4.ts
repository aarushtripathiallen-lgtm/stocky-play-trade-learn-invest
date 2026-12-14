import type { LearningModule } from "./types";

export const MODULE_4: LearningModule = {
  id: 4,
  title: "Risk Management and Diversification",
  blurb:
    "Understand risk, volatility, diversification, liquidity — and why 'guaranteed returns' deserve suspicion.",
  difficulty: "Intermediate",
  quizLevel: "pro",
  lessons: [
    {
      slug: "understanding-investment-risk",
      title: "Understanding Investment Risk",
      difficulty: "Intermediate",
      minutes: 6,
      intro:
        "Risk is not a feeling — it is a set of specific ways you can lose money. This lesson names the major types of risk so you can see exactly what you are accepting when you invest.",
      sections: [
        {
          heading: "Risk means the possibility of loss",
          body: "In investing, risk is the chance that outcomes differ from what you expect — most importantly, that you end up with less than you put in, or less than inflation preserved for you. Every asset carries risk; the differences are in type and degree. Cash 'feels' safe but quietly loses purchasing power to inflation — a real, measurable risk called inflation risk.",
        },
        {
          heading: "The major risk types",
          body: "Market risk is the possibility that broad markets fall and take your holdings with them. Company-specific risk is the chance one business fails — a product flops, fraud emerges, management falters. Liquidity risk is being unable to sell quickly at a fair price. Interest-rate risk moves bond and equity valuations when rates shift. Currency risk affects foreign earnings. Credit risk is the chance a borrower defaults. Each demands a different defence, which is why naming them matters.",
        },
        {
          heading: "Volatility and risk tolerance",
          body: "Volatility — how sharply prices swing — is the most commonly measured expression of risk, though it is not the whole of it. Your personal risk tolerance should reflect your time horizon, income stability and emotional response to drawdowns: an investor who cannot watch a 30% fall without selling everything has, in practice, taken more risk than their temperament supports. Honest self-assessment is the first act of risk management.",
        },
      ],
      facts: [
        { label: "Market risk", value: "Broad markets fall together" },
        { label: "Company risk", value: "One business deteriorates or fails" },
        { label: "Liquidity risk", value: "Cannot sell quickly at a fair price" },
        { label: "Inflation risk", value: "Cash loses purchasing power over time" },
        { label: "Risk tolerance", value: "Must match horizon, income and temperament" },
      ],
      example: {
        title: "Two investors, one asset",
        body: "Two people hold the same mid-cap fund. One has a 10-year horizon and steady income; the other needs the money next year for a home deposit. The asset is identical — the risk each investor actually carries is completely different, because risk lives in the match between asset and obligation.",
      },
      takeaways: [
        "Risk is the possibility of loss, not merely a vague worry.",
        "Name the specific risks: market, company, liquidity, inflation, rates, currency, credit.",
        "Even cash carries risk — inflation erosion.",
        "Your tolerance must match your horizon and temperament.",
      ],
    },
    {
      slug: "risk-versus-return",
      title: "Risk versus Return",
      difficulty: "Intermediate",
      minutes: 5,
      intro:
        "The most important trade-off in finance fits on one line: to seek higher returns, you must accept wider ranges of outcomes. This lesson makes that trade-off concrete with numbers.",
      sections: [
        {
          heading: "No return without accepted risk",
          body: "Assets price so that riskier investments must offer the possibility of higher returns to attract money at all — otherwise nobody would choose them over safer alternatives. This is why government bonds yield less than blue-chip equities, which yield less than speculative small caps. The rule is about possibility, not promise: accepting higher risk buys a wider distribution of outcomes, both up and down.",
        },
        {
          heading: "Ranges, not points",
          body: "A useful mental model: cash might return 4–5% with tiny swings; large-cap equities have historically returned around 10–12% annually over long periods in India, but with swings of ±30% or more in individual years; small caps promise more and swing harder. Anyone promising 25% annually with 'no risk' is contradicting this basic structure of markets — the claim itself is the warning.",
        },
        {
          heading: "Applying the trade-off",
          body: "Practically, the trade-off means asking three questions before any investment: what return is being offered, what risks produce it, and who bears those risks. If the return depends on someone else's guarantee without a credible balance sheet behind it, the risk has not vanished — it has moved to the guarantor's ability to pay. Realistic return expectations are themselves a risk-management tool.",
        },
      ],
      facts: [
        {
          label: "Core trade-off",
          value: "Higher expected return requires accepting wider outcome ranges",
        },
        { label: "Cash", value: "Low return, low volatility, inflation erosion" },
        { label: "Large-cap equity", value: "Historically ~10–12%/yr in India with deep swings" },
        { label: "Red flag", value: "High returns claimed with no risk" },
      ],
      example: {
        title: "Two realistic portfolios",
        body: "A debt-heavy portfolio may deliver ~6% with shallow drawdowns; an equity-heavy one may average ~11% but must survive multiple 30%+ falls along the way. Neither is 'better' — they suit different horizons and temperaments. The error is expecting equity returns with fixed-deposit behaviour.",
      },
      takeaways: [
        "Markets price risk: possibility of higher return demands wider outcomes.",
        "Expectations should be ranges, not single points.",
        "Claims of high, riskless returns contradict market structure.",
        "Match your required return honestly to the risk you can bear.",
      ],
    },
    {
      slug: "market-volatility",
      title: "Market Volatility",
      difficulty: "Intermediate",
      minutes: 5,
      intro:
        "Volatility is the everyday weather of markets. This lesson explains how it is measured, why it spikes in fear, and how your time horizon changes its meaning completely.",
      sections: [
        {
          heading: "Measuring the swings",
          body: "Volatility describes how widely returns scatter around their average, usually estimated statistically (standard deviation). Indices express it forward: India VIX gauges expected near-term swings in NIFTY options. Rising India VIX means traders expect larger moves — typically during stress; falling VIX signals calm. Volatility clustering is well documented: turbulent weeks follow turbulent weeks, and calm follows calm.",
        },
        {
          heading: "Volatility is not the same as risk",
          body: "For a long-term investor, a quoted price bouncing daily is noise if the underlying business compounds steadily; the true risk is permanent loss of capital — buying businesses or funds that never recover. For someone who must sell next month, the same volatility is acute risk, because a temporary dip becomes a permanent loss at the moment of forced selling. Horizon, again, decides.",
        },
        {
          heading: "Living with the swings",
          body: "Over long Indian market history, equity indices have spent significant stretches 20–50% below their peaks and still compounded handsomely for patient holders — the drawdowns were the price of the returns. Practical responses include sizing equity to your tolerance, averaging in through SIPs (Module 5), and pre-committing to a written plan for falls so decisions under stress are made by your calmer self.",
        },
      ],
      facts: [
        { label: "Standard deviation", value: "Statistical width of return swings" },
        { label: "India VIX", value: "Market's expectation of near-term NIFTY volatility" },
        { label: "Clustering", value: "Volatile periods tend to cluster together" },
        { label: "Volatility vs risk", value: "Swings are noise; permanent loss is risk" },
      ],
      example: {
        title: "Same fund, two outcomes",
        body: "A fund falls 35% in a market crash. Investor A, needing cash, sells and locks the loss. Investor B, with five more years of horizon, continues SIPs through the decline and recovers with the market. Volatility was identical; discipline and horizon made the difference.",
      },
      takeaways: [
        "Volatility measures swing width; indices like India VIX express expectations of it.",
        "Swings become risk mainly at the point of forced selling.",
        "Deep drawdowns are a recurring feature, not a malfunction.",
        "Written plans beat willpower during crashes.",
      ],
    },
    {
      slug: "portfolio-diversification",
      title: "Portfolio Diversification",
      difficulty: "Intermediate",
      minutes: 6,
      intro:
        "Diversification is the closest thing investing has to a free lunch — used properly. This lesson explains what it does, what it cannot do, and how correlation decides everything.",
      sections: [
        {
          heading: "Not all eggs, one basket",
          body: "Diversification spreads investments across many companies, sectors and asset types so that no single bad event can sink your finances. It works on arithmetic: if one holding suffers a company-specific shock, the damage is proportional to its weight, not to your entire wealth. Ten holdings each at 10% means one disaster costs at most about a tenth; one holding at 100% means disaster is total.",
        },
        {
          heading: "Correlation is the engine",
          body: "Correlation measures how two assets move together, from +1 (perfectly together) to −1 (opposite). Diversification benefits grow as correlations fall: owning twenty IT services companies is barely diversified — they rise and fall on the same demand cycle — while mixing equities, bonds and gold, whose correlations are lower, cushions genuine shocks. Count of holdings without correlation is decoration, not diversification.",
        },
        {
          heading: "What diversification cannot do",
          body: "It reduces company-specific and sector risk substantially, but it cannot remove market risk: in a broad crash, most correlated assets fall together and even a well-diversified portfolio declines. Over-diversification has costs too — dozens of overlapping funds quietly replicate the same large-cap stocks, adding complexity without adding protection. A thoughtful dozen thoughtfully chosen holdings across sectors and assets usually beats fifty overlapping ones.",
        },
      ],
      facts: [
        { label: "Correlation +1", value: "Assets move together — little diversification" },
        { label: "Correlation near 0", value: "Movements largely independent — real benefit" },
        { label: "Diversifiable risk", value: "Company and sector shocks" },
        { label: "Non-diversifiable risk", value: "Whole-market declines" },
      ],
      example: {
        title: "Fifteen stocks, one bet",
        body: "A portfolio of 15 stocks — all banks, all linked to the same rate cycle and same regulatory news — fell together when banking stress hit. Meanwhile a 10-stock portfolio spread across IT, FMCG, pharma, energy and some bonds fell less. The first portfolio was diverse in name only.",
      },
      takeaways: [
        "Diversification limits damage from any single failure.",
        "Low correlation between holdings is what actually protects you.",
        "It cannot prevent losses in a broad market crash.",
        "Overlap across many funds can fake diversification.",
      ],
    },
    {
      slug: "concentration-risk",
      title: "Concentration Risk",
      difficulty: "Advanced",
      minutes: 5,
      intro:
        "The opposite side of diversification deserves its own lesson: what happens when one position, one sector or one idea dominates a portfolio — and how much concentration is defensible.",
      sections: [
        {
          heading: "When one position can hurt you",
          body: "Concentration risk arises when a single holding or theme is large enough that its failure materially damages your finances. A 40% position in one company means a 60% collapse in that stock — an event entirely plausible in individual equities — costs 24% of the portfolio. History offers no shortage of once-untouchable companies that lost most of their value within a few years.",
        },
        {
          heading: "How concentration creeps in",
          body: "Portfolios rarely start concentrated; they drift that way. A winning stock keeps outperforming until it dwarfs everything else; an employer's stock options accumulate alongside investments in the same company; inherited holdings cluster in one sector. Unless weights are monitored and rebalanced (Module 5), yesterday's diversification quietly becomes today's concentration.",
        },
        {
          heading: "Defensible concentration, managed deliberately",
          body: "Some great investors run concentrated portfolios — but deliberately, with deep research, in businesses they track closely, and with the temperament to hold through drawdowns. For most learners the practical rule is a cap: many prudent guidelines suggest keeping any single stock to a modest share of the portfolio (commonly 5–10%) and avoiding heavy overlap between one's employer, one's largest holding and one's sector bets. Position sizing is risk management in its most direct form.",
        },
      ],
      facts: [
        {
          label: "Concentration risk",
          value: "One holding large enough that its failure is unaffordable",
        },
        { label: "Creep sources", value: "Winners compounding, employer stock, inheritance" },
        {
          label: "Common cap guideline",
          value: "Single stock ≈ 5–10% of portfolio (varies by investor)",
        },
        { label: "Defence", value: "Monitor weights and rebalance deliberately" },
      ],
      example: {
        title: "The drift nobody noticed",
        body: "A ₹10-lakh portfolio starts with 10 stocks at 10% each. One stock triples over four years while others stagnate; it now weighs 25%. Nobody 'decided' to bet a quarter of the portfolio on one company — drift did. Rebalancing would have trimmed the winner and restored the intended risk.",
      },
      takeaways: [
        "Concentration is measured by weight, not by confidence.",
        "Winners and employer stock create concentration silently.",
        "Position caps translate research humility into arithmetic safety.",
        "Deliberate concentration demands unusual insight and temperament.",
      ],
    },
    {
      slug: "liquidity",
      title: "Liquidity",
      difficulty: "Intermediate",
      minutes: 5,
      intro:
        "Liquidity decides whether your investment is an asset or a trap when you need out. This lesson explains what makes an asset liquid and why thin markets demand extra caution.",
      sections: [
        {
          heading: "What liquidity means",
          body: "Liquidity is the ability to convert an asset to cash quickly, at a fair price, without materially moving the price. A large-cap stock with lakhs of daily trades is highly liquid; a small cap with a few hundred trades is not; property sits at the extreme illiquid end with weeks-long transactions and negotiation. Liquidity has three dimensions: speed, cost (the spread) and depth (volume you can trade without impact).",
        },
        {
          heading: "The price of thin markets",
          body: "In thinly traded stocks, ordinary-sized orders can move prices several percent — bid–ask spreads widen, and during market stress, sellers find almost no buyers at any reasonable price. Liquidity reliably evaporates exactly when it is most needed: in crises everyone wants to sell and few want to buy. This is why checking average daily traded volume and value before buying a small cap is as important as checking its fundamentals.",
        },
        {
          heading: "Liquidity planning at the portfolio level",
          body: "Match liquidity to liabilities. Money needed within months belongs in liquid instruments — savings deposits, liquid funds — not in equities that could be 30% down exactly when you must sell. A sensible structure layers liquidity: an emergency fund, then short-term needs, then genuinely long-horizon money that can tolerate illiquidity for higher expected returns. Illiquid assets should be bought only with money you are certain not to need soon.",
        },
      ],
      facts: [
        { label: "Liquid", value: "Fast exit, tight spread, deep volume" },
        { label: "Illiquid", value: "Slow exit, wide spread, thin depth" },
        { label: "Crisis effect", value: "Liquidity disappears when most needed" },
        { label: "Pre-buy check", value: "Average daily volume and traded value" },
      ],
      example: {
        title: "Trying to exit a thin stock",
        body: "A trader holds ₹5 lakh of a stock whose daily traded value is ₹2 lakh. Needing exit during a downturn, he offers his position — but with no standing bids, posting it knocks the price down 6% just by appearing, and full exit takes days. The return he 'earned' on paper met the bill liquidity always collects eventually.",
      },
      takeaways: [
        "Liquidity = speed + cost + depth of exit.",
        "Thinly traded stocks punish large and urgent orders.",
        "Liquidity vanishes precisely in crises.",
        "Match asset liquidity to when you will actually need the money.",
      ],
    },
    {
      slug: "guaranteed-returns-red-flag",
      title: "Why 'Guaranteed' Returns Deserve Suspicion",
      difficulty: "Advanced",
      minutes: 6,
      intro:
        "One sentence can protect more of your money than any indicator: returns above the risk-free rate cannot be guaranteed. This lesson explains why that claim is mathematically suspect and how fraud exploits it.",
      sections: [
        {
          heading: "The risk-free benchmark",
          body: "The only 'guaranteed' instruments in finance are government-backed ones — and they pay the risk-free rate, modest by design, because there is no risk to compensate. Anything promising more must be taking risk somewhere: credit, market, liquidity or counterparty. 'Guaranteed 24% annually' therefore implies either a guaranteed-risk bearer with enormous balance-sheet strength (which no genuine private scheme has) or a false statement. The sentence itself is the diagnostic.",
        },
        {
          heading: "How the promise becomes fraud",
          body: "Ponzi structures pay early investors with later investors' money, sustain the illusion of smooth 'returns' for a while, and collapse when inflows slow — history's examples (from large global schemes to countless Indian deposit scams) share the same anatomy: above-market promised returns, consistent 'profits' regardless of market conditions, vague explanations of strategy, and pressure to reinvest. Regulators like SEBI repeatedly warn that if the return sounds too good to be true, that is not cynicism — it is the base rate.",
        },
        {
          heading: "Practical verification habits",
          body: "Before trusting any scheme: check whether the entity is a SEBI-registered intermediary and whether the product is a regulated instrument; ask precisely where the return comes from and stress the explanation with a down-year scenario; be sceptical of 'assured' returns combined with referral bonuses and urgency. Genuine investing accepts variance; the request for certainty is itself the oldest sales pitch in finance. Education — this curriculum — is your standing defence.",
        },
      ],
      facts: [
        {
          label: "Risk-free rate",
          value: "Paid by government-backed instruments — modest by design",
        },
        { label: "Any higher promise", value: "Must carry risk somewhere, or be false" },
        { label: "Ponzi signature", value: "Smooth high 'returns' irrespective of markets" },
        { label: "First check", value: "SEBI registration of entity and product" },
      ],
      example: {
        title: "The anatomy of one collapse",
        body: "A 'fund' promises 3% monthly, pays on time for two years, and shows glossy offices. When withdrawals exceed inflows, redemptions freeze; investigators find no trading at all. Thousands of investors, many financially literate, had suspended the one question that mattered: what risk, exactly, generates a guaranteed 36%?",
      },
      takeaways: [
        "Only risk-free instruments are guaranteed — and they pay little.",
        "Every higher 'guarantee' hides risk or falsehood.",
        "Smooth above-market returns are the classic Ponzi signature.",
        "Verify registration, strategy and down-year behaviour before trusting.",
      ],
    },
  ],
};
