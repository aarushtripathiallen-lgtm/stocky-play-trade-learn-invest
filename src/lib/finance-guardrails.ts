export const FINANCE_ONLY_REFUSAL =
  "Sorry, I can only answer questions related to the stock markets, trading, and financial education.";

const FINANCE_TERMS = [
  "stock", "stocks", "share", "shares", "market", "trading", "trade", "invest", "investment",
  "investing", "portfolio", "equity", "equities", "bond", "bonds", "etf", "fund", "funds",
  "economy", "economic", "economics", "inflation", "interest rate", "central bank", "gdp",
  "currency", "forex", "commodity", "commodities", "dividend", "earnings", "revenue", "profit",
  "valuation", "p/e", "pe ratio", "rsi", "macd", "chart", "technical analysis", "fundamental",
  "risk", "return", "capital", "asset", "liability", "balance sheet", "cash flow", "broker",
  "exchange", "index", "nasdaq", "nyse", "nifty", "sensex", "financial", "finance", "money",
  "saving", "savings", "budget", "tax", "retirement", "mutual fund", "ipo", "short selling",
  "option", "options", "futures", "crypto", "bitcoin", "bull", "bear", "recession",
];

export function isFinanceQuestion(value: string) {
  const question = value.toLocaleLowerCase().replace(/[^a-z0-9₹$%/\s.-]/g, " ");
  return FINANCE_TERMS.some((term) => question.includes(term));
}