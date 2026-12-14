import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchNews } from "@/lib/yahoo.server";

export default defineTool({
  name: "get_news",
  title: "Get market news",
  description: "Get the latest news headlines for a ticker or market topic.",
  inputSchema: {
    symbol: z.string().trim().min(1).max(40).describe("Ticker or topic, e.g. NVDA or ^NSEI."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ symbol }) => {
    const news = (await fetchNews(symbol)).map((n) => ({
      title: n.title,
      publisher: n.publisher,
      link: n.link,
      publishedAt: new Date(n.time).toISOString(),
    }));
    return { content: [{ type: "text", text: JSON.stringify(news) }], structuredContent: { news } };
  },
});
