import type { UIMessageChunk } from "ai";

/** Preserve all successful chunks; replace an upstream error with an explicitly labelled lesson. */
export function recoverStream(
  source: ReadableStream<UIMessageChunk>,
  recovery: () => string | undefined,
): ReadableStream<UIMessageChunk> {
  const reader = source.getReader();
  const openText = new Set<string>(),
    openReasoning = new Set<string>();
  let recovered = false;
  let started = false;
  return new ReadableStream<UIMessageChunk>({
    async pull(controller) {
      const emitRecovery = (text: string) => {
        if (!started) {
          controller.enqueue({ type: "start" });
          started = true;
        }
        for (const id of openText) controller.enqueue({ type: "text-end", id });
        for (const id of openReasoning) controller.enqueue({ type: "reasoning-end", id });
        openText.clear();
        openReasoning.clear();
        const id = "stocky-educational-fallback";
        controller.enqueue({ type: "text-start", id });
        controller.enqueue({ type: "text-delta", id, delta: `\n\n${text}` });
        controller.enqueue({ type: "text-end", id });
        recovered = true;
      };
      try {
        const next = await reader.read();
        if (next.done) {
          controller.close();
          return;
        }
        const chunk = next.value;
        if (chunk.type === "error") {
          const text = recovery();
          if (text && !recovered) {
            emitRecovery(text);
            return;
          }
        }
        if (chunk.type === "start") started = true;
        if (chunk.type === "text-start") openText.add(chunk.id);
        if (chunk.type === "text-end") openText.delete(chunk.id);
        if (chunk.type === "reasoning-start") openReasoning.add(chunk.id);
        if (chunk.type === "reasoning-end") openReasoning.delete(chunk.id);
        controller.enqueue(chunk);
      } catch (error) {
        const text = recovery();
        if (text && !recovered) {
          emitRecovery(text);
          controller.enqueue({ type: "finish", finishReason: "stop" });
          controller.close();
        } else controller.error(error);
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
}
