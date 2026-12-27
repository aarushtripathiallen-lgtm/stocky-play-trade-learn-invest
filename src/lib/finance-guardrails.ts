
export const FINANCE_ONLY_REFUSAL =
  "Sorry, I can only answer questions related to the stock markets, trading, and financial education.";

/** Refusal translated for the tutor's supported languages (keys match the language picker). */
export const REFUSALS: Record<string, string> = {
  English: FINANCE_ONLY_REFUSAL,
  हिन्दी:
    "क्षमा करें, मैं केवल शेयर बाज़ार, ट्रेडिंग और वित्तीय शिक्षा से जुड़े प्रश्नों के उत्तर दे सकता हूँ।",
  Español:
    "Lo siento, solo puedo responder preguntas relacionadas con los mercados bursátiles, el trading y la educación financiera.",
  Français:
    "Désolé, je ne peux répondre qu'aux questions liées aux marchés boursiers, au trading et à l'éducation financière.",
  Deutsch:
    "Entschuldigung, ich kann nur Fragen zu Aktienmärkten, Trading und Finanzbildung beantworten.",
  日本語:
    "申し訳ありませんが、株式市場、トレーディング、金融教育に関する質問にのみお答えできます。",
  中文: "抱歉，我只能回答与股票市场、交易和金融教育相关的问题。",
  العربية: "عذرًا، يمكنني فقط الإجابة على الأسئلة المتعلقة بأسواق الأسهم والتداول والتثقيف المالي.",
  Português:
    "Desculpe, só posso responder a perguntas relacionadas aos mercados de ações, trading e educação financeira.",
  Kiswahili:
    "Samahani, ninaweza kujibu maswali yanayohusu masoko ya hisa, biashara ya hisa na elimu ya fedha pekee.",
  বাংলা:
    "দুঃখিত, আমি শুধুমাত্র শেয়ার বাজার, ট্রেডিং এবং আর্থিক শিক্ষা সম্পর্কিত প্রশ্নের উত্তর দিতে পারি।",
  தமிழ்:
    "மன்னிக்கவும், பங்குச் சந்தை, வர்த்தகம் மற்றும் நிதிக் கல்வி தொடர்பான கேள்விகளுக்கு மட்டுமே என்னால் பதிலளிக்க முடியும்।",
  Hinglish:
    "Sorry, main sirf stock market, trading aur financial education se jude questions mein help kar sakta hoon.",
};

export const refusalFor = (language?: string) =>
  REFUSALS[language ?? "English"] ?? FINANCE_ONLY_REFUSAL;

const GREETINGS = [
  "hi",
  "hii",
  "hey",
  "hello",
  "hola",
  "bonjour",
  "salut",
  "namaste",
  "namaskar",
  "hallo",
  "guten tag",
  "ciao",
  "olá",
  "ola",
  "konnichiwa",
  "ni hao",
  "salaam",
  "salam",
  "marhaba",
  "jambo",
  "habari",
  "vanakkam",
  "good morning",
  "good afternoon",
  "good evening",
  "नमस्ते",
  "नमस्कार",
  "こんにちは",
  "你好",
  "مرحبا",
  "السلام عليكم",
  "নমস্কার",
  "வணக்கம்",
  "buenos días",
  "buenas",
  "bom dia",
  "oi",
];

