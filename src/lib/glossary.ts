import { getLessonBySlug, type Lesson } from "@/lib/learn/curriculum";

export const GLOSSARY_CATEGORIES = [
  "Stock Market Fundamentals",
  "Fundamental Analysis",
  "Technical Analysis",
  "Investment and Portfolio Management",
  "Trading Terminology",
  "Financial Markets and Instruments",
] as const;

export type GlossaryCategory = (typeof GLOSSARY_CATEGORIES)[number];

export type GlossaryEntry = {
  slug: string;
  term: string;
  category: GlossaryCategory;
  definition: string;
  explanation: string;
  example: string;
  importance: string;
  relatedTerms: string[];
  keywords: string[];
  formula?: string;
};

type EntryContent = Omit<GlossaryEntry, "slug" | "category">;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function group(category: GlossaryCategory, entries: EntryContent[]): GlossaryEntry[] {
  return entries.map((entry) => ({ ...entry, slug: slugify(entry.term), category }));
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  ...group("Stock Market Fundamentals", [
    {
      term: "Stock",
      definition: "A stock represents an ownership interest in a company.",
      explanation:
        "Owning stock makes you a shareholder. The value of that ownership can rise or fall, and some companies also distribute part of their profits to shareholders.",
      example:
        "Illustrative: owning 10 shares of a company means you own a small fraction of that company, not a fixed amount of its future profit.",
      importance:
        "It is the basic unit investors buy when they invest directly in a listed company.",
      relatedTerms: ["Share", "Equity", "Stock Exchange"],
      keywords: ["ownership", "company", "shares", "security"],
    },
    {
      term: "Share",
      definition: "A share is one unit of ownership in a company.",
      explanation:
        "Companies divide their ownership into units called shares. The number of shares you hold helps determine your proportional ownership and, where applicable, voting rights.",
      example:
        "Illustrative: if a company has 1,000 shares and you own 10, you hold 1% of its shares.",
      importance:
        "Share count is used to describe ownership, calculate earnings per share and understand the size of a holding.",
      relatedTerms: ["Stock", "Equity", "Market Capitalization"],
      keywords: ["ownership unit", "shareholder", "holding", "stock"],
    },
    {
      term: "Equity",
      definition:
        "Equity is an ownership claim in a business; in a balance sheet, it is assets minus liabilities.",
      explanation:
        "For an investor, equity commonly means company shares. For a company, shareholders' equity is the residual value after obligations are deducted from assets.",
      example:
        "Illustrative: assets of ₹50 lakh minus liabilities of ₹20 lakh leave ₹30 lakh of book equity.",
      importance:
        "The meaning changes with context, so distinguishing share ownership from balance-sheet equity helps avoid confusion.",
      relatedTerms: ["Share", "Book Value", "Stock"],
      keywords: ["ownership", "net assets", "shareholders equity", "residual"],
    },
    {
      term: "Stock Exchange",
      definition:
        "A stock exchange is a regulated marketplace where eligible securities are listed and traded.",
      explanation:
        "Exchanges provide rules, trading infrastructure and public price information. Brokers connect investors to exchange markets.",
      example:
        "Illustrative: a buyer and seller can trade a listed company's shares through an exchange order book.",
      importance:
        "Exchange rules and infrastructure support orderly trading and transparent price discovery.",
      relatedTerms: ["NSE", "BSE", "Secondary Market"],
      keywords: ["marketplace", "listing", "trading venue", "order book"],
    },
    {
      term: "IPO",
      definition:
        "An initial public offering is a company's first public sale of shares to investors.",
      explanation:
        "A private company may offer shares to the public and seek a stock-exchange listing. The offer price and allotment process are set out in offer documents.",
      example:
        "Illustrative: a company offers new shares at ₹100 each; applicants may receive fewer shares than they requested.",
      importance:
        "An IPO introduces a company to public-market investing, but the offer price does not guarantee future performance.",
      relatedTerms: ["IPO Subscription", "Stock Exchange", "Secondary Market"],
      keywords: ["initial public offering", "new issue", "listing", "primary market"],
    },
    {
      term: "Secondary Market",
      definition:
        "The secondary market is where investors trade securities with one another after issuance.",
      explanation:
        "Most everyday exchange trading happens in this market. The company whose shares are changing hands is generally not the direct counterparty to each trade.",
      example:
        "Illustrative: after an IPO, an investor selling listed shares to another investor is a secondary-market transaction.",
      importance:
        "It gives investors a way to buy or sell existing holdings and helps establish market prices.",
      relatedTerms: ["Stock Exchange", "IPO", "Liquidity"],
      keywords: ["resale", "exchange trading", "existing shares", "market"],
    },
    {
      term: "Bull Market",
      definition:
        "A bull market is a sustained period of broadly rising prices or optimistic market conditions.",
      explanation:
        "The phrase describes a general market trend, not a guarantee that every share will rise. Definitions of the exact threshold and duration can vary.",
      example:
        "Illustrative: if a broad index rises over an extended period amid improving investor confidence, commentators may call it a bull market.",
      importance:
        "Recognising a broad trend can provide context, but it should not replace company research or risk planning.",
      relatedTerms: ["Bear Market", "Volatility", "Market Capitalization"],
      keywords: ["rising market", "optimism", "uptrend", "market cycle"],
    },
    {
      term: "Bear Market",
      definition:
        "A bear market is a sustained period of broadly falling prices or pessimistic market conditions.",
      explanation:
        "It refers to a market-wide environment, not necessarily a permanent decline. Individual assets can move differently from the broader market.",
      example:
        "Illustrative: a broad index falling significantly over a prolonged period may be described as a bear market.",
      importance:
        "It highlights the possibility of extended losses and the value of understanding risk and time horizon.",
      relatedTerms: ["Bull Market", "Volatility", "Risk Tolerance"],
      keywords: ["falling market", "downtrend", "pessimism", "market cycle"],
    },
    {
      term: "Market Capitalization",
      definition:
        "Market capitalization is a company's current share price multiplied by its outstanding shares.",
      explanation:
        "It estimates the market value of a company's equity. It is not the same as the company's cash, total assets or enterprise value.",
      example:
        "Illustrative: 10 crore shares at ₹50 each imply a market capitalization of ₹500 crore.",
      importance:
        "It helps compare company size and is used in index construction and some investment classifications.",
      relatedTerms: ["Share", "Stock", "NIFTY 50"],
      keywords: ["market cap", "company size", "outstanding shares", "equity value"],
      formula: "Market capitalization = share price × outstanding shares",
    },
    {
      term: "Liquidity",
      definition:
        "Liquidity describes how easily an asset can be bought or sold without a large price impact.",
      explanation:
        "A liquid market usually has many willing buyers and sellers and relatively narrow bid–ask spreads. Liquidity can change quickly during stress.",
      example:
        "Illustrative: a frequently traded share with many buyers and sellers may be easier to sell promptly than a thinly traded share.",
      importance:
        "Lower liquidity can increase transaction costs and make it harder to exit at an expected price.",
      relatedTerms: ["Trading Volume", "Bid Price", "Ask Price", "Spread"],
      keywords: ["market depth", "ease of trading", "buyers", "sellers"],
    },
  ]),
  ...group("Fundamental Analysis", [
    {
      term: "EPS",
      definition:
        "Earnings per share (EPS) is a company's profit attributable to each ordinary share over a reporting period.",
      explanation:
        "EPS turns company profit into a per-share figure. Basic and diluted EPS can differ because diluted EPS considers potential shares such as employee options.",
      example:
        "Illustrative: ₹100 crore of attributable profit and 10 crore weighted-average shares give basic EPS of ₹10.",
      importance:
        "EPS is used in valuation ratios and to track per-share profitability, but it should be checked alongside cash flow and share dilution.",
      relatedTerms: ["P/E Ratio", "Net Profit", "Book Value"],
      keywords: ["earnings per share", "profit per share", "diluted earnings"],
      formula: "EPS = profit attributable to ordinary shareholders ÷ weighted-average shares",
    },
    {
      term: "P/E Ratio",
      definition:
        "The price-to-earnings ratio compares a share's market price with its earnings per share.",
      explanation:
        "It describes how much market price corresponds to each unit of reported earnings. A high or low ratio alone does not determine whether a share is fairly valued.",
      example: "Illustrative: a ₹200 share price and ₹10 annual EPS give a P/E ratio of 20.",
      importance:
        "Investors use it to compare valuation, while also considering growth, risks, accounting quality and industry differences.",
      relatedTerms: ["EPS", "P/B Ratio", "CAGR"],
      keywords: ["price earnings", "valuation multiple", "earnings multiple", "PE"],
      formula: "P/E ratio = market price per share ÷ earnings per share",
    },
    {
      term: "P/B Ratio",
      definition:
        "The price-to-book ratio compares a company's market value per share with its book value per share.",
      explanation:
        "Book value comes from accounting equity. The ratio can be less informative for businesses whose value mainly comes from intangible assets not fully represented on the balance sheet.",
      example:
        "Illustrative: a ₹120 share price and ₹60 book value per share give a P/B ratio of 2.",
      importance:
        "It offers one way to compare market valuation with recorded net assets, especially for some asset-heavy businesses.",
      relatedTerms: ["Book Value", "Equity", "ROE"],
      keywords: ["price to book", "valuation", "net assets", "PB"],
      formula: "P/B ratio = market price per share ÷ book value per share",
    },
    {
      term: "ROE",
      definition:
        "Return on equity (ROE) measures net profit relative to average shareholders' equity.",
      explanation:
        "ROE indicates how much accounting profit a company generated from shareholders' book equity. Debt, one-off gains and buybacks can affect it.",
      example:
        "Illustrative: ₹12 crore net profit on average equity of ₹100 crore is an ROE of 12%.",
      importance:
        "It helps evaluate profitability of equity, but should be compared over time and with companies in similar industries.",
      relatedTerms: ["Net Profit", "Book Value", "ROCE"],
      keywords: ["return on shareholders equity", "profitability", "equity returns"],
      formula: "ROE = net profit ÷ average shareholders' equity × 100%",
    },
    {
      term: "ROCE",
      definition:
        "Return on capital employed (ROCE) measures operating profit relative to the capital used in a business.",
      explanation:
        "It considers both equity and debt financing, offering a view of how efficiently a company uses long-term capital. Calculation conventions can vary.",
      example:
        "Illustrative: ₹20 crore operating profit on ₹200 crore capital employed is a ROCE of 10%.",
      importance:
        "It can help compare operating efficiency, especially across businesses with different financing mixes.",
      relatedTerms: ["EBITDA", "ROE", "Revenue"],
      keywords: ["return on capital employed", "capital efficiency", "operating return"],
      formula: "A common form: ROCE = EBIT ÷ capital employed × 100%",
    },
    {
      term: "EBITDA",
      definition: "EBITDA is earnings before interest, taxes, depreciation and amortization.",
      explanation:
        "It is a measure of operating performance before financing, tax and certain non-cash expenses. It is not the same as cash flow or net profit.",
      example:
        "Illustrative: ₹30 crore EBIT plus ₹5 crore depreciation and amortization gives EBITDA of ₹35 crore.",
      importance:
        "It helps compare operating performance, but omitting important costs means it should not be viewed alone.",
      relatedTerms: ["Revenue", "Net Profit", "ROCE"],
      keywords: ["operating earnings", "before interest taxes depreciation amortization", "EBIT"],
      formula: "EBITDA = EBIT + depreciation + amortization",
    },
    {
      term: "Revenue",
      definition:
        "Revenue is income a business earns from its ordinary activities before expenses are deducted.",
      explanation:
        "Revenue is often called sales or turnover. It does not show whether a company is profitable or has collected the cash yet.",
      example:
        "Illustrative: selling 1,000 units at ₹500 each produces ₹5 lakh of revenue before returns and other adjustments.",
      importance:
        "Revenue trends provide context for business scale and growth, while margins and cash flow show more about quality.",
      relatedTerms: ["Net Profit", "EBITDA", "EPS"],
      keywords: ["sales", "turnover", "top line", "income"],
    },
    {
      term: "Net Profit",
      definition:
        "Net profit is the income remaining after a company's recognised expenses, interest and taxes are deducted from revenue.",
      explanation:
        "It is an accounting result for a stated period. Non-recurring items and accounting policies can affect comparisons between periods.",
      example:
        "Illustrative: ₹100 crore revenue less ₹88 crore in recognised costs and taxes leaves ₹12 crore net profit.",
      importance:
        "Net profit is a core measure of reported profitability and is used in EPS calculations.",
      relatedTerms: ["Revenue", "EPS", "ROE"],
      keywords: ["bottom line", "profit after tax", "earnings", "PAT"],
    },
    {
      term: "Dividend",
      definition:
        "A dividend is a distribution of a company's value to eligible shareholders, commonly paid in cash.",
      explanation:
        "A board may declare dividends subject to applicable rules and company circumstances. A dividend is not guaranteed and can be changed or omitted.",
      example:
        "Illustrative: a declared ₹2 per-share dividend on 100 eligible shares would total ₹200 before applicable taxes.",
      importance:
        "Dividends can contribute to investment returns, but should be assessed alongside the company's reinvestment needs and financial health.",
      relatedTerms: ["Stock", "Net Profit", "Investment Horizon"],
      keywords: ["payout", "distribution", "cash dividend", "shareholder return"],
    },
    {
      term: "Book Value",
      definition:
        "Book value is the accounting value of a company's assets minus its liabilities; per-share book value divides equity by shares.",
      explanation:
        "It is based on reported accounts and may differ substantially from what assets could sell for or what the business is worth in the market.",
      example:
        "Illustrative: ₹300 crore book equity across 10 crore shares equals book value of ₹30 per share.",
      importance:
        "It helps interpret the P/B ratio and balance-sheet equity, but does not represent a guaranteed liquidation value.",
      relatedTerms: ["P/B Ratio", "Equity", "ROE"],
      keywords: ["net asset value", "accounting equity", "balance sheet", "book value per share"],
      formula: "Book value per share = shareholders' equity ÷ outstanding shares",
    },
  ]),
  ...group("Technical Analysis", [
    {
      term: "Candlestick",
      definition:
        "A candlestick is a chart symbol showing an asset's open, high, low and close prices for a time interval.",
      explanation:
        "Its body compares opening and closing prices, while its wicks show the interval's extremes. Candlesticks summarise price action, not the reason behind it.",
      example:
        "Illustrative: a daily candle opening at ₹100 and closing at ₹105 has a rising body, with wicks marking that day's high and low.",
      importance:
        "Candlestick charts make price movement easy to scan, but patterns are not reliable predictions on their own.",
      relatedTerms: ["OHLC", "Trading Volume", "Support"],
      keywords: ["candle chart", "price chart", "wick", "body"],
    },
    {
      term: "OHLC",
      definition:
        "OHLC stands for open, high, low and close: four prices recorded for a chosen period.",
      explanation:
        "These values summarise the first, highest, lowest and final traded prices in that interval. A chart interval might be a minute, day or week.",
      example:
        "Illustrative: a session with O ₹100, H ₹108, L ₹98 and C ₹104 has an OHLC range of ₹98–₹108.",
      importance: "OHLC data is the foundation for many price charts and technical indicators.",
      relatedTerms: ["Candlestick", "Trading Volume", "Moving Average"],
      keywords: ["open high low close", "price data", "bar chart"],
    },
    {
      term: "Trading Volume",
      definition: "Trading volume is the number of units traded during a specified period.",
      explanation:
        "Volume provides context about trading activity. A high volume reading does not by itself indicate whether activity is informed or whether a move will continue.",
      example:
        "Illustrative: if 50,000 shares change hands during a day, the daily volume is 50,000 shares.",
      importance:
        "Volume can help traders assess participation and liquidity alongside price changes.",
      relatedTerms: ["Liquidity", "Candlestick", "Volatility"],
      keywords: ["shares traded", "turnover", "market activity", "participation"],
    },
    {
      term: "Moving Average",
      definition:
        "A moving average smooths price data by calculating an average over a rolling number of observations.",
      explanation:
        "As each new observation arrives, the oldest one may leave the calculation window. It reduces short-term noise but necessarily reacts after prices move.",
      example:
        "Illustrative: a 5-day moving average is the average of the latest five daily closing prices, recalculated each day.",
      importance:
        "It helps visualise trends and is often used as a reference, not as a guaranteed buy or sell signal.",
      relatedTerms: ["SMA", "EMA", "Support"],
      keywords: ["trend indicator", "rolling average", "price smoothing"],
    },
    {
      term: "SMA",
      definition:
        "A simple moving average (SMA) is the arithmetic mean of prices over a selected number of periods.",
      explanation:
        "Each observation in the window receives equal weight. A longer window usually changes more slowly than a shorter one.",
      example: "Illustrative: closes of ₹10, ₹11 and ₹12 produce a 3-period SMA of ₹11.",
      importance:
        "Knowing its equal-weight method helps distinguish it from an EMA and interpret chart settings.",
      relatedTerms: ["Moving Average", "EMA", "Candlestick"],
      keywords: ["simple moving average", "equal weight", "technical indicator"],
      formula: "SMA = sum of prices in the period ÷ number of observations",
    },
    {
      term: "EMA",
      definition:
        "An exponential moving average (EMA) gives more weight to recent prices than to older prices.",
      explanation:
        "This weighting makes an EMA respond more quickly to new prices than an SMA with the same nominal period, while still lagging price action.",
      example:
        "Illustrative: after a sharp price change, a 20-period EMA will generally adjust sooner than a 20-period SMA.",
      importance:
        "It is commonly used in trend indicators, so understanding its weighting helps interpret chart signals.",
      relatedTerms: ["Moving Average", "SMA", "MACD"],
      keywords: ["exponential moving average", "recent price weighting", "technical indicator"],
    },
    {
      term: "RSI",
      definition:
        "The relative strength index (RSI) is a momentum indicator that compares recent upward and downward price changes.",
      explanation:
        "RSI is commonly displayed on a 0–100 scale. Conventional reference levels such as 70 and 30 are not automatic sell or buy signals, and markets can remain extreme.",
      example:
        "Illustrative: an RSI reading near 75 may prompt a trader to investigate strong recent upward momentum, not assume a reversal.",
      importance:
        "It offers a consistent way to inspect momentum, while requiring context and risk controls.",
      relatedTerms: ["MACD", "Volatility", "Moving Average"],
      keywords: ["relative strength index", "momentum", "overbought", "oversold"],
    },
    {
      term: "MACD",
      definition:
        "MACD is a trend and momentum indicator built from the difference between two exponential moving averages.",
      explanation:
        "The indicator commonly includes a signal line and histogram. Settings affect its behaviour, and crossovers can produce false signals in choppy markets.",
      example:
        "Illustrative: a MACD line crossing above its signal line is sometimes read as improving momentum, subject to confirmation and risk limits.",
      importance:
        "It helps learners study trend and momentum together rather than relying on a price chart alone.",
      relatedTerms: ["EMA", "RSI", "Moving Average"],
      keywords: ["moving average convergence divergence", "signal line", "histogram", "momentum"],
    },
    {
      term: "Support",
      definition:
        "Support is a price area where buying interest has previously slowed or interrupted a decline.",
      explanation:
        "Support is a chart interpretation, not a firm floor. It can fail, and the price may move through it when conditions change.",
      example:
        "Illustrative: if a share has repeatedly found buyers around ₹100, a chart reader may watch ₹100 as a possible support area.",
      importance:
        "It helps traders plan scenarios and identify where an assumption may be invalidated.",
      relatedTerms: ["Resistance", "Candlestick", "Stop-Loss"],
      keywords: ["price floor", "demand zone", "technical level"],
    },
    {
      term: "Resistance",
      definition:
        "Resistance is a price area where selling interest has previously slowed or interrupted a rise.",
      explanation:
        "It is a potential obstacle rather than a guaranteed ceiling. A price can break above resistance or reverse before reaching it.",
      example:
        "Illustrative: repeated pullbacks near ₹150 may lead a chart reader to watch ₹150 as a possible resistance area.",
      importance:
        "It helps frame possible price scenarios but should not be treated as a forecast.",
      relatedTerms: ["Support", "Candlestick", "Stop-Loss"],
      keywords: ["price ceiling", "supply zone", "technical level"],
    },
  ]),
  ...group("Investment and Portfolio Management", [
    {
      term: "Portfolio",
      definition:
        "A portfolio is the collection of investments held by an individual or institution.",
      explanation:
        "It may contain shares, funds, bonds and cash. Its overall outcome depends on the mix, position sizes, costs and market movements.",
      example:
        "Illustrative: a portfolio could hold shares in several companies, an index fund and a cash reserve.",
      importance:
        "Looking at the portfolio as a whole helps reveal concentration and overall risk that a single holding cannot show.",
      relatedTerms: ["Diversification", "Asset Allocation", "Risk Tolerance"],
      keywords: ["holdings", "investments", "basket", "portfolio management"],
    },
    {
      term: "Diversification",
      definition:
        "Diversification means spreading investments across assets that do not all respond identically to the same events.",
      explanation:
        "It can reduce the effect of a problem in one holding, but cannot eliminate market-wide risk or guarantee a profit.",
      example:
        "Illustrative: holding companies from different industries is generally more diversified than holding only one company's shares.",
      importance:
        "It is a core way to manage concentration risk and build a portfolio aligned with one's goals.",
      relatedTerms: ["Portfolio", "Asset Allocation", "Risk Tolerance"],
      keywords: ["spread risk", "concentration", "portfolio balance"],
    },
    {
      term: "Asset Allocation",
      definition:
        "Asset allocation is how a portfolio is divided among broad asset types, such as equities, bonds and cash.",
      explanation:
        "An allocation reflects goals, time horizon, liquidity needs and ability to tolerate loss. It may be reviewed as circumstances change.",
      example:
        "Illustrative: a portfolio split between equity funds and bonds has a different risk profile from one invested entirely in equities.",
      importance:
        "The mix of asset classes strongly influences how a portfolio may behave in different market conditions.",
      relatedTerms: ["Portfolio", "Diversification", "Investment Horizon"],
      keywords: ["asset mix", "portfolio weights", "equities", "bonds"],
    },
    {
      term: "Risk Tolerance",
      definition:
        "Risk tolerance is an investor's willingness and ability to endure uncertainty and potential losses.",
      explanation:
        "Emotional comfort is only part of it; financial capacity, essential expenses and time to recover also matter.",
      example:
        "Illustrative: someone who needs a sum next month may have less capacity for share-price swings than someone investing for a distant goal.",
      importance:
        "A mismatch can lead to panic selling or taking more risk than one's circumstances allow.",
      relatedTerms: ["Portfolio", "Diversification", "Investment Horizon"],
      keywords: ["risk appetite", "loss capacity", "uncertainty", "investor profile"],
    },
    {
      term: "CAGR",
      definition:
        "Compound annual growth rate (CAGR) is the constant annual rate that connects an investment's starting and ending values over a period.",
      explanation:
        "It summarises a multi-year result as a smoothed rate; actual yearly returns may have varied substantially. It does not describe risk or the path taken.",
      example: "Illustrative: ₹100 growing to ₹121 over two years has a CAGR of 10% per year.",
      importance:
        "CAGR helps compare growth across periods, but should be considered with volatility and cash flows.",
      relatedTerms: ["Compounding", "Investment Horizon", "Capital Gains"],
      keywords: ["annualized growth", "compound annual growth rate", "returns"],
      formula: "CAGR = (ending value ÷ starting value)^(1 ÷ years) − 1",
    },
    {
      term: "SIP",
      definition:
        "A systematic investment plan (SIP) is a method of investing a fixed amount at regular intervals, commonly into a mutual fund.",
      explanation:
        "An SIP automates contributions; it does not guarantee a profit or protect against market losses. Each instalment buys units at that date's applicable price.",
      example:
        "Illustrative: investing ₹1,000 each month buys more units when the unit price is lower and fewer when it is higher.",
      importance:
        "Regular contributions can support a saving habit and spread purchase dates, while returns remain uncertain.",
      relatedTerms: ["Mutual Fund", "Compounding", "Investment Horizon"],
      keywords: ["systematic investment plan", "monthly investing", "regular contributions"],
    },
    {
      term: "Compounding",
      definition:
        "Compounding occurs when returns remain invested and can themselves generate future returns.",
      explanation:
        "Growth builds on the accumulated amount over time. The result depends on the return actually earned, fees, taxes and the time invested.",
      example:
        "Illustrative: ₹1,000 earning 10% becomes ₹1,100; if that full amount remains invested, later returns are calculated on ₹1,100.",
      importance:
        "It explains why time and reinvestment can matter, without implying a particular return is assured.",
      relatedTerms: ["CAGR", "SIP", "Investment Horizon"],
      keywords: ["returns on returns", "reinvesting", "growth over time"],
    },
    {
      term: "Investment Horizon",
      definition:
        "Investment horizon is the length of time an investor expects to keep money invested before needing it.",
      explanation:
        "A longer horizon may allow more time to recover from some downturns, but it does not remove risk or make unsuitable investments appropriate.",
      example:
        "Illustrative: money reserved for a near-term tuition payment has a shorter horizon than savings intended for retirement decades away.",
      importance:
        "Horizon helps shape liquidity needs, asset allocation and exposure to price volatility.",
      relatedTerms: ["Risk Tolerance", "Asset Allocation", "Compounding"],
      keywords: ["time horizon", "investment goal", "liquidity needs"],
    },
    {
      term: "Capital Gains",
      definition:
        "A capital gain is the increase between an asset's sale proceeds and its relevant purchase cost, before applicable adjustments and taxes.",
      explanation:
        "A gain is generally realised when an asset is sold for more than its cost. Tax treatment depends on jurisdiction, asset type and holding period.",
      example:
        "Illustrative: buying a share for ₹100 and later selling for ₹130 gives a simple pre-cost gain of ₹30 per share.",
      importance:
        "It helps distinguish investment return from income such as interest or dividends and reminds investors to account for costs and taxes.",
      relatedTerms: ["Unrealised Profit and Loss", "Portfolio", "Investment Horizon"],
      keywords: ["realized gain", "sale profit", "capital appreciation", "tax"],
    },
    {
      term: "Unrealised Profit and Loss",
      definition:
        "Unrealised profit or loss is the gain or decline in value of an asset that is still held and has not been sold.",
      explanation:
        "It is based on a current or selected valuation and can change as prices move. A displayed unrealised figure may exclude costs and taxes.",
      example:
        "Illustrative: shares bought for ₹1,000 and currently valued at ₹1,100 show ₹100 unrealised profit before costs, while still held.",
      importance:
        "It separates paper gains or losses from results locked in by a sale and helps track portfolio value honestly.",
      relatedTerms: ["Capital Gains", "Portfolio", "Market Order"],
      keywords: ["paper profit", "mark to market", "open profit", "open loss"],
    },
  ]),
  ...group("Trading Terminology", [
    {
      term: "Market Order",
      definition:
        "A market order instructs a broker to buy or sell promptly at the best available prices.",
      explanation:
        "Execution is prioritised, but the final price is not guaranteed and may differ from the displayed quote, particularly in fast or illiquid markets.",
      example:
        "Illustrative: a market buy for 10 shares may execute across available sell prices if one price does not have enough quantity.",
      importance:
        "Understanding price uncertainty helps prevent confusion between a quote and an actual execution price.",
      relatedTerms: ["Limit Order", "Bid Price", "Ask Price", "Liquidity"],
      keywords: ["immediate order", "best available price", "execution"],
    },
    {
      term: "Limit Order",
      definition:
        "A limit order sets the maximum price a buyer will pay or the minimum price a seller will accept.",
      explanation:
        "It offers price control but may not execute if the market does not reach the limit. Execution is never guaranteed merely because an order is placed.",
      example:
        "Illustrative: a buy limit at ₹100 will not intentionally pay more than ₹100, but it may remain unfilled.",
      importance:
        "It helps traders express a price condition and understand the trade-off between price control and execution.",
      relatedTerms: ["Market Order", "Bid Price", "Ask Price"],
      keywords: ["price limit", "order type", "unfilled order"],
    },
    {
      term: "Stop-Loss",
      definition:
        "A stop-loss is an instruction or risk-management level intended to limit losses if a position moves against a trader.",
      explanation:
        "When a stop is triggered, the resulting order's execution price may differ from the stop level, especially during gaps or rapid moves. A stop does not eliminate risk.",
      example:
        "Illustrative: a trader holding at ₹100 might set a stop trigger at ₹90, but the sale could execute below ₹90 in a fast-moving market.",
      importance:
        "It makes an exit plan explicit while highlighting that losses can exceed the amount expected.",
      relatedTerms: ["Market Order", "Support", "Volatility"],
      keywords: ["stop order", "risk limit", "exit level", "stop loss"],
    },
    {
      term: "Bid Price",
      definition: "The bid price is the highest price a buyer is currently offering for an asset.",
      explanation:
        "A quoted bid may apply only to a limited quantity and can change quickly. The best bid is not necessarily the price at which a large order can sell in full.",
      example:
        "Illustrative: if the best bid is ₹99.50, a seller using a market order may receive around that price for available quantity, subject to movement.",
      importance:
        "It is one side of a quote and helps explain expected selling prices and the bid–ask spread.",
      relatedTerms: ["Ask Price", "Spread", "Market Order"],
      keywords: ["buy quote", "buyer offer", "order book"],
    },
    {
      term: "Ask Price",
      definition:
        "The ask price is the lowest price a seller is currently willing to accept for an asset.",
      explanation:
        "A quoted ask may cover only a limited quantity and can move before an order executes. It is also called the offer price.",
      example:
        "Illustrative: if the best ask is ₹100, a buyer seeking an immediate fill may pay around ₹100 for available quantity, subject to movement.",
      importance:
        "It is the other side of a quote and is used with the bid to understand trading costs.",
      relatedTerms: ["Bid Price", "Spread", "Market Order"],
      keywords: ["offer price", "sell quote", "order book"],
    },
    {
      term: "Spread",
      definition:
        "The bid–ask spread is the difference between the best ask price and the best bid price.",
      explanation:
        "The spread is one visible trading cost and often varies with liquidity, volatility and market conditions.",
      example: "Illustrative: a ₹101 ask and ₹100 bid create a ₹1 spread per share at that moment.",
      importance:
        "A wide spread can make entering and exiting positions more costly, particularly for less liquid assets.",
      relatedTerms: ["Bid Price", "Ask Price", "Liquidity"],
      keywords: ["bid ask spread", "transaction cost", "quote difference"],
      formula: "Spread = best ask price − best bid price",
    },
    {
      term: "Volatility",
      definition:
        "Volatility describes how much and how quickly an asset's price varies over time.",
      explanation:
        "It is often estimated using the dispersion of returns. Higher volatility means a wider range of possible outcomes, not a prediction of direction.",
      example:
        "Illustrative: a share that frequently moves several percent in a day is more volatile than one whose daily changes are usually small.",
      importance:
        "It helps investors consider uncertainty, position size and whether an asset fits their risk capacity.",
      relatedTerms: ["Risk Tolerance", "Trading Volume", "Stop-Loss"],
      keywords: ["price swings", "uncertainty", "standard deviation", "market risk"],
    },
    {
      term: "Intraday Trading",
      definition:
        "Intraday trading means opening and closing a trade within the same trading session.",
      explanation:
        "It can involve rapid price moves, leverage and transaction costs. Rules, settlement and broker requirements vary by market and product.",
      example:
        "Illustrative: buying a share during a session and selling it before that session ends is an intraday trade.",
      importance:
        "The term signals a short holding period with distinct costs and risks; it is not inherently safer because a position closes that day.",
      relatedTerms: ["Delivery Trading", "Market Order", "Volatility"],
      keywords: ["day trading", "same day", "short-term trade"],
    },
    {
      term: "Delivery Trading",
      definition:
        "Delivery trading is a purchase or sale where the securities are carried into the applicable settlement process rather than closed as an intraday position.",
      explanation:
        "The exact settlement process and timing depend on the market and product. Holding a share after purchase exposes the investor to ongoing price risk.",
      example:
        "Illustrative: buying shares and retaining them beyond the trading session for settlement into a demat account is commonly called delivery trading in India.",
      importance:
        "It distinguishes a held investment position from an intraday trade and helps learners understand settlement and holding risk.",
      relatedTerms: ["Intraday Trading", "Demat Account", "Market Order"],
      keywords: ["delivery based", "settlement", "holding shares", "cash market"],
    },
    {
      term: "Circuit Breaker",
      definition:
        "A circuit breaker is a market control that pauses or limits trading after specified price movements or other triggers.",
      explanation:
        "The thresholds, duration and scope depend on exchange rules. A pause is designed to manage disorderly conditions, not to guarantee a stable price.",
      example:
        "Illustrative: if an index reaches an exchange-defined movement threshold, trading in affected securities or the market may be paused.",
      importance:
        "It helps explain why trading can stop temporarily during sharp moves and why orders may not execute as expected.",
      relatedTerms: ["Volatility", "Stock Exchange", "Liquidity"],
      keywords: ["trading halt", "price band", "market pause", "exchange rule"],
    },
  ]),
  ...group("Financial Markets and Instruments", [
    {
      term: "NIFTY 50",
      definition:
        "NIFTY 50 is a benchmark index representing a selected group of large listed companies on India's NSE, under index rules.",
      explanation:
        "The index value is calculated from its constituents and methodology; it is not itself a share that can be bought directly. Investors can use products designed to track it.",
      example:
        "Illustrative: a fund tracking NIFTY 50 aims to follow the index's performance before fees and tracking differences.",
      importance:
        "It is a widely followed reference for parts of the Indian equity market, but does not represent every company or sector.",
      relatedTerms: ["NSE", "Index Fund", "ETF"],
      keywords: ["India index", "benchmark", "large-cap", "Nifty"],
    },
    {
      term: "SENSEX",
      definition:
        "SENSEX is a benchmark stock index associated with BSE and tracks a selected set of listed companies under its methodology.",
      explanation:
        "The index offers a summary of the performance of its constituents, not the entire Indian market. Index composition can change under its rules.",
      example:
        "Illustrative: a SENSEX-linked fund seeks to track the index, subject to fees and tracking error.",
      importance:
        "It is a commonly cited reference for Indian equities and helps frame broad market discussions.",
      relatedTerms: ["BSE", "Index Fund", "NIFTY 50"],
      keywords: ["BSE index", "benchmark", "Indian market", "Sensex"],
    },
    {
      term: "NSE",
      definition:
        "The National Stock Exchange of India (NSE) is a regulated exchange that operates securities markets in India.",
      explanation:
        "It provides trading and market infrastructure for listed securities and publishes indices such as NIFTY 50.",
      example:
        "Illustrative: a listed company's shares may be available for trading on NSE through a registered broker.",
      importance:
        "Knowing the exchange helps identify where a security is listed and which market data or rules apply.",
      relatedTerms: ["Stock Exchange", "NIFTY 50", "Demat Account"],
      keywords: ["National Stock Exchange", "India exchange", "trading venue"],
    },
    {
      term: "BSE",
      definition:
        "BSE Ltd. operates a recognised stock exchange in India and publishes indices including the SENSEX.",
      explanation:
        "It provides a platform and rules for trading eligible listed securities. A company may be listed on one or more exchanges.",
      example:
        "Illustrative: an investor can place an order for a BSE-listed security through a broker that offers access to BSE.",
      importance:
        "Exchange identity matters for listings, quotes, trading rules and index references.",
      relatedTerms: ["Stock Exchange", "SENSEX", "Demat Account"],
      keywords: ["Bombay Stock Exchange", "India exchange", "trading venue"],
    },
    {
      term: "Mutual Fund",
      definition:
        "A mutual fund pools money from investors and invests it according to a stated investment objective.",
      explanation:
        "Investors own units in the fund. A fund manager or index-based strategy manages the pooled assets, and the value can rise or fall.",
      example:
        "Illustrative: many investors contribute to an equity fund that holds a diversified basket of company shares.",
      importance:
        "Funds can provide a structured way to access a basket of securities, while fees, risks and objectives still require review.",
      relatedTerms: ["SIP", "ETF", "Index Fund"],
      keywords: ["pooled investment", "fund units", "asset management"],
    },
    {
      term: "ETF",
      definition:
        "An exchange-traded fund (ETF) is a fund whose units trade on an exchange during market hours.",
      explanation:
        "Many ETFs track an index or asset basket. Their market price can differ slightly from underlying value, and costs, liquidity and tracking should be considered.",
      example:
        "Illustrative: an ETF designed to follow a broad index can be bought or sold on an exchange like a listed security.",
      importance:
        "It combines a pooled investment structure with exchange trading, but is not risk-free or always perfectly aligned with its benchmark.",
      relatedTerms: ["Mutual Fund", "Index Fund", "NIFTY 50"],
      keywords: ["exchange traded fund", "basket", "index tracking", "fund units"],
    },
    {
      term: "Index Fund",
      definition:
        "An index fund is a fund that seeks to track the performance of a specified market index.",
      explanation:
        "It generally holds securities in or in proportions related to the index, subject to its strategy. Fees and tracking differences can cause returns to diverge from the index.",
      example:
        "Illustrative: a NIFTY 50 index fund aims to follow that index rather than select stocks to outperform it.",
      importance:
        "It offers exposure to a benchmark basket, while still carrying market risk and implementation costs.",
      relatedTerms: ["NIFTY 50", "ETF", "Mutual Fund"],
      keywords: ["passive fund", "benchmark tracking", "index investing"],
    },
    {
      term: "Bond",
      definition:
        "A bond is a debt instrument through which an issuer borrows money from investors under stated terms.",
      explanation:
        "Bond terms may include maturity, interest payments and repayment conditions. Credit risk, interest-rate risk and liquidity risk vary by bond.",
      example:
        "Illustrative: an issuer sells a bond with a stated face value and maturity; the investor may receive scheduled interest if the issuer meets its obligations.",
      importance:
        "Bonds can behave differently from shares and may contribute income or diversification, but repayment is not risk-free.",
      relatedTerms: ["Asset Allocation", "Portfolio", "Mutual Fund"],
      keywords: ["debt", "fixed income", "issuer", "coupon", "maturity"],
    },
    {
      term: "IPO Subscription",
      definition:
        "IPO subscription describes the applications received for shares offered in an initial public offering, often compared with shares available.",
      explanation:
        "Subscription figures may be reported by investor categories and can change during the offer period. High demand does not guarantee listing gains or future returns.",
      example:
        "Illustrative: applications for 2 crore shares against 1 crore offered represent 2 times subscription for that stated pool.",
      importance:
        "It indicates application demand, but is only one piece of information and does not establish a company's value.",
      relatedTerms: ["IPO", "Stock Exchange", "Liquidity"],
      keywords: ["oversubscription", "applications", "allotment", "public issue"],
    },
    {
      term: "Demat Account",
      definition:
        "A demat account holds securities electronically rather than as paper certificates.",
      explanation:
        "In India, securities are maintained through depositories and their participants. A demat account is distinct from the bank account used to transfer money.",
      example:
        "Illustrative: after a completed share purchase and settlement, the eligible shares are credited electronically to the investor's demat account.",
      importance:
        "It is part of the infrastructure used to hold and settle many Indian securities investments.",
      relatedTerms: ["Delivery Trading", "NSE", "BSE"],
      keywords: ["dematerialised account", "electronic securities", "depository", "holdings"],
    },
  ]),
];

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function getGlossaryEntryBySlug(slug: string): GlossaryEntry | undefined {
  return GLOSSARY_ENTRIES.find((entry) => entry.slug === slug);
}

