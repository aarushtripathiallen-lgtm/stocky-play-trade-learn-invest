
import { isFinanceQuestion, refusalFor } from "@/lib/finance-guardrails";

type Lesson = {
  title: string;
  match: RegExp;
  definition: string;
  explanation: string;
  example: string;
  risk: string;
};

export const LESSONS: Lesson[] = [
  {
    title: "P/E Ratio",
    match: /\bp\s*\/\s*e\b|\bpe ratio\b|price.to.earnings/i,
    definition:
      "Price-to-earnings compares a share's price with its earnings per share.",
    explanation:
      "It describes how much investors pay for each unit of annual earnings: P/E = share price ÷ EPS.",
    example:
      "Hypothetical price $100 [🎯 SCENARIO ASSUMPTION] and EPS $5 [🎯 SCENARIO ASSUMPTION] give a P/E of 20x [⚡ CALCULATED].",
    risk:
      "A low P/E is not automatically a bargain. Losses, one-off earnings and sector differences can make comparisons misleading.",
  },
  {
    title: "EPS",
    match: /\beps\b|earnings per share/i,
    definition:
      "Earnings per share is profit attributable to common shareholders divided by the relevant share count.",
    explanation:
      "Diluted EPS also allows for potential additional shares, such as convertible securities. EPS is not the cash paid to each shareholder.",
    example:
      "Hypothetical profit $1,000 [🎯 SCENARIO ASSUMPTION] divided by 100 shares [🎯 SCENARIO ASSUMPTION] gives EPS $10 [⚡ CALCULATED].",
    risk:
      "Buybacks and accounting adjustments can lift EPS even without stronger operating performance.",
  },
  {
    title: "Market Capitalization",
    match: /market cap(?:italization|italisation)?/i,
    definition:
      "Market capitalization is the market value of a company's outstanding shares.",
    explanation:
      "Market cap = share price × outstanding shares. It measures equity value, not the whole business including debt.",
    example:
      "Hypothetical 1 million shares [🎯 SCENARIO ASSUMPTION] priced at $10 [🎯 SCENARIO ASSUMPTION] give a market cap of $10 million [⚡ CALCULATED].",
    risk:
      "Market cap is not cash in the bank, enterprise value or a guarantee of safety.",
  },
  {
    title: "RSI",
    match: /\brsi\b|relative strength index/i,
    definition:
      "The Relative Strength Index is a momentum indicator comparing recent gains with recent losses.",
    explanation:
      "It runs from 0 to 100 [⚡ CALCULATED]. Traders often interpret readings above 70 [🎯 SCENARIO ASSUMPTION] as overbought and below 30 [🎯 SCENARIO ASSUMPTION] as oversold; these are conventions, not predictions.",
    example:
      "An overbought reading can indicate strong upward momentum rather than an imminent reversal.",
    risk:
      "RSI can stay extreme through a strong trend. Never use it as a standalone buy or sell signal.",
  },
  {
    title: "MACD",
    match: /\bmacd\b|moving average convergence/i,
    definition:
      "MACD measures the difference between faster and slower exponential moving averages.",
    explanation:
      "A signal line smooths MACD; the histogram shows MACD minus its signal line.",
    example:
      "When MACD crosses above its signal line, momentum may be improving, but price can still fall.",
    risk:
      "It lags price and often produces false signals in sideways markets.",
  },
  {
    title: "Moving Averages",
    match: /moving averages?|\bsma\b|\bema\b/i,
    definition:
      "A moving average smooths a series of prices to help reveal a trend.",
    explanation:
      "A simple average weights each observation equally; an exponential average gives more weight to recent observations.",
    example:
      "Hypothetical closes $10, $12 and $14 [🎯 SCENARIO ASSUMPTION] have a simple average of $12 [⚡ CALCULATED].",
    risk:
      "Averages lag and crossovers can reverse quickly in choppy markets.",
  },
  {
    title: "CAGR",
    match: /\bcagr\b|compound annual growth/i,
    definition:
      "Compound annual growth rate expresses a total change as an equivalent constant yearly growth rate.",
    explanation:
      "CAGR = (ending value ÷ starting value)^(1 ÷ years) − 1. It smooths the journey, not the risk.",
    example:
      "Hypothetical $100 [🎯 SCENARIO ASSUMPTION] growing to $121 [🎯 SCENARIO ASSUMPTION] over 2 years [🎯 SCENARIO ASSUMPTION] gives CAGR 10% [⚡ CALCULATED].",
    risk:
      "CAGR hides volatility and is not an appropriate measure of returns with irregular deposits or withdrawals.",
  },
  {
    title: "SIP",
    match: /\bsip\b|systematic investment plan/i,
    definition:
      "A systematic investment plan invests a regular amount on a schedule, commonly into a mutual fund.",
    explanation:
      "Regular contributions purchase more units when prices are lower and fewer when prices are higher.",
    example:
      "Hypothetical contribution ₹1,000 [🎯 SCENARIO ASSUMPTION] buys 100 units [⚡ CALCULATED] at ₹10 [🎯 SCENARIO ASSUMPTION], or 50 units [⚡ CALCULATED] at ₹20 [🎯 SCENARIO ASSUMPTION].",
    risk:
      "Regular investing does not guarantee profits or prevent losses. Fees and the underlying fund's risk still matter.",
  },
  {
    title: "Bull Markets",
    match: /bull(?:ish)?\s+markets?/i,
    definition:
      "A bull market describes a sustained period of broadly rising market prices.",
    explanation:
      "Improving earnings, confidence or easier financial conditions can support a rise.",
    example:
      "A broad index rising over time while many companies participate is more representative than one stock jumping.",
    risk:
      "Optimism can lead to excessive valuations. A rising market can still experience sharp losses.",
  },
  {
    title: "Bear Markets",
    match: /bear(?:ish)?\s+markets?/i,
    definition:
      "A bear market describes a sustained broad decline in market prices.",
    explanation:
      "Weak earnings, tighter credit or declining confidence can contribute; no single cause applies to every decline.",
    example:
      "A broad index trending downward while many sectors fall illustrates a market-wide decline.",
    risk:
      "Short-term rallies do not necessarily end a bear market. Timing the bottom is uncertain.",
  },
  {
    title: "Diversification",
    match: /diversif/i,
    definition:
      "Diversification spreads investments across assets whose risks are not identical.",
    explanation:
      "Different companies, sectors and asset classes can reduce reliance on one outcome.",
    example:
      "Holding shares across unrelated industries reduces the impact of one company's failure compared with holding only that company.",
    risk:
      "Diversification reduces concentration risk, not all risk. Correlations can rise during a market crisis.",
  },
  {
    title: "Risk Management",
    match: /risk management|manage.{0,15}risk|position siz|stop.loss/i,
    definition:
      "Risk management identifies potential losses and sets boundaries before a trade or investment.",
    explanation:
      "Consider position size, diversification, time horizon, liquidity and how much loss you can tolerate. Avoid excessive leverage.",
    example:
      "A smaller position limits the portfolio impact of an unsuccessful trade; a written plan can discourage emotional decisions.",
    risk:
      "Stop-loss orders can fill at worse prices after a gap. No risk rule eliminates loss or guarantees a return.",
  },
];