const FINANCE_TERMS = [
  // English
  "stock",
  "share",
  "market",
  "trading",
  "trade",
  "invest",
  "portfolio",
  "equity",
  "equities",
  "bond",
  "etf",
  "fund",
  "econom",
  "inflation",
  "interest rate",
  "central bank",
  "gdp",
  "currency",
  "forex",
  "commodit",
  "dividend",
  "earnings",
  "revenue",
  "profit",
  "valuation",
  "p/e",
  "pe ratio",
  "rsi",
  "macd",
  "moving average",
  "chart",
  "technical analysis",
  "fundamental",
  "risk",
  "return",
  "capital",
  "asset",
  "liabilit",
  "balance sheet",
  "cash flow",
  "broker",
  "exchange",
  "index",
  "nasdaq",
  "nyse",
  "nifty",
  "sensex",
  "s&p",
  "dow",
  "financ",
  "money",
  "saving",
  "budget",
  "tax",
  "retire",
  "ipo",
  "short sell",
  "option",
  "futures",
  "crypto",
  "bitcoin",
  "bull",
  "bear",
  "recession",
  "sentiment",
  "price",
  "loan",
  "debt",
  "credit",
  "bank",
  "sip",
  "candlestick",
  "volatil",
  "sandbox",
  "paper trad",
  "diversif",
  "hedge",
  "yield",
  "p&l",
  "pnl",
  "profit and loss",
  "margin",
  "free cash flow",
  "fcf",
  "roi",
  "cagr",
  "eps",
  "target price",
  "scenario",
  "dcf",
  "discounted cash",
  "market cap",
  "multiple",
  "growth rate",
  "compound",
  "unrealized",
  "realized",
  "wallet",
  "balance",
  "net worth",
  "nvidia",
  "apple",
  "tesla",
  "microsoft",
  "reliance",
  "infosys",
  "amazon",
  "google",
  "alphabet",
  "meta",
  "samsung",

  // Market analysis and sentiment questions
  "market sentiment",
  "market analysis",
  "market outlook",
  "market trend",
  "market conditions",
  "market movement",
  "market performance",
  "market breadth",
  "bullish",
  "bearish",
  "price action",
  "sector rotation",

  // Spanish / Portuguese / French / German / Swahili (common roots)
  "acci",
  "bolsa",
  "mercado",
  "inver",
  "dinero",
  "ahorro",
  "ações",
  "investimento",
  "dinheiro",
  "finan",
  "bourse",
  "marché",
  "action",
  "épargne",
  "argent",
  "aktie",
  "börse",
  "geld",
  "anleih",
  "hisa",
  "fedha",
  "soko",
  // Hinglish / Roman Hindi
  "share bazaar",
  "share market",
  "nivesh",
  "bajaar",
  "bazaar",
  "munafa",
  "nuksan",
  "kharid",
  "khareed",
  "bechna",
  "paise lagana",
  "paisa",
  "bachat",
  "kamai",
  "karza",
  "byaj",
  // Hindi / Japanese / Chinese / Arabic / Bengali / Tamil
  "शेयर",
  "बाज़ार",
  "बाजार",
  "निवेश",
  "पैसा",
  "वित्त",
  "ट्रेडिंग",
  "株",
  "投資",
  "市場",
  "金融",
  "股票",
  "投资",
  "市场",
  "سهم",
  "أسهم",
  "سوق",
  "استثمار",
  "مال",
  "শেয়ার",
  "বাজার",
  "বিনিয়োগ",
  "பங்கு",
  "சந்தை",
  "முதலீடு",
  "நிதி",
];

const STOP = new Set([
  "I",
  "A",
  "AN",
  "THE",
  "OK",
  "RSI",
  "MACD",
  "EPS",
  "CAGR",
  "ROI",
  "PE",
  "USD",
  "INR",
  "EUR",
  "GDP",
  "IPO",
  "ETF",
  "FCF",
  "DCF",
  "AI",
  "SIP",
  "PNL",
  "YOY",
  "TTM",
  "CEO",
  "USA",
  "US",
  "UK",
  "EU",
  "VS",
  "IS",
  "IT",
  "OR",
  "AND",
  "TO",
  "OF",
  "IN",
  "ON",
  "MY",
  "ME",
  "DO",
  "BE",
  "NO",
  "SO",
]);

const NAMES: Record<string, string> = {
  nvidia: "NVDA",
  apple: "AAPL",
  tesla: "TSLA",
  microsoft: "MSFT",
  amazon: "AMZN",
  google: "GOOGL",
  alphabet: "GOOGL",
  meta: "META",
  netflix: "NFLX",
  reliance: "RELIANCE.NS",
  infosys: "INFY.NS",
  tcs: "TCS.NS",
  "hdfc bank": "HDFCBANK.NS",
  toyota: "7203.T",
  sony: "6758.T",
  bitcoin: "BTC-USD",
  samsung: "005930.KS",
};

