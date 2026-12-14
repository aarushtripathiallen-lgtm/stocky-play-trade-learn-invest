
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createUIMessageStreamResponse, streamText, type ModelMessage } from "ai";
import { isFallbackFailure } from "./educational-fallback";
import { recoverStream } from "./recover-stream";

export function createResponsesCall(
  request: Request,
  config: { apiKey: string; model: string },
  messages: ModelMessage[],
  instructions?: string,
  metadata?: Record<string, unknown>,
  fallback?: (error: unknown) => string,
) {
  const google = createGoogleGenerativeAI({
    apiKey: config.apiKey,
  });

  const result = streamText({
    model: google(config.model),
    messages,
    ...(instructions ? { system: instructions } : {}),
    abortSignal: request.signal,
    maxRetries: 0,
  });

  let streamError: unknown;

  return {
    result,
    response: () =>
      createUIMessageStreamResponse({
        stream: recoverStream(
          result.toUIMessageStream({
            sendReasoning: false,
            ...(metadata
              ? {
                  messageMetadata: ({ part }) =>
                    part.type === "start" ? metadata : undefined,
                }
              : {}),
            onError: (error) => {
              streamError = error;

              return "The AI service could not complete this request. Please try again later.";
            },
          }),
          () =>
            !request.signal.aborted &&
            fallback &&
            isFallbackFailure(streamError)
              ? fallback(streamError)
              : undefined,
        ),
      }),
  };
}
