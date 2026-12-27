
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import {
  APICallError,
  generateText,
  Output,
  type LanguageModel,
} from "ai";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const SYMBOL = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9.^=-]{1,15}$/);

export const getLiveQuotes = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z.object({ symbols: z.array(SYMBOL).max(40) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { fetchQuotes } = await import("./yahoo.server");
    return fetchQuotes(data.symbols);
  });

export const getHistory = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z.object({
      symbol: SYMBOL,
      tf: z.enum(["1D", "1W", "1M", "1Y"]),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const { fetchHistory } = await import("./yahoo.server");

    try {
      return await fetchHistory(data.symbol, data.tf);
    } catch {
      return null;
    }
  });

export type ScoredNews = {
  id: string;
  title: string;
  publisher: string;
  link: string;
  time: number;
  sentiment: "Bullish" | "Bearish" | "Neutral";
  score: number;
  impact: "High" | "Medium" | "Low";
};

const scoreCache = new Map<
  string,
  Pick<ScoredNews, "sentiment" | "score" | "impact">
>();

const GEMINI_TIMEOUT_MS = 12_000;

export const getScoredNews = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z.object({ symbol: SYMBOL }).parse(d),
  )
  .handler(
    async ({ data }): Promise<{
      items: ScoredNews[];
      error?: string;
    }> => {
      const { fetchNews } = await import("./yahoo.server");

      let raw: Awaited<ReturnType<typeof fetchNews>>;

      // Step 1: Fetch the actual headlines.
      try {
        raw = await fetchNews(data.symbol);
      } catch (error) {
        console.warn(
          `News fetching failed for ${data.symbol}:`,
          error,
        );

        return {
          items: [],
          error:
            "Live headlines are temporarily unavailable. Please try again.",
        };
      }

      // Step 2: Only send headlines that haven't been scored.
      const fresh = raw.filter((n) => !scoreCache.has(n.id));

      let error: string | undefined;

      // Step 3: Score the fresh headlines using Gemini.
      if (fresh.length) {
        try {
          const scores = await scoreHeadlines(
            data.symbol,
            fresh.map((n) => ({
              id: n.id,
              text: `${n.title}. ${n.summary}`.slice(0, 400),
            })),
          );

          for (const s of scores) {
            scoreCache.set(s.id, {
              sentiment: s.sentiment,
              score: s.score,
              impact: s.impact,
            });
          }
        } catch (e) {
          console.warn(
            `Gemini sentiment scoring failed for ${data.symbol}:`,
            e,
          );

          error =
            "AI sentiment scoring is temporarily unavailable. Headlines are shown with neutral scores.";
        }
      }

      // Step 4: Always return available headlines.
      const items: ScoredNews[] = raw.map((n) => {
        const s = scoreCache.get(n.id) ?? {
          sentiment: "Neutral" as const,
          score: 0,
          impact: "Low" as const,
        };

        return {
          id: n.id,
          title: n.title,
          publisher: n.publisher,
          link: n.link,
          time: n.time,
          ...s,
        };
      });

      return error ? { items, error } : { items };
    },
  );

const SCORES = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      sentiment: z.enum(["Bullish", "Bearish", "Neutral"]),
      score: z.number().min(-1).max(1),
      impact: z.enum(["High", "Medium", "Low"]),
    }),
  ),
});

async function scoreHeadlines(
  symbol: string,
  items: { id: string; text: string }[],
) {
  const apiKey = process.env["GEMINI_API_KEY"];

  if (!apiKey) {
    throw new Error("Gemini AI is not configured.");
  }

  const google = createGoogleGenerativeAI({ apiKey });

  const requestScores = (modelId: string) =>
    generateText({
      model: google(modelId) as unknown as LanguageModel,

      output: Output.object({ schema: SCORES }),

      system: `You are a financial news sentiment engine. For each article about ${symbol}, classify sentiment for the stock (Bullish/Bearish/Neutral), give a score from -1.0 (very bearish) to +1.0 (very bullish), and an impact level (High/Medium/Low) based on market relevance and polarity. Return every id exactly once.`,

      prompt: JSON.stringify(items),

      maxRetries: 0,

      abortSignal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    });

  try {
    // Primary model
    const result = await requestScores("gemini-3.8-flash");
    return result.output.items;
  } catch (primaryError) {
    // Use the backup only for retryable API failures.
    const errorName =
  typeof primaryError === "object" &&
  primaryError !== null &&
  "name" in primaryError
    ? String(primaryError.name)
    : "";

const isTimeout =
  errorName === "TimeoutError" || errorName === "AbortError";

const isRetryableApiError =
  APICallError.isInstance(primaryError) &&
  primaryError.isRetryable;

if (!isTimeout && !isRetryableApiError) {
  throw primaryError;
}

    console.warn(
      `Primary Gemini model failed for ${symbol}. Trying backup model.`,
      primaryError,
    );

    // Backup model
    const fallbackResult = await requestScores("gemini-3.5-flash-lite");
    return fallbackResult.output.items;
  }
}
