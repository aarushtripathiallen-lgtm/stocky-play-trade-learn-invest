import { defineMcp } from "@lovable.dev/mcp-js";
import quotes from "./tools/quotes";
import fundamentals from "./tools/fundamentals";
import history from "./tools/history";
import news from "./tools/news";

export default defineMcp({
  name: "pixel-perfect-pixels",
  title: "Pixel Perfect Pixels",
  version: "0.1.0",
  instructions:
    "Public market data from Stocky AI (Yahoo Finance, may be delayed). Use get_quotes for prices, get_fundamentals for valuation metrics, get_price_history for charts, get_news for headlines. Educational use only.",
  tools: [quotes, fundamentals, history, news],
});