/**
 * Identifies Stocky's built-in and live-data fallback responses.
 * The Tutor uses this helper to translate newly generated fallback
 * messages into the currently selected language.
 */
export function isStockyFallbackResponse(text: string): boolean {
  return (
    text.includes("Built-in educational response — Stocky knowledge base") ||
    text.includes(
      "Gemini AI is temporarily unavailable, but Stocky successfully retrieved market data from Yahoo Finance.",
    )
  );
}

export function educationalFallback(
  question: string,
  options: { language?: string; liveAvailable?: boolean } = {},
): string {
  if (!isFinanceQuestion(question)) {
    return refusalFor(options.language);
  }

  const intro =
    "**Built-in educational response — Stocky knowledge base**\n\nThe AI service is temporarily unavailable. Stocky is using its built-in educational material. This response is not a live AI-generated analysis.";

  const liveRequest =
    /current|today|latest|live|now|news|price|fundamentals|sentiment|forecast|predict|target|scenario/i.test(
      question,
    );

  const disclosure = liveRequest
    ? options.liveAvailable
      ? "\n\nLive data was retrieved, but this fallback explains concepts only; it does not analyze current prices, news or company fundamentals."
      : "\n\nVerified live information needed for this request is unavailable. I cannot confirm current prices, news, company fundamentals or market movements."
    : "";

  const lessons = LESSONS.filter((lesson) => lesson.match.test(question));

  if (!lessons.length) {
    return `${intro}${disclosure}\n\nThis question is outside the supported built-in lessons. Please try P/E Ratio, EPS, Market Capitalization, RSI, MACD, Moving Averages, CAGR, SIP, Bull Markets, Bear Markets, Diversification or Risk Management, or return when the AI service is available.`;
  }

  return `${intro}${disclosure}\n\n${lessons
    .map(
      (lesson) =>
        `### ${lesson.title}\n\n**Definition:** ${lesson.definition}\n\n${lesson.explanation}\n\n**Example (illustrative, not live):** ${lesson.example}\n\n**Limitation:** ${lesson.risk}`,
    )
    .join("\n\n")}\n\nFor financial education only, not personalized investment advice.`;
}

export function isFallbackFailure(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;

  const e = error as {
    statusCode?: number;
    name?: string;
    cause?: unknown;
    errors?: unknown[];
  };

  if (typeof e.statusCode === "number") {
    return (
      e.statusCode === 402 ||
      e.statusCode === 408 ||
      e.statusCode === 429 ||
      e.statusCode >= 500
    );
  }

  if (
    e.name === "TimeoutError" ||
    e.name === "TypeError" ||
    e.name === "AI_LoadAPIKeyError"
  ) {
    return true;
  }

  return (
    Boolean(e.cause && isFallbackFailure(e.cause)) ||
    Boolean(e.errors?.some(isFallbackFailure))
  );
}