/** Commonly supported stock symbols, including symbols entered without company names. */
const KNOWN_TICKERS = new Set([
  ...Object.values(NAMES).map((ticker) => ticker.toUpperCase()),

  // Major US-listed companies
  "AAPL",
  "MSFT",
  "NVDA",
  "TSLA",
  "AMZN",
  "GOOGL",
  "GOOG",
  "META",
  "NFLX",
  "AMD",
  "INTC",
  "ORCL",
  "AVGO",
  "QCOM",
  "CRM",
  "IBM",
  "ADBE",
  "CSCO",
  "JPM",
  "BAC",
  "WMT",
  "COST",
  "KO",
  "PEP",
  "DIS",
  "NKE",
  "V",
  "MA",
  "SPY",
  "QQQ",

  // Major Indian-listed symbols
  "RELIANCE.NS",
  "INFY.NS",
  "TCS.NS",
  "HDFCBANK.NS",
  "ICICIBANK.NS",
  "SBIN.NS",
  "TATAMOTORS.NS",
  "TATASTEEL.NS",
  "ITC.NS",
  "BHARTIARTL.NS",
  "NIFTY",
  "SENSEX",
]);

/** Ticker symbols mentioned in a message (e.g. NVDA, $AAPL, RELIANCE.NS, ^NSEI, or company names). */
export function extractTickers(text: string, max = 3): string[] {
  const found = new Set<string>();

  for (const m of text.matchAll(
    /(?:\$|\^)?\b[A-Z][A-Z0-9]{0,9}(?:[.\-=][A-Z]{1,4})?\b/g,
  )) {
    const raw = m[0];
    const sym = raw.replace(/^\$/, "");
    const hasSuffix =
      /[.\-=]/.test(sym) || raw.startsWith("$") || raw.startsWith("^");

    if (!hasSuffix && (sym.length < 2 || STOP.has(sym))) continue;
    found.add(sym);
  }

  const lower = text.toLowerCase();

  for (const [name, ticker] of Object.entries(NAMES)) {
    if (lower.includes(name)) found.add(ticker);
  }

  return [...found].slice(0, max);
}

export type TopicVerdict = "greeting" | "finance" | "off-topic";

export function classifyTopic(value: string): TopicVerdict {
  const q = value
    .toLocaleLowerCase()
    .trim()
    .replace(/[!?.,;:¡¿。！？、]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!q) return "off-topic";

  const words = q.split(" ");

  const isGreeting = GREETINGS.some(
    (greeting) =>
      q === greeting ||
      (q.startsWith(`${greeting} `) && words.length <= 4),
  );

  // Accept financial terms and market-analysis questions.
  if (FINANCE_TERMS.some((term) => q.includes(term))) {
    return "finance";
  }

  // Accept known ticker symbols on their own, for example:
  // MSFT, AAPL, NVDA, TSLA, RELIANCE.NS.
  const tickerTokens =
    q.match(/[a-z][a-z0-9]{0,9}(?:[.-][a-z]{1,4})?/g) ?? [];

  if (
    tickerTokens.some((token) => KNOWN_TICKERS.has(token.toUpperCase()))
  ) {
    return "finance";
  }

  // Accept explicitly prefixed tickers, exchange-listed symbols,
  // and common cryptocurrency pairs.
  if (
    /(?:^|\s)[$^][a-z]{1,10}|\b[a-z0-9]{1,12}\.(ns|bo|l|t|pa|as|hk|de)\b|\b[a-z]{2,5}-usd\b/.test(
      q,
    )
  ) {
    return "finance";
  }

  if (isGreeting) return "greeting";

  return "off-topic";
}

export const isFinanceQuestion = (value: string) =>
  classifyTopic(value) !== "off-topic";
