import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchFundamentals } from "@/lib/yahoo.server";

export default defineTool({
  name: "get_fundamentals",
  title: "Get company fundamentals",
  description:
    "Get price, market cap, trailing/forward P/E, EPS, revenue growth and gross margin for one stock.",
  inputSchema: {
    symbol: z.string().trim().min(1).max(20).describe("Yahoo Finance ticker, e.g. AAPL or TCS.NS."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ symbol }) => {
    const f = await fetchFundamentals(symbol.toUpperCase()).catch(() => null);
    if (!f || typeof f.price !== "number")
      throw new ToolError(`No fundamentals found for ${symbol}.`);
    const row = {
      symbol: f.symbol,
      name: f.name,
      currency: f.currency,
      price: f.price,
      marketCap: f.marketCap ?? null,
      trailingPE: f.trailingPE ?? null,
      forwardPE: f.forwardPE ?? null,
      trailingEps: f.trailingEps ?? null,
      revenueGrowthYoY: f.revenueGrowthYoY ?? null,
      grossMargins: f.grossMargins ?? null,
      asOf: f.asOf,
    };
    return {
      content: [{ type: "text", text: JSON.stringify(row) }],
      structuredContent: { fundamentals: row },
    };
  },
});
