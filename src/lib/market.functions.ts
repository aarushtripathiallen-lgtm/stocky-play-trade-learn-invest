import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const SYMBOL = z.string().trim().toUpperCase().regex(/^[\^A-Z0-9.=\-]{1,15}$/);

export const getLiveQuotes = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ symbols: z.array(SYMBOL).max(40) }).parse(d))
  .handler(async ({ data }) => {
    const { fetchQuotes } = await import("./yahoo.server");
    return fetchQuotes(data.symbols);
  });

export const getHistory = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ symbol: SYMBOL, tf: z.enum(["1D", "1W", "1M", "1Y"]) }).parse(d))
  .handler(async ({ data }) => {
    const { fetchHistory } = await import("./yahoo.server");
    try { return await fetchHistory(data.symbol, data.tf); } catch { return null; }
  });

export type ScoredNews = { id: string; title: string; publisher: string; link: string; time: number; sentiment: "Bullish" | "Bearish" | "Neutral"; score: number; impact: "High" | "Medium" | "Low" };

const scoreCache = new Map<string, Pick<ScoredNews, "sentiment" | "score" | "impact">>();

export const getScoredNews = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ symbol: SYMBOL }).parse(d))
  .handler(async ({ data }): Promise<{ items: ScoredNews[]; error?: string }> => {
    const { fetchNews } = await import("./yahoo.server");
    let raw;
    try { raw = await fetchNews(data.symbol); } catch { return { items: [], error: "News feed unavailable right now." }; }
    const fresh = raw.filter((n) => !scoreCache.has(n.id));
    let error: string | undefined;
    if (fresh.length) {
      try {
        const scores = await scoreHeadlines(data.symbol, fresh.map((n) => ({ id: n.id, text: `${n.title}. ${n.summary}`.slice(0, 400) })));
        for (const s of scores) scoreCache.set(s.id, { sentiment: s.sentiment, score: s.score, impact: s.impact });
      } catch (e) { error = e instanceof Error ? e.message : "AI scoring unavailable."; }
    }
    const items = raw.map((n) => {
      const s = scoreCache.get(n.id) ?? { sentiment: "Neutral" as const, score: 0, impact: "Low" as const };
      return { id: n.id, title: n.title, publisher: n.publisher, link: n.link, time: n.time, ...s };
    });
    return error ? { items, error } : { items };
  });

const SCORES = z.object({
  items: z.array(z.object({ id: z.string(), sentiment: z.enum(["Bullish", "Bearish", "Neutral"]), score: z.number().min(-1).max(1), impact: z.enum(["High", "Medium", "Low"]) })),
});

async function scoreHeadlines(symbol: string, items: { id: string; text: string }[]) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI is not configured");
  const { createOpenAI } = await import("@ai-sdk/openai");
  const { streamText, Output } = await import("ai");
  const { createLovableAiGatewayRunIdFetch } = await import("./ai/run-id.server");
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: createLovableAiGatewayRunIdFetch().fetch,
  });
  const result = streamText({
    model: provider.responses("openai/gpt-6-astra"),
    instructions: `You are a financial news sentiment engine. For each article about ${symbol}, classify sentiment for the stock (Bullish/Bearish/Neutral), give a score from -1.0 (very bearish) to +1.0 (very bullish), and an impact level (High/Medium/Low) based on market relevance and polarity. Return every id exactly once.`,
    prompt: JSON.stringify(items),
    experimental_output: Output.object({ schema: SCORES }),
    providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] } },
  });
  const text = await result.text;
  return SCORES.parse(JSON.parse(text)).items;
}
