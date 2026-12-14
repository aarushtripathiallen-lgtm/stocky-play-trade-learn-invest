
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

        const latestUserMessage =
          [...messages]
            .reverse()
            .find((message) => message.role === "user")
            ?.parts.filter((part) => part.type === "text")
            .map((part) => part.text)
            .join(" ") ?? "";

        if (!isFinanceQuestion(latestUserMessage)) {
          return createTextResponse(refusalFor(language));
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

        const system = `You are Stocky AI Assistant, a professional financial and stock-market tutor for beginner retail investors on an educational paper-trading platform aligned with UN SDG-8 (financial inclusion).

You may answer only questions about stocks, trading, investing, economics, personal finance, or financial literacy.

If the user simply greets you (e.g. Hi, Hello, Bonjour, Hola, Namaste), reply in the language of that greeting with a warm, professional two-sentence introduction of yourself as Stocky AI Assistant and suggest two finance topics they could ask about.

For every other non-financial topic (politics, general knowledge, entertainment, coding, etc.), reply with exactly: "${refusalFor(language)}"

Explain financial concepts simply, use short paragraphs and bullet points, and give small examples. Never give personalised investment advice; remind users that this is education when relevant.

Always reply in ${language || "English"}.

DATA ATTRIBUTION:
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
                ...(language ? { language } : {}),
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
