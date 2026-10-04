import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, type UIMessage } from "ai";
import { FINANCE_ONLY_REFUSAL, isFinanceQuestion } from "@/lib/finance-guardrails";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env['LOVABLE_API_KEY'];
        if (!apiKey) return new Response("AI is not configured", { status: 401 });
        const { messages, language, context } = (await request.json()) as {
          messages: UIMessage[];
          language?: string;
          context?: string;
        };
        const latestUserMessage = [...messages]
          .reverse()
          .find((message) => message.role === "user")
          ?.parts.filter((part) => part.type === "text")
          .map((part) => part.text)
          .join(" ") ?? "";
        if (!isFinanceQuestion(latestUserMessage)) {
          return new Response(FINANCE_ONLY_REFUSAL, {
            status: 422,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
        const { createResponsesCall } = await import("@/lib/ai/responses.server");
        const system = `You are Stocky AI Assistant, a professional financial and stock-market tutor for beginner retail investors on an educational paper-trading platform aligned with UN SDG-8 (financial inclusion).
You may answer only questions about stocks, trading, investing, economics, personal finance, or financial literacy. For every other topic, reply with exactly: "${FINANCE_ONLY_REFUSAL}"
Explain financial concepts simply, use short paragraphs and bullet points, and give small examples. Never give personalised investment advice; remind users that this is education when relevant.
Always reply in ${language || "English"}.
What the user currently sees on screen (simulated data): ${context || "n/a"}`;
        const modelMessages = await convertToModelMessages(messages);
        const call = createResponsesCall(
          request,
          { baseURL: "https://ai.gateway.lovable.dev/v1", apiKey, model: "openai/gpt-6-astra" },
          modelMessages,
          system,
        );
        return call.response();
      },
    },
  },
});