export function getRelatedGlossaryEntries(entry: GlossaryEntry): GlossaryEntry[] {
  return entry.relatedTerms
    .map((term) => GLOSSARY_ENTRIES.find((candidate) => candidate.term === term))
    .filter((candidate): candidate is GlossaryEntry => candidate !== undefined);
}

export function filterGlossaryEntries(
  options: {
    query?: string;
    category?: GlossaryCategory | "All categories";
    letter?: string | null;
  } = {},
): GlossaryEntry[] {
  const query = options.query?.trim().toLocaleLowerCase() ?? "";
  const letter = options.letter?.toLocaleUpperCase();
  return GLOSSARY_ENTRIES.filter((entry) => {
    if (
      options.category &&
      options.category !== "All categories" &&
      entry.category !== options.category
    )
      return false;
    if (letter && entry.term[0]?.toLocaleUpperCase() !== letter) return false;
    if (!query) return true;
    const searchable = [
      entry.term,
      entry.category,
      entry.definition,
      entry.explanation,
      entry.example,
      entry.importance,
      ...entry.relatedTerms,
      ...entry.keywords,
    ]
      .join(" ")
      .toLocaleLowerCase();
    return searchable.includes(query);
  }).sort((a, b) => a.term.localeCompare(b.term));
}

export function getGlossaryTermsForModule(moduleId: number): GlossaryEntry[] {
  const category = getGlossaryCategoryForModule(moduleId);
  return category ? filterGlossaryEntries({ category }) : [];
}

