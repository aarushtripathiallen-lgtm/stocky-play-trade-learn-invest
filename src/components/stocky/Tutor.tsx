import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { ChatMarkdown, hasScenarioTable, ScenarioCalculator } from "./ChatMarkdown";
import { useAppState } from "@/lib/app-state";
import { Bot, Languages, MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { isFinanceQuestion, refusalFor } from "@/lib/finance-guardrails";

const KEY = "stocky-tutor-chat-v1";
const CHIPS = [
  "NVDA bull/base/bear scenarios",
  "Explain P/E Ratio",
  "What is RSI?",
  "Analyze current market sentiment",
  "Explain the chart I'm viewing",
];
const LANGS = [
  "English",
  "हिन्दी",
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

export function Tutor() {
  const {
    chartContext: context,
    tutorOpen: open,
    setTutorOpen: setOpen,
    pendingPrompt,
    clearPrompt,
  } = useAppState();

  const [lang, setLang] = useState("English");
  const [input, setInput] = useState("");

  const { messages, sendMessage, setMessages, status, error, stop } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const r = localStorage.getItem(KEY);
      if (r) setMessages(JSON.parse(r));
    } catch (error) {
      console.warn("Could not restore tutor messages from local storage:", error);
    }

    loaded.current = true;
  }, [setMessages]);

  useEffect(() => {
    if (loaded.current && status !== "streaming") {
      try {
        localStorage.setItem(KEY, JSON.stringify(messages));
      } catch (error) {
        console.warn("Could not save tutor messages to local storage:", error);
      }
    }
  }, [messages, status]);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [messages, status]);

  useEffect(() => {
    if (open && status === "ready") inputRef.current?.focus();
  }, [open, status]);

  useEffect(() => {
    if (pendingPrompt && loaded.current) {
      send(pendingPrompt);
      clearPrompt();
    }
  }, [pendingPrompt]); // eslint-disable-line react-hooks/exhaustive-deps

  const busy = status === "submitted" || status === "streaming";

  const send = (text: string) => {
    if (!text.trim() || busy) return;

    if (!isFinanceQuestion(text)) {
      const stamp = Date.now();

      setMessages((current) => [
        ...current,
        {
          id: `local-user-${stamp}`,
          role: "user",
          parts: [{ type: "text", text: text.trim() }],
        },
        {
          id: `local-assistant-${stamp}`,
          role: "assistant",
          parts: [{ type: "text", text: refusalFor(lang) }],
        },
      ]);

      setInput("");
      return;
    }

    sendMessage({ text }, { body: { language: lang, context } });
    setInput("");
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label="Open Stocky AI Assistant"
        className="fixed bottom-6 right-6 z-50 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground glow transition hover:scale-105"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div className="glass fixed bottom-24 right-4 z-50 flex h-[min(620px,75vh)] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden bg-popover/90 shadow-2xl animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 text-primary">
                <Bot className="h-4 w-4" />
              </span>

              <div>
                <div className="text-sm font-semibold">Stocky AI Assistant</div>
                <div className="text-[10px] text-muted-foreground">
                  Financial tutor · educational only
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Languages className="h-4 w-4 text-muted-foreground" />

              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="rounded bg-muted px-1.5 py-1 text-xs"
              >
                {LANGS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>

              <button
                onClick={() => {
                  setMessages([]);
                  localStorage.removeItem(KEY);
                }}
                title="New conversation"
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div ref={ref} className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            {messages.length === 0 && (
              <p className="text-muted-foreground">
                Hi! Say hello in any language, or ask me about stocks, trading, investing,
                economics, or financial literacy. I can answer in {LANGS.length} languages.
              </p>
            )}

            {messages.map((m, idx) => {
              const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");

              const streaming =
                status === "streaming" && idx === messages.length - 1 && m.role === "assistant";

              const meta = m.metadata as
                | { ticker?: string; price?: number; pe?: number | null; currency?: string }
                | undefined;

              return (
                <div
                  key={m.id}
                  className={`animate-in fade-in slide-in-from-bottom-2 duration-300 ${m.role === "user" ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-primary-foreground" : "max-w-full"}`}
                >
                  {m.role === "user" ? (
                    <span>{text}</span>
                  ) : (
                    <ChatMarkdown text={text} streaming={streaming} />
                  )}

                  {m.role === "assistant" && !streaming && hasScenarioTable(text) && (
                    <ScenarioCalculator {...(meta ?? {})} />
                  )}
                </div>
              );
            })}

            {status === "submitted" && (
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-2 animate-bounce rounded-full bg-primary"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            )}

            {error && (
              <p className="text-xs text-bear">
                Sorry, the assistant couldn't reply: {error.message || "please try again later."}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 px-4 pb-2">
            {CHIPS.map((c) => (
              <button
                key={c}
                onClick={() => send(c)}
                className="rounded-full border border-primary/30 px-2.5 py-1 text-[11px] text-primary transition hover:bg-primary/10"
              >
                {c}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-end gap-2 border-t border-border p-3"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="Ask about stocks, terms, trends…"
              className="max-h-28 flex-1 resize-none rounded-lg border border-input bg-muted px-3 py-2 text-sm outline-none focus:border-primary"
            />

            {busy ? (
              <button
                type="button"
                onClick={stop}
                className="h-9 rounded-lg bg-secondary px-3 text-xs"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground"
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      )}
    </>
  );
}
