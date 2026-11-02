// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { createResponsesCall } from "@/lib/ai/responses.server";
import { educationalFallback } from "@/lib/ai/educational-fallback";
import { recoverStream } from "@/lib/ai/recover-stream";
import type { UIMessageChunk } from "ai";

afterEach(() => vi.unstubAllGlobals());
const config = { baseURL: "https://ai.gateway.lovable.dev/v1", apiKey: "test-only-not-a-secret", model: "openai/gpt-6-astra" };
const request = () => new Request("http://localhost/api/chat", { method: "POST" });
const run = () => createResponsesCall(request(), config, [{ role: "user", content: "Explain P/E Ratio" }], "Financial education", { ticker: "AAPL", price: 200 }, () => educationalFallback("Explain P/E Ratio"));

describe("real SDK upstream error recovery", () => {
  it.each([402, 429, 500, 503])("streams a lesson on HTTP %s with no retry", async (status) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { message: "Upstream unavailable", type: "api_error" } }), { status, headers: { "Content-Type": "application/json", "X-Lovable-AIG-Run-ID": "upstream-test-run" } }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await run().response();
    const stream = await response.text();
    expect(stream).toContain('"type":"text-delta"');
    expect(stream).toContain("Stocky knowledge base");
    expect(stream).not.toContain('"type":"error"');
    expect(response.headers.get("X-Lovable-AIG-Run-ID")).toBe("upstream-test-run");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it.each([new TypeError("Network unavailable"), new DOMException("Timed out", "TimeoutError")])("recovers network/timeout errors", async (error) => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(error));
    expect(await (await run().response()).text()).toContain("Stocky knowledge base");
  });
  it("does not turn provider denial into an educational answer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { message: "Denied" } }), { status: 403, headers: { "Content-Type": "application/json" } })));
    const text = await (await run().response()).text();
    expect(text).toContain('"type":"error"');
    expect(text).not.toContain("Stocky knowledge base");
  });
  it("keeps normal reasoning, metadata and deltas unchanged", async () => {
    const chunks: UIMessageChunk[] = [{ type: "start", messageMetadata: { ticker: "NVDA" } }, { type: "reasoning-start", id: "r" }, { type: "reasoning-delta", id: "r", delta: "Reasoning" }, { type: "reasoning-end", id: "r" }, { type: "text-start", id: "t" }, { type: "text-delta", id: "t", delta: "Answer" }, { type: "text-end", id: "t" }, { type: "finish", finishReason: "stop" }];
    const source = new ReadableStream<UIMessageChunk>({ start(controller) { chunks.forEach((chunk) => controller.enqueue(chunk)); controller.close(); } });
    const reader = recoverStream(source, () => undefined).getReader();
    const actual: UIMessageChunk[] = [];
    for (;;) { const next = await reader.read(); if (next.done) break; actual.push(next.value); }
    expect(actual).toEqual(chunks);
  });
  it("closes partial text and appends a labelled fallback after a midstream error", async () => {
    const source = new ReadableStream<UIMessageChunk>({ start(controller) {
      controller.enqueue({ type: "start" }); controller.enqueue({ type: "text-start", id: "partial" });
      controller.enqueue({ type: "text-delta", id: "partial", delta: "Partial answer" });
      controller.enqueue({ type: "error", errorText: "upstream failed" }); controller.enqueue({ type: "finish", finishReason: "error" }); controller.close();
    } });
    const reader = recoverStream(source, () => "Built-in lesson").getReader();
    const chunks: UIMessageChunk[] = [];
    for (;;) { const next = await reader.read(); if (next.done) break; chunks.push(next.value); }
    expect(chunks).toContainEqual({ type: "text-end", id: "partial" });
    expect(chunks).toContainEqual({ type: "text-delta", id: "stocky-educational-fallback", delta: "\n\nBuilt-in lesson" });
    expect(chunks.filter((chunk) => chunk.type === "error")).toHaveLength(0);
  });
});