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

const HISTORY_TIMEFRAMES = ["1D", "1W", "1M", "1Y", "5Y", "ALL"] as const;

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
      tf: z.enum(HISTORY_TIMEFRAMES),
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

export const searchMarketAssets = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z.object({
      query: z.string().trim().min(1).max(80),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const { searchAssets } = await import("./yahoo.server");
    return searchAssets(data.query);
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
const scoreFailureCooldown = new Map<string, number>();
const GEMINI_TIMEOUT_MS = 12_000;
const SCORE_FAILURE_COOLDOWN_MS = 90_000;

function geminiErrorDetails(error: unknown) {
  const details: Array<Record<string, unknown>> = [];
  let current: unknown = error;

  for (let depth = 0; depth < 3 && current; depth += 1) {
    if (typeof current !== "object") {
      details.push({ value: String(current).slice(0, 300) });
      break;
    }

    const value = current as Record<string, unknown>;
    details.push({
      name: typeof value["name"] === "string" ? value["name"] : undefined,
      message: typeof value["message"] === "string" ? value["message"].slice(0, 500) : undefined,
      statusCode: typeof value["statusCode"] === "number" ? value["statusCode"] : undefined,
      isRetryable: typeof value["isRetryable"] === "boolean" ? value["isRetryable"] : undefined,
    });
    current = value["cause"];
  }

  return details;
}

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

      try {
        raw = await fetchNews(data.symbol);
      } catch (error) {
        console.warn(`News fetching failed for ${data.symbol}:`, error);
        return {
          items: [],
          error: "Live headlines are temporarily unavailable. Please try again.",
        };
      }

      const now = Date.now();
      const cooldownUntil = scoreFailureCooldown.get(data.symbol) ?? 0;
      const fresh = raw.filter((item) => !scoreCache.has(item.id));
      let error: string | undefined;

      if (fresh.length && now >= cooldownUntil) {
        try {
          const scores = await scoreHeadlines(
            data.symbol,
            fresh.slice(0, 8).map((item) => ({
              id: item.id,
              text: `${item.title}. ${item.summary}`.slice(0, 400),
            })),
          );

          for (const score of scores) {
            scoreCache.set(score.id, {
              sentiment: score.sentiment,
              score: score.score,
              impact: score.impact,
            });
          }

          scoreFailureCooldown.delete(data.symbol);
        } catch (failure) {
          console.warn(
            `Gemini sentiment scoring failed for ${data.symbol}. Sanitized diagnostics:`,
            geminiErrorDetails(failure),
          );
          scoreFailureCooldown.set(data.symbol, Date.now() + SCORE_FAILURE_COOLDOWN_MS);
          error = "AI sentiment scoring is temporarily unavailable. Headlines are shown with neutral scores.";
        }
      } else if (fresh.length && now < cooldownUntil) {
        error = "AI sentiment scoring is temporarily rate-limited. Headlines are shown with neutral scores; try again shortly.";
      }

      const items: ScoredNews[] = raw.map((item) => {
        const score = scoreCache.get(item.id) ?? {
          sentiment: "Neutral" as const,
          score: 0,
          impact: "Low" as const,
        };

        return {
          id: item.id,
          title: item.title,
          publisher: item.publisher,
          link: item.link,
          time: item.time,
          ...score,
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
  if (!apiKey) throw new Error("Gemini AI is not configured.");

  const google = createGoogleGenerativeAI({ apiKey });
  const requestScores = (modelId: string) =>
    generateText({
      model: google(modelId) as unknown as LanguageModel,
      output: Output.object({ schema: SCORES }),
      system: `You are a concise financial news sentiment classifier. For each article about ${symbol}, classify the likely sentiment for the named asset as Bullish, Bearish, or Neutral; assign a score from -1 to +1 and an impact of High, Medium, or Low. Return every input id exactly once. Do not infer facts not present in the headline and summary.`,
      prompt: JSON.stringify(items),
      maxRetries: 0,
      abortSignal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    });

  try {
    const result = await requestScores("gemini-3.8-flash");
    if (!result.output?.items) throw new Error("Primary model returned no structured scores.");
    return result.output.items;
  } catch (primaryError) {
    const details = geminiErrorDetails(primaryError);
    const primary = (primaryError && typeof primaryError === "object")
      ? primaryError as { name?: string; statusCode?: number; isRetryable?: boolean }
      : {};
    const status = primary.statusCode;
    const timeout = primary.name === "TimeoutError" || primary.name === "AbortError";
    const retryableStatus = status === 429 || status === 503 || (typeof status === "number" && status >= 500);
    const retryableApiError = APICallError.isInstance(primaryError) && primaryError.isRetryable;
    const outputFormattingError =
      typeof primary.name === "string" &&
      (primary.name.includes("NoObjectGenerated") || primary.name.includes("JSONParse"));

    console.warn(`Primary Gemini scoring model failed for ${symbol}:`, details);

    if (!timeout && !retryableStatus && !retryableApiError && !outputFormattingError) {
      throw primaryError;
    }

    try {
      const backup = await requestScores("gemini-3.5-flash-lite");
      if (!backup.output?.items) throw new Error("Backup model returned no structured scores.");
      return backup.output.items;
    } catch (backupError) {
      console.warn(`Backup Gemini scoring model also failed for ${symbol}:`, geminiErrorDetails(backupError));
      throw backupError;
    }
  }
}
