export const FINANCE_ONLY_REFUSAL =
  "Sorry, I can only answer questions related to the stock markets, trading, and financial education.";

/** Refusal translated for the tutor's supported languages (keys match the language picker). */
export const REFUSALS: Record<string, string> = {
  English: FINANCE_ONLY_REFUSAL,
  "हिन्दी": "क्षमा करें, मैं केवल शेयर बाज़ार, ट्रेडिंग और वित्तीय शिक्षा से जुड़े प्रश्नों के उत्तर दे सकता हूँ।",
  "Español": "Lo siento, solo puedo responder preguntas relacionadas con los mercados bursátiles, el trading y la educación financiera.",
  "Français": "Désolé, je ne peux répondre qu'aux questions liées aux marchés boursiers, au trading et à l'éducation financière.",
  "Deutsch": "Entschuldigung, ich kann nur Fragen zu Aktienmärkten, Trading und Finanzbildung beantworten.",
  "日本語": "申し訳ありませんが、株式市場、トレーディング、金融教育に関する質問にのみお答えできます。",
  "中文": "抱歉，我只能回答与股票市场、交易和金融教育相关的问题。",
  "العربية": "عذرًا، يمكنني فقط الإجابة على الأسئلة المتعلقة بأسواق الأسهم والتداول والتثقيف المالي.",
  "Português": "Desculpe, só posso responder a perguntas relacionadas aos mercados de ações, trading e educação financeira.",
  "Kiswahili": "Samahani, ninaweza kujibu maswali yanayohusu masoko ya hisa, biashara ya hisa na elimu ya fedha pekee.",
  "বাংলা": "দুঃখিত, আমি শুধুমাত্র শেয়ার বাজার, ট্রেডিং এবং আর্থিক শিক্ষা সম্পর্কিত প্রশ্নের উত্তর দিতে পারি।",
  "தமிழ்": "மன்னிக்கவும், பங்குச் சந்தை, வர்த்தகம் மற்றும் நிதிக் கல்வி தொடர்பான கேள்விகளுக்கு மட்டுமே என்னால் பதிலளிக்க முடியும்.",
};

export const refusalFor = (language?: string) => REFUSALS[language ?? "English"] ?? FINANCE_ONLY_REFUSAL;

const GREETINGS = [
  "hi", "hii", "hey", "hello", "hola", "bonjour", "salut", "namaste", "namaskar", "hallo", "guten tag",
  "ciao", "olá", "ola", "konnichiwa", "ni hao", "salaam", "salam", "marhaba", "jambo", "habari", "vanakkam",
  "good morning", "good afternoon", "good evening", "नमस्ते", "नमस्कार", "こんにちは", "你好", "مرحبا", "السلام عليكم",
  "নমস্কার", "வணக்கம்", "buenos días", "buenas", "bom dia", "oi",
];

const FINANCE_TERMS = [
  // English
  "stock", "share", "market", "trading", "trade", "invest", "portfolio", "equity", "equities", "bond", "etf",
  "fund", "econom", "inflation", "interest rate", "central bank", "gdp", "currency", "forex", "commodit",
  "dividend", "earnings", "revenue", "profit", "valuation", "p/e", "pe ratio", "rsi", "macd", "moving average",
  "chart", "technical analysis", "fundamental", "risk", "return", "capital", "asset", "liabilit", "balance sheet",
  "cash flow", "broker", "exchange", "index", "nasdaq", "nyse", "nifty", "sensex", "s&p", "dow", "financ", "money",
  "saving", "budget", "tax", "retire", "ipo", "short sell", "option", "futures", "crypto", "bitcoin", "bull",
  "bear", "recession", "sentiment", "price", "loan", "debt", "credit", "bank", "sip", "candlestick", "volatil",
  "sandbox", "paper trad", "diversif", "hedge", "yield",
  // Spanish / Portuguese / French / German / Swahili (common roots)
  "acci", "bolsa", "mercado", "inver", "dinero", "ahorro", "ações", "investimento", "dinheiro", "finan",
  "bourse", "marché", "action", "épargne", "argent", "aktie", "börse", "geld", "anleih", "hisa", "fedha", "soko",
  // Hindi / Japanese / Chinese / Arabic / Bengali / Tamil
  "शेयर", "बाज़ार", "बाजार", "निवेश", "पैसा", "वित्त", "ट्रेडिंग", "株", "投資", "市場", "金融", "股票", "投资", "市场",
  "سهم", "أسهم", "سوق", "استثمار", "مال", "শেয়ার", "বাজার", "বিনিয়োগ", "பங்கு", "சந்தை", "முதலீடு", "நிதி",
];

export type TopicVerdict = "greeting" | "finance" | "off-topic";

export function classifyTopic(value: string): TopicVerdict {
  const q = value.toLocaleLowerCase().trim().replace(/[!?.,;:¡¿。！？、]+/g, " ").replace(/\s+/g, " ").trim();
  if (!q) return "off-topic";
  const words = q.split(" ");
  const isGreeting = GREETINGS.some((g) => q === g || (q.startsWith(`${g} `) && words.length <= 4));
  if (FINANCE_TERMS.some((term) => q.includes(term))) return "finance";
  if (isGreeting) return "greeting";
  return "off-topic";
}

export const isFinanceQuestion = (value: string) => classifyTopic(value) !== "off-topic";