export function getGlossaryCategoryForModule(moduleId: number): GlossaryCategory | undefined {
  const categoryByModule: Record<number, GlossaryCategory> = {
    1: "Stock Market Fundamentals",
    2: "Technical Analysis",
    3: "Fundamental Analysis",
    4: "Investment and Portfolio Management",
    5: "Investment and Portfolio Management",
  };
  return categoryByModule[moduleId];
}

const DEFAULT_LESSON_BY_CATEGORY: Record<GlossaryCategory, string> = {
  "Stock Market Fundamentals": "what-is-the-stock-market",
  "Fundamental Analysis": "what-is-fundamental-analysis",
  "Technical Analysis": "candlestick-charts",
  "Investment and Portfolio Management": "what-is-a-portfolio",
  "Trading Terminology": "understanding-stock-prices",
  "Financial Markets and Instruments": "indian-exchanges-nse-bse-nifty-sensex",
};

const LESSON_BY_TERM: Record<string, string> = {
  Stock: "how-stocks-and-shares-work",
  Share: "how-stocks-and-shares-work",
  Equity: "how-stocks-and-shares-work",
  IPO: "how-ipos-work",
  "IPO Subscription": "how-ipos-work",
  "Secondary Market": "primary-vs-secondary-markets",
  "Market Capitalization": "market-capitalization",
  Liquidity: "liquidity",
  EPS: "earnings-per-share",
  "P/E Ratio": "price-to-earnings-ratio",
  "P/B Ratio": "comparing-companies",
  ROE: "comparing-companies",
  ROCE: "comparing-companies",
  EBITDA: "revenue-and-profitability",
  Revenue: "revenue-and-profitability",
  "Net Profit": "revenue-and-profitability",
  Dividend: "comparing-companies",
  "Book Value": "comparing-companies",
  Candlestick: "candlestick-charts",
  OHLC: "ohlc-explained",
  "Trading Volume": "trading-volume",
  "Moving Average": "moving-averages",
  SMA: "moving-averages",
  EMA: "moving-averages",
  RSI: "rsi-and-macd",
  MACD: "rsi-and-macd",
  Support: "trends-support-resistance",
  Resistance: "trends-support-resistance",
  Portfolio: "what-is-a-portfolio",
  Diversification: "portfolio-diversification",
  "Asset Allocation": "asset-allocation",
  "Risk Tolerance": "understanding-investment-risk",
  CAGR: "portfolio-performance",
  SIP: "sip-and-compounding",
  Compounding: "sip-and-compounding",
  "Investment Horizon": "investment-horizon",
  "Capital Gains": "portfolio-performance",
  "Unrealised Profit and Loss": "portfolio-performance",
  "Market Order": "understanding-stock-prices",
  "Limit Order": "understanding-stock-prices",
  "Stop-Loss": "understanding-investment-risk",
  "Bid Price": "understanding-stock-prices",
  "Ask Price": "understanding-stock-prices",
  Spread: "understanding-stock-prices",
  Volatility: "market-volatility",
  "Intraday Trading": "trading-and-demat-accounts",
  "Delivery Trading": "trading-and-demat-accounts",
  "Circuit Breaker": "understanding-stock-prices",
  "NIFTY 50": "indian-exchanges-nse-bse-nifty-sensex",
  SENSEX: "indian-exchanges-nse-bse-nifty-sensex",
  NSE: "indian-exchanges-nse-bse-nifty-sensex",
  BSE: "indian-exchanges-nse-bse-nifty-sensex",
  "Mutual Fund": "asset-allocation",
  ETF: "asset-allocation",
  "Index Fund": "asset-allocation",
  Bond: "asset-allocation",
  "Demat Account": "trading-and-demat-accounts",
};

export function getGlossaryLessonsForEntry(entry: GlossaryEntry): Lesson[] {
  const slug = LESSON_BY_TERM[entry.term] ?? DEFAULT_LESSON_BY_CATEGORY[entry.category];
  const lesson = getLessonBySlug(slug);
  return lesson ? [lesson] : [];
}
