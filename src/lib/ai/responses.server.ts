import { createOpenAI } from "@ai-sdk/openai";
import { createUIMessageStreamResponse, streamText, type ModelMessage } from "ai";
import { isFallbackFailure } from "./educational-fallback";
import { recoverStream } from "./recover-stream";

import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "./run-id.server";

export function createResponsesCall(
  request: Request,
  config: { baseURL: string; apiKey: string; model: string },
  messages: ModelMessage[],
  instructions?: string,
  metadata?: Record<string, unknown>,
  fallback?: (error: unknown) => string,
) {
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: `${config.baseURL.replace(/\/+$/, "").replace(/\/v1$/, "")}/v1`,
    apiKey: config.apiKey,
    headers: { "Lovable-API-Key": config.apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });
  const reasoning = config.model !== "openai/chat-latest";
  const result = streamText({
    model: provider.responses(config.model),
    messages,
    ...(instructions ? { instructions } : {}),
    abortSignal: request.signal,
    maxRetries: 0,
    providerOptions: {
      openai: {
        store: false,
        ...(reasoning
          ? {
              forceReasoning: true,
              reasoningEffort: "medium",
              reasoningSummary: "auto",
              include: ["reasoning.encrypted_content"],
            }
          : {}),
      },
    },
  });
  let streamError: unknown;
  return {
    result,
    response: () =>
      withLovableAiGatewayRunIdHeader(createUIMessageStreamResponse({ stream: recoverStream(result.toUIMessageStream({
        sendReasoning: true,
        ...(metadata ? { messageMetadata: ({ part }) => (part.type === "start" ? metadata : undefined) } : {}),
        onError: (error) => {
          streamError = error;
          const status = error && typeof error === "object" && "statusCode" in error ? error.statusCode : undefined;
          if (status === 401) return "The AI service is not configured correctly. Please contact the app owner.";
          if (status === 403) return "The AI provider denied this request. The app owner must restore access.";
          return "The AI service could not complete this request. Please try again later.";
        },
      }), () => !request.signal.aborted && fallback && isFallbackFailure(streamError) ? fallback(streamError) : undefined) }), runIdFetch),
  };
}
