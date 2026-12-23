
import { createFileRoute } from "@tanstack/react-router";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";

const SUPPORTED_LANGUAGES = [
  "English",
  "हिन्दी",
  "Hinglish",
  "Español",
  "Français",
  "Deutsch",
  "日本語",
  "中文",
  "العربية",
  "Português",
  "Kiswahili",
  "বাংলা",
  "தமிழ்",
];

export const Route = createFileRoute("/api/translate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const apiKey = process.env.GEMINI_API_KEY;

          if (!apiKey) {
            return Response.json(
              { error: "AI is not configured." },
              { status: 500 },
            );
          }

          const body = await request.json();

          const language = body.language;
          const messages = body.messages;

          if (
            typeof language !== "string" ||
            !SUPPORTED_LANGUAGES.includes(language) ||
            !Array.isArray(messages) ||
            messages.length > 40
          ) {
            return Response.json(
              { error: "Invalid translation request." },
              { status: 400 },
            );
          }

          const validMessages = messages.filter(
            (message: unknown) =>
              typeof message === "object" &&
              message !== null &&
              typeof (message as { id?: unknown }).id === "string" &&
              typeof (message as { text?: unknown }).text === "string",
          ) as { id: string; text: string }[];

          const totalLength = validMessages.reduce(
            (total, message) => total + message.text.length,
            0,
          );

          if (totalLength > 20000) {
            return Response.json(
              { error: "Conversation is too long to translate at once." },
              { status: 413 },
            );
          }

          if (validMessages.length === 0) {
            return Response.json({ translations: {} });
          }

          const google = createGoogleGenerativeAI({ apiKey });

          const prompt = validMessages
            .map(
              (message, index) =>
                `MESSAGE ${index + 1} (ID: ${message.id})\n${message.text}`,
            )
            .join("\n\n---\n\n");

          const languageInstructions =
            language === "Hinglish"
              ? `Translate into simple, conversational Hinglish.
Use everyday Hindi written in Roman/English letters.
Keep common financial terms such as stock, market, profit, loss,
investment, risk, trading and portfolio in English wherever natural.
Avoid difficult Hindi vocabulary. Make the explanation easy for
a beginner with limited financial knowledge.`
              : `Translate naturally into ${language}.
Use clear, beginner-friendly language.`;

          const result = await generateText({
            model: google("gemini-3.5-flash-lite"),
            system: `You are Stocky's financial education translation engine.

Translate every supplied message into the requested language.

${languageInstructions}

IMPORTANT RULES:
- Return valid JSON only.
- Use this exact structure:
  {"translations":{"MESSAGE_ID":"translated text"}}
- Preserve every message ID exactly.
- Do not omit any message.
- Preserve Markdown headings, lists, tables and bold formatting.
- Preserve financial figures, formulas, percentages, tickers and URLs.
- Never change the meaning or financial facts.
- Never add investment recommendations.
- Do not add explanations or commentary outside the JSON.
- Keep the translations easy to read.`,
            prompt,
          });

          let parsed: unknown;

          try {
            const cleaned = result.text
              .replace(/^```json\s*/i, "")
              .replace(/^```\s*/i, "")
              .replace(/\s*```$/, "");

            parsed = JSON.parse(cleaned);
          } catch {
            return Response.json(
              { error: "Translation response could not be processed." },
              { status: 502 },
            );
          }

          const translations =
            typeof parsed === "object" &&
            parsed !== null &&
            "translations" in parsed
              ? (parsed as { translations: unknown }).translations
              : null;

          if (
            typeof translations !== "object" ||
            translations === null ||
            Array.isArray(translations)
          ) {
            return Response.json(
              { error: "Invalid translation response." },
              { status: 502 },
            );
          }

          return Response.json({ translations });
        } catch (error) {
          console.error("Stocky translation error:", error);

          return Response.json(
            { error: "Translation service is temporarily unavailable." },
            { status: 500 },
          );
        }
      },
    },
  },
});
