
import { createFileRoute } from "@tanstack/react-router";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  type UIMessage,
} from "ai";
import {
  extractTickers,
  isFinanceQuestion,
  refusalFor,
} from "@/lib/finance-guardrails";
import { educationalFallback } from "@/lib/ai/educational-fallback";

const SUPPORTED_LANGUAGES = [
  "English",
  "हिन्दी",
  "Hinglish",
  "Español",
  "Français",
  "Deutsch",
  "日本語",
  "中文",
  "العربية",
  "Português",
  "Kiswahili",
  "বাংলা",
  "தமிழ்",
];

function getSelectedLanguage(language?: string) {
  return language && SUPPORTED_LANGUAGES.includes(language)
    ? language
    : "English";
}

function getRefusal(language: string) {
  if (language === "Hinglish") {
    return "Sorry, main sirf stock market, trading aur financial education se jude questions mein help kar sakta hoon.";
  }

  return refusalFor(language);
}

function getLanguageInstructions(language: string) {
  if (language === "Hinglish") {
    return `
HINGLISH LANGUAGE MODE — VERY IMPORTANT:

Write every part of your response in simple, natural Hinglish.

- Use everyday Hindi written ONLY in Roman/English letters.
- Do NOT use Devanagari script.
- Mix simple Hindi sentences with familiar English words naturally.
- Keep financial and technical terms in English wherever appropriate:
  stock, share, market, investment, trading, profit, loss, risk,
  portfolio, dividend, mutual fund, P/E ratio, RSI, support and resistance.
- Explain difficult concepts using easy everyday Hindi.
- Prefer conversational wording such as:
  "Stock market mein jab kisi company ka share kharida jata hai..."
  "Iska simple matlab hai..."
  "Maan lo aapne..."
  "Dhyan rakhne wali baat ye hai..."
- Avoid formal, difficult or literary Hindi.
- Avoid unnecessarily translating common financial terms into Hindi.
- Keep sentences short and explanations beginner-friendly.
- Use familiar words that a person with limited financial knowledge can understand.
- Headings, examples, bullet points and conclusions must also be in Hinglish.
- Do not switch to English paragraphs.
- Keep financial figures, formulas, stock tickers and standard technical notation unchanged.

Example of the required style:
"RSI ek technical indicator hai jo batata hai ki stock zyada buy ho raha hai ya sell. RSI ki value 0 se 100 ke beech hoti hai. Agar RSI 70 se upar ho, toh stock overbought ho sakta hai."

Your entire answer must follow this style.
`;
  }

  if (language === "हिन्दी") {
    return `
HINDI LANGUAGE MODE:

- Respond entirely in clear, simple Hindi using Devanagari script.
- Use beginner-friendly everyday Hindi.
- Keep familiar financial and technical terms in English when that is easier to understand.
- Avoid difficult, overly formal Hindi.
- Explain financial concepts with short sentences and simple examples.
- Keep financial figures, formulas and stock tickers unchanged.
`;
  }

  if (language === "English") {
    return `
ENGLISH LANGUAGE MODE:

- Respond entirely in clear, simple English.
- Explain financial concepts for beginners.
- Use short sentences and practical examples.
- Avoid unnecessary jargon.
`;
  }

  return `
LANGUAGE MODE:

- Respond entirely in ${language}.
- Use natural, fluent and beginner-friendly language.
- Use the appropriate writing system for that language.
- Keep financial figures, formulas, stock tickers and standard financial terms accurate.
- Explain difficult concepts simply, using short sentences and practical examples.
- Do not switch to English unless a standard financial or technical term is clearer in English.
`;
}

function createTextResponse(text: string) {
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const id = "stocky-response";

      writer.write({ type: "text-start", id });
      writer.write({ type: "text-delta", id, delta: text });
      writer.write({ type: "text-end", id });
    },
  });

  return createUIMessageStreamResponse({ stream });
}

