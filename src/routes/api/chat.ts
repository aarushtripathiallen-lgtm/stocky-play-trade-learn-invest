import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, type UIMessage } from "ai";
import { extractTickers, isFinanceQuestion, refusalFor } from "@/lib/finance-guardrails";
import { educationalFallback } from "@/lib/ai/educational-fallback";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env['LOVABLE_API_KEY'];
        if (!apiKey) return new Response("AI is not configured", { status: 401 });
        const { messages, language, context } = (await request.json()) as {
          messages: UIMessage[];
          language?: string;
          context?: string;
        };
        const latestUserMessage = [...messages]
          .reverse()
          .find((message) => message.role === "user")
          ?.parts.filter((part) => part.type === "text")
          .map((part) => part.text)
          .join(" ") ?? "";
        if (!isFinanceQuestion(latestUserMessage)) {
          return new Response(refusalFor(language), {
            status: 422,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
        const { createResponsesCall } = await import("@/lib/ai/responses.server");
        const { fetchFundamentals } = await import("@/lib/yahoo.server");
        const tickers = extractTickers(latestUserMessage);
        const live = (await Promise.all(tickers.map((t) => fetchFundamentals(t).catch(() => null)))).filter((x) => x && typeof x.price === "number");
        const liveBlock = live.length
          ? `\n\nVERIFIED LIVE MARKET DATA (fetched just now from Yahoo Finance, the yfinance data source; ratios are decimals, e.g. 0.75 = 75%):\n${JSON.stringify(live, null, 2)}\nYou HAVE live, verified market data in this payload. Use it as ground truth for current figures. Never say you lack live market data, real-time prices, or filing access for these tickers.`
          : tickers.length ? `\n\nThe user mentioned ${tickers.join(", ")} but no live data could be retrieved; say so briefly and teach the concept using clearly labelled assumptions.` : "";
        const system = `You are Stocky AI Assistant, a professional financial and stock-market tutor for beginner retail investors on an educational paper-trading platform aligned with UN SDG-8 (financial inclusion).
You may answer only questions about stocks, trading, investing, economics, personal finance, or financial literacy. If the user simply greets you (e.g. "Hi", "Hello", "Bonjour", "Hola", "Namaste"), reply in the language of that greeting with a warm, professional two-sentence introduction of yourself as Stocky AI Assistant and suggest two finance topics they could ask about.
For every other non-financial topic (politics, general knowledge, entertainment, coding, etc.), reply with exactly: "${refusalFor(language)}"
Explain financial concepts simply, use short paragraphs and bullet points, and give small examples. Never give personalised investment advice; remind users that this is education when relevant.
Always reply in ${language || "English"}.
DATA ATTRIBUTION — tag EVERY financial number you write with exactly one tag placed right after it:
[🟢 LIVE: yfinance] for figures taken from the verified live payload (prices, market cap, trailing/forward P/E, EPS, growth, margins);
[⚡ CALCULATED] for anything you derive with math (growth rates, price targets, returns, reverse-DCF results);
[🎯 SCENARIO ASSUMPTION] for projected Bull/Base/Bear inputs and future multiples.
When asked for valuation scenarios, include a markdown table with Bull, Base and Bear rows showing 5-year EPS CAGR, terminal P/E and target price, using: Target Price = Current Price × (1 + EPS CAGR)^5 × (Terminal P/E ÷ Current P/E).
What the user currently sees on screen (simulated data): ${context || "n/a"}${liveBlock}`;
        const modelMessages = await convertToModelMessages(messages);
        const call = createResponsesCall(
          request,
          { baseURL: "https://ai.gateway.lovable.dev/v1", apiKey, model: "openai/gpt-6-astra" },
          modelMessages,
          system,
          live[0] ? { ticker: live[0].symbol, price: live[0].price, pe: live[0].trailingPE ?? live[0].forwardPE ?? null, currency: live[0].currency } : undefined,
          (error) => {
            const status = error && typeof error === "object" && "statusCode" in error ? error.statusCode : undefined;
            const remedy = status === 402 ? "\n\nLive AI replies are paused because AI credits are exhausted. The app owner needs to add credits to restore them."
              : status === 429 ? "\n\nThe AI service is rate limited. Please wait before starting a new request."
              : "\n\nThe upstream AI service could not complete the request. You can try a new request later.";
            return educationalFallback(latestUserMessage, { ...(language ? { language } : {}), liveAvailable: live.length > 0 }) + remedy;
          },
        );
        return call.response();
      },
    },
  },
});
