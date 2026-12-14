import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchHistory } from "@/lib/yahoo.server";

export default defineTool({
  name: "get_price_history",
  title: "Get price history",
  description: "Get closing-price history for a symbol over 1D, 1W, 1M or 1Y.",
  inputSchema: {
    symbol: z.string().trim().min(1).max(20).describe("Yahoo Finance ticker."),
    timeframe: z.enum(["1D", "1W", "1M", "1Y"]).describe("Time range."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ symbol, timeframe }) => {
    const h = await fetchHistory(symbol.toUpperCase(), timeframe).catch(() => null);
    if (!h || !h.points.length) throw new ToolError(`No history found for ${symbol}.`);
    const points = h.points
      .slice(-h.keep)
      .map((p) => ({ time: new Date(p.t * 1000).toISOString(), close: p.close }));
    return {
      content: [
        { type: "text", text: JSON.stringify({ name: h.name, currency: h.currency, points }) },
      ],
      structuredContent: { name: h.name, currency: h.currency, points },
    };
  },
});