function createLiveMarketFallback(
  live: {
    symbol: string;
    price: number;
    currency?: string;
    trailingPE?: number | null;
    forwardPE?: number | null;
  }[],
) {
  const lines = live.map((item) => {
    const price = `${item.currency ? `${item.currency} ` : ""}${item.price}`;

    const details = [
      `**${item.symbol}**`,
      `Latest price returned by Yahoo Finance: **${price} [🟢 LIVE: yfinance]**`,
    ];

    const pe = item.trailingPE ?? item.forwardPE;

    if (typeof pe === "number") {
      details.push(`P/E ratio: **${pe} [🟢 LIVE: yfinance]**`);
    }

    return details.join("\n");
  });

  return [
    "### Live Market Data",
    "",
    "Gemini AI is temporarily unavailable, but Stocky successfully retrieved market data from Yahoo Finance.",
    "",
    ...lines.flatMap((line) => [line, ""]),
    "The figures above are data returned by Yahoo Finance, not AI-generated estimates.",
    "",
    "Please try again shortly for a more detailed AI analysis.",
    "",
    "*Disclaimer: This information is for financial education only and is not personalized investment advice.*",
  ].join("\n");
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env["GEMINI_API_KEY"];

        if (!apiKey) {
          return new Response("AI is not configured", { status: 500 });
        }

        const { messages, language, context } = (await request.json()) as {
          messages: UIMessage[];
          language?: string;
          context?: string;
        };

        const selectedLanguage = getSelectedLanguage(language);
        const refusal = getRefusal(selectedLanguage);

        const latestUserMessage =
          [...messages]
            .reverse()
            .find((message) => message.role === "user")
            ?.parts.filter((part) => part.type === "text")
            .map((part) => part.text)
            .join(" ") ?? "";

        if (!isFinanceQuestion(latestUserMessage)) {
          return createTextResponse(refusal);
        }

        const { createResponsesCall } = await import(
          "@/lib/ai/responses.server"
        );
        const { fetchFundamentals } = await import("@/lib/yahoo.server");

        const tickers = extractTickers(latestUserMessage);

        const live = (
          await Promise.all(
            tickers.map((ticker) =>
              fetchFundamentals(ticker).catch(() => null),
            ),
          )
        ).filter(
          (item): item is NonNullable<typeof item> =>
            item !== null && typeof item.price === "number",
        );

        const liveBlock = live.length
          ? `

VERIFIED LIVE MARKET DATA (fetched just now from Yahoo Finance; ratios are decimals, e.g. 0.75 = 75%):
${JSON.stringify(live, null, 2)}
You HAVE live, verified market data in this payload. Use it as ground truth for current figures. Never say you lack live market data for these tickers.`
          : tickers.length
            ? `

The user mentioned ${tickers.join(", ")} but no live data could be retrieved; say so briefly and teach the concept using clearly labelled assumptions.`
            : "";

        const languageInstructions =
          getLanguageInstructions(selectedLanguage);

        const system = `You are Stocky AI Assistant, a professional financial and stock-market tutor for beginner retail investors on an educational paper-trading platform aligned with UN SDG-8 (financial inclusion).

You may answer only questions about stocks, trading, investing, economics, personal finance, or financial literacy.

LANGUAGE REQUIREMENT — HIGHEST PRIORITY:
${languageInstructions}

Apply the selected language to every part of your response, including:
- Greetings and introductions.
- Headings and subheadings.
- Explanations and examples.
- Tables and their descriptions.
- Conclusions and disclaimers.
- Any error or limitation messages.

Do not answer in English merely because the user's question was written in English. The selected response language determines your output language.

If the user simply greets you (e.g. Hi, Hello, Bonjour, Hola, Namaste), reply in the selected response language with a warm, professional two-sentence introduction of yourself as Stocky AI Assistant and suggest two finance topics they could ask about.

For every other non-financial topic (politics, general knowledge, entertainment, coding, etc.), reply with exactly this refusal message:
"${refusal}"

Explain financial concepts simply, use short paragraphs and bullet points, and give small examples. Never give personalised investment advice; remind users that this is education when relevant.

FINANCIAL DATA ATTRIBUTION:
- Figures taken from the verified Yahoo Finance payload must be tagged [🟢 LIVE: yfinance].
- Figures derived through calculations must be tagged [⚡ CALCULATED].
- Hypothetical, fictional or illustrative example figures must be tagged [🎯 SCENARIO ASSUMPTION].
- NEVER label fictional examples as live Yahoo Finance data.
- Place exactly one appropriate tag immediately after each financial number.
- Do not invent current prices, earnings, ratios or company fundamentals.

When asked for valuation scenarios, include a markdown table with Bull, Base and Bear rows showing 5-year EPS CAGR, terminal P/E and target price, using:
Target Price = Current Price × (1 + EPS CAGR)^5 × (Terminal P/E ÷ Current P/E).

What the user currently sees on screen (simulated data): ${context || "n/a"}${liveBlock}`;

        const modelMessages = await convertToModelMessages(messages);

        const call = createResponsesCall(
          request,
          {
            apiKey,
            model: "gemini-3.5-flash-lite",
          },
          modelMessages,
          system,
          live[0]
            ? {
                ticker: live[0].symbol,
                price: live[0].price,
                pe: live[0].trailingPE ?? live[0].forwardPE ?? null,
                currency: live[0].currency,
              }
            : undefined,
          (error) => {
            if (live.length > 0) {
              return createLiveMarketFallback(live);
            }

            return (
              educationalFallback(latestUserMessage, {
                language: selectedLanguage,
                liveAvailable: false,
              }) +
              (error instanceof Error
                ? `\n\nAI service notice: ${error.message}`
                : "\n\nThe AI service could not complete this request. Please try again later.")
            );
          },
        );

        return call.response();
      },
    },
  },
});
