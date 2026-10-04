import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, type UIMessage } from "ai";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) return new Response("AI is not configured", { status: 401 });
        const { messages, language, context } = (await request.json()) as {
          messages: UIMessage[];
          language?: string;
          context?: string;
        };
        const { createResponsesCall } = await import("@/lib/ai/responses.server");
        const system = `You are Stocky AI Assistant, a friendly financial tutor for beginner retail investors on an educational paper-trading platform aligned with UN SDG-8 (financial inclusion).
Explain concepts simply, use short paragraphs and bullet points, give small examples. Never give personalised investment advice; remind users that this is education when relevant.
Always reply in ${language || "English"}.
What the user currently sees on screen (simulated data): ${context || "n/a"}`;
        const modelMessages = await convertToModelMessages(messages);
        const call = createResponsesCall(
          request,
          { baseURL: "https://ai.gateway.lovable.dev/v1", apiKey, model: "openai/gpt-6-astra" },
          [{ role: "system", content: system }, ...modelMessages],
        );
        return call.response();
      },
    },
  },
});
