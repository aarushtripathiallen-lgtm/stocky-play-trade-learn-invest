import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchQuotes } from "@/lib/yahoo.server";

export default defineTool({
  name: "get_quotes",
  title: "Get live quotes",
  description:
    "Get current price, daily change % and USD price for up to 10 Yahoo Finance symbols (e.g. NVDA, RELIANCE.NS, ^GSPC).",
  inputSchema: {
    symbols: z
      .array(z.string().trim().min(1).max(20))
      .min(1)
      .max(10)
      .describe("Yahoo Finance ticker symbols."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ symbols }) => {
    const quotes = await fetchQuotes(symbols.map((s) => s.toUpperCase()));
    if (!quotes.length) throw new ToolError("No data found for those symbols.");
    const rows = quotes.map((q) => ({
      symbol: q.symbol,
      name: q.name,
      exchange: q.exchange,
      price: q.price,
      changePct: q.change,
      currency: q.currency,
      priceUsd: q.priceUsd,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(rows) }],
      structuredContent: { quotes: rows },
    };
  },
});
