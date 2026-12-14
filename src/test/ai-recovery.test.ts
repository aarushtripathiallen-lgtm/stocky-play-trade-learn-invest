
// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { createResponsesCall } from "@/lib/ai/responses.server";
import { educationalFallback } from "@/lib/ai/educational-fallback";
import { recoverStream } from "@/lib/ai/recover-stream";
import type { UIMessageChunk } from "ai";

afterEach(() => vi.unstubAllGlobals());

const config = {
  apiKey: "test-only-not-a-secret",
  model: "gemini-3.8-flash",
};

const request = () =>
  new Request("http://localhost/api/chat", { method: "POST" });

const run = () =>
  createResponsesCall(
    request(),
    config,
    [{ role: "user", content: "Explain P/E Ratio" }],
    "Financial education",
    { ticker: "AAPL", price: 200 },
    () => educationalFallback("Explain P/E Ratio"),
  );

describe("AI stream recovery", () => {
  it("recovers network errors with an educational fallback", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Network unavailable")),
    );

    const response = await run().response();
    const stream = await response.text();

    expect(stream).toContain("Stocky knowledge base");
  });

  it("preserves normal metadata and text stream chunks", async () => {
    const chunks: UIMessageChunk[] = [
      { type: "start", messageMetadata: { ticker: "NVDA" } },
      { type: "reasoning-start", id: "r" },
      { type: "reasoning-delta", id: "r", delta: "Reasoning" },
      { type: "reasoning-end", id: "r" },
      { type: "text-start", id: "t" },
      { type: "text-delta", id: "t", delta: "Answer" },
      { type: "text-end", id: "t" },
      { type: "finish", finishReason: "stop" },
    ];

    const source = new ReadableStream<UIMessageChunk>({
      start(controller) {
        chunks.forEach((chunk) => controller.enqueue(chunk));
        controller.close();
      },
    });

    const reader = recoverStream(source, () => undefined).getReader();
    const actual: UIMessageChunk[] = [];

    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      actual.push(next.value);
    }

    expect(actual).toEqual(chunks);
  });

  it("closes partial text and appends a labelled fallback after a stream error", async () => {
    const source = new ReadableStream<UIMessageChunk>({
      start(controller) {
        controller.enqueue({ type: "start" });
        controller.enqueue({ type: "text-start", id: "partial" });
        controller.enqueue({
          type: "text-delta",
          id: "partial",
          delta: "Partial answer",
        });
        controller.enqueue({ type: "error", errorText: "upstream failed" });
        controller.enqueue({ type: "finish", finishReason: "error" });
        controller.close();
      },
    });

    const reader = recoverStream(source, () => "Built-in lesson").getReader();
    const chunks: UIMessageChunk[] = [];

    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      chunks.push(next.value);
    }

    expect(chunks).toContainEqual({ type: "text-end", id: "partial" });
    expect(chunks).toContainEqual({
      type: "text-delta",
      id: "stocky-educational-fallback",
      delta: "\n\nBuilt-in lesson",
    });
    expect(chunks.filter((chunk) => chunk.type === "error")).toHaveLength(0);
  });
});
