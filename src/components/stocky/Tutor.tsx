
import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  Bot,
  History,
  Languages,
  MessageCircle,
  RotateCcw,
  Send,
  Trash2,
  X,
} from "lucide-react";

import {
  ChatMarkdown,
  hasScenarioTable,
  ScenarioCalculator,
} from "./ChatMarkdown";
import { isStockyFallbackResponse } from "@/lib/ai/educational-fallback";
import { useAppState } from "@/lib/app-state";
import { isFinanceQuestion, refusalFor } from "@/lib/finance-guardrails";
import { useAuth } from "@/lib/auth/AuthProvider";
import {
  createTutorConversation,
  deleteTutorConversation,
  listTutorConversations,
  loadTutorConversation,
  saveTutorConversation,
  type TutorConversation,
} from "@/lib/tutor/conversations";

const KEY = "stocky-tutor-chat-v1";
const TRANSLATION_KEY = "stocky-tutor-translations-v1";
const MESSAGE_LANGUAGE_KEY = "stocky-tutor-message-languages-v1";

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

type TranslationInput = {
  id: string;
  text: string;
};

function getMessageText(message: {
  parts: Array<{ type: string; text?: string }>;
}) {
  return message.parts
    .map((part) => (part.type === "text" ? part.text ?? "" : ""))
    .join("");
}

function splitTranslationBatches(messages: TranslationInput[]) {
  const batches: TranslationInput[][] = [];
  let batch: TranslationInput[] = [];
  let length = 0;

  for (const message of messages) {
    const messageLength = message.text.length;

    if (
      batch.length >= 20 ||
      (batch.length > 0 && length + messageLength > 18000)
    ) {
      batches.push(batch);
      batch = [];
      length = 0;
    }

    batch.push(message);
    length += messageLength;
  }

  if (batch.length > 0) {
    batches.push(batch);
  }

  return batches;
}

function readStringMap(value: unknown): Record<string, string> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === "string",
    ),
  );
}

function makeConversationTitle(
  messages: Array<{
    role: string;
    parts: Array<{ type: string; text?: string }>;
  }>,
) {
  const firstUserMessage = messages.find(
    (message) => message.role === "user",
  );

  const text = firstUserMessage
    ? getMessageText(firstUserMessage).replace(/\s+/g, " ").trim()
    : "";

  if (!text) return "New conversation";

  return text.length > 52
    ? `${text.slice(0, 49)}...`
    : text;
}

function formatConversationDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function Tutor() {
  const {
    chartContext: context,
    tutorOpen: open,
    setTutorOpen: setOpen,
    pendingPrompt,
    clearPrompt,
  } = useAppState();

  const {
    supabase,
    user,
    loading: authLoading,
  } = useAuth();

  const [lang, setLang] = useState("English");
  const [input, setInput] = useState("");

  const [translationCache, setTranslationCache] = useState<
    Record<string, string>
  >({});
  const [cacheReady, setCacheReady] = useState(false);
  const [translationLoading, setTranslationLoading] = useState(false);
  const [translationError, setTranslationError] = useState("");

  const [conversations, setConversations] = useState<
    TutorConversation[]
  >([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [persistenceError, setPersistenceError] = useState("");

  const {
    messages,
    sendMessage,
    setMessages,
    status,
    error,
    stop,
  } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const loaded = useRef(false);

  // Tracks which account or guest session owns the loaded chat state.
  const readyScopeRef = useRef<string | null>(null);

  // Invalidates asynchronous work when authentication changes.
  const authGenerationRef = useRef(0);

  // Keeps the currently active database conversation in sync with state.
  const activeConversationIdRef = useRef<string | null>(null);

  // Used to avoid overlapping database writes.
  const savePromiseRef = useRef<Promise<void> | null>(null);

  // Keep the latest messages available to asynchronous save operations.
  const latestMessagesRef = useRef(messages);
  latestMessagesRef.current = messages;

  // Translation cache used to prevent duplicate translation requests.
  const translationCacheRef = useRef<Record<string, string>>({});

  // Records the language in which each original answer was generated.
  const generatedLanguageRef = useRef<Record<string, string>>({});

  // Tracks the assistant response currently being generated.
  const pendingResponseRef = useRef<{
    language: string;
    existingAssistantIds: Set<string>;
  } | null>(null);

  // Prevents duplicate requests for the same language/message combination.
  const inFlightRef = useRef(new Set<string>());
  const failedTranslationRef = useRef(new Set<string>());

  // Invalidates outstanding translation requests when switching chats.
  const cacheEpochRef = useRef(0);

  const previousLanguageRef = useRef(lang);

  const currentScope = user?.id ?? "guest";

  const busy = status === "submitted" || status === "streaming";

  // ---------------------------------------------------------
  // Authentication-aware conversation initialization
  // ---------------------------------------------------------

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    const generation = ++authGenerationRef.current;
    const scope = user?.id ?? "guest";

    loaded.current = false;
    readyScopeRef.current = null;

    cacheEpochRef.current += 1;
    inFlightRef.current.clear();
    failedTranslationRef.current.clear();
    pendingResponseRef.current = null;

    activeConversationIdRef.current = null;
    setActiveConversationId(null);

    translationCacheRef.current = {};
    generatedLanguageRef.current = {};

    setMessages([]);
    setTranslationCache({});
    setConversations([]);
    setCacheReady(false);

    setTranslationError("");
    setPersistenceError("");
    setHistoryError("");

    setHistoryLoading(Boolean(user));

    const initialize = async () => {
      try {
        if (user) {
          if (!supabase) {
            throw new Error("Supabase is not initialized.");
          }

          // Old unscoped local data must not leak between accounts.
          localStorage.removeItem(KEY);
          localStorage.removeItem(TRANSLATION_KEY);
          localStorage.removeItem(MESSAGE_LANGUAGE_KEY);

          const savedConversations =
            await listTutorConversations(supabase);

          if (cancelled || generation !== authGenerationRef.current) {
            return;
          }

          setConversations(savedConversations);

          // Restore the most recently updated conversation.
          if (savedConversations.length > 0) {
            const latestConversation = savedConversations[0];

            const saved = await loadTutorConversation(
              supabase,
              latestConversation.id,
            );

            if (
              cancelled ||
              generation !== authGenerationRef.current
            ) {
              return;
            }

            setMessages(saved.messages as unknown as typeof messages);

            const translations = readStringMap(saved.translations);
            translationCacheRef.current = translations;
            setTranslationCache(translations);

            generatedLanguageRef.current = readStringMap(
              saved.message_languages,
            );

            activeConversationIdRef.current = saved.id;
            setActiveConversationId(saved.id);
          }
        } else {
          // Guest mode retains the previous local-storage behaviour.
          const savedMessages = localStorage.getItem(KEY);

          if (savedMessages) {
            const parsed: unknown = JSON.parse(savedMessages);

            if (Array.isArray(parsed)) {
              setMessages(parsed as typeof messages);
            }
          }

          const savedTranslations =
            localStorage.getItem(TRANSLATION_KEY);

          if (savedTranslations) {
            const parsed: unknown = JSON.parse(savedTranslations);
            const translations = readStringMap(parsed);

            translationCacheRef.current = translations;
            setTranslationCache(translations);
          }

          const savedLanguages = localStorage.getItem(
            MESSAGE_LANGUAGE_KEY,
          );

          if (savedLanguages) {
            const parsed: unknown = JSON.parse(savedLanguages);
            generatedLanguageRef.current = readStringMap(parsed);
          }
        }
      } catch (error) {
        console.error(
          "Could not initialize Stocky conversation history:",
          error,
        );

        if (user) {
          setHistoryError(
            "Could not load your saved conversations. Please refresh and try again.",
          );
        }
      } finally {
        if (
          !cancelled &&
          generation === authGenerationRef.current
        ) {
          readyScopeRef.current = scope;
          loaded.current = true;
          setCacheReady(true);
          setHistoryLoading(false);
        }
      }
    };

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id, supabase, setMessages]);

  // ---------------------------------------------------------
  // Guest-only local storage
  // ---------------------------------------------------------

  useEffect(() => {
    if (
      !cacheReady ||
      authLoading ||
      user ||
      readyScopeRef.current !== "guest" ||
      !loaded.current ||
      status === "streaming"
    ) {
      return;
    }

    try {
      localStorage.setItem(KEY, JSON.stringify(messages));
    } catch (error) {
      console.warn(
        "Could not save guest tutor messages:",
        error,
      );
    }
  }, [messages, status, cacheReady, authLoading, user]);

  useEffect(() => {
    if (
      !cacheReady ||
      user ||
      readyScopeRef.current !== "guest"
    ) {
      return;
    }

    try {
      localStorage.setItem(
        TRANSLATION_KEY,
        JSON.stringify(translationCache),
      );
    } catch (error) {
      console.warn(
        "Could not save guest translations:",
        error,
      );
    }
  }, [translationCache, cacheReady, user]);

  // ---------------------------------------------------------
  // Supabase conversation persistence
  // ---------------------------------------------------------

  const persistCurrentConversation = async (): Promise<void> => {
    if (
      !user ||
      !supabase ||
      !cacheReady ||
      readyScopeRef.current !== user.id
    ) {
      return;
    }

    // Wait for an existing write before taking a fresh snapshot.
    if (savePromiseRef.current) {
      await savePromiseRef.current;
    }

    const snapshot = latestMessagesRef.current;

    if (snapshot.length === 0) return;

    const ownerId = user.id;

    const saveTask = (async () => {
      let conversationId = activeConversationIdRef.current;
      let createdConversation: TutorConversation | null = null;

      try {
        // Create a database row the first time a signed-in user chats.
        if (!conversationId) {
          createdConversation = await createTutorConversation(
            supabase,
            ownerId,
            makeConversationTitle(snapshot),
          );

          if (readyScopeRef.current !== ownerId) return;

          conversationId = createdConversation.id;

          activeConversationIdRef.current = conversationId;
          setActiveConversationId(conversationId);
        }

        await saveTutorConversation(
          supabase,
          conversationId,
          {
            title: makeConversationTitle(snapshot),
            messages: snapshot as unknown[],
            translations: translationCacheRef.current,
            message_languages: generatedLanguageRef.current,
          },
        );

        if (
          readyScopeRef.current !== ownerId ||
          activeConversationIdRef.current !== conversationId
        ) {
          return;
        }

        const updatedAt = new Date().toISOString();

        setConversations((current) => {
          const existing = current.find(
            (conversation) => conversation.id === conversationId,
          );

          const summary: TutorConversation = {
            id: conversationId!,
            title: makeConversationTitle(snapshot),
            created_at:
              existing?.created_at ??
              createdConversation?.created_at ??
              updatedAt,
            updated_at: updatedAt,
          };

          return [
            summary,
            ...current.filter(
              (conversation) => conversation.id !== conversationId,
            ),
          ];
        });

        setPersistenceError("");
      } catch (error) {
        console.error("Could not save Stocky conversation:", error);

        if (readyScopeRef.current === ownerId) {
          setPersistenceError(
            "Your conversation could not be saved to your account. Check your connection and try again.",
          );
        }
      }
    })();

    savePromiseRef.current = saveTask;

    try {
      await saveTask;
    } finally {
      if (savePromiseRef.current === saveTask) {
        savePromiseRef.current = null;
      }
    }
  };

  // Save completed chats and updated translations automatically.
  useEffect(() => {
    if (
      !cacheReady ||
      authLoading ||
      !user ||
      !supabase ||
      readyScopeRef.current !== user.id ||
      status !== "ready" ||
      messages.length === 0
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      void persistCurrentConversation();
    }, 650);

    return () => window.clearTimeout(timer);
  }, [
    messages,
    translationCache,
    status,
    cacheReady,
    authLoading,
    user?.id,
    supabase,
  ]);

  // ---------------------------------------------------------
  // General interface effects
  // ---------------------------------------------------------

  useEffect(() => {
    ref.current?.scrollTo({
      top: ref.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, status, translationCache]);

  useEffect(() => {
    if (open && status === "ready" && cacheReady) {
      inputRef.current?.focus();
    }
  }, [open, status, cacheReady]);

  // Store the original language of a message independently.
  const rememberMessageLanguage = (
    messageId: string,
    language: string,
  ) => {
    generatedLanguageRef.current = {
      ...generatedLanguageRef.current,
      [messageId]: language,
    };

    if (!user) {
      try {
        localStorage.setItem(
          MESSAGE_LANGUAGE_KEY,
          JSON.stringify(generatedLanguageRef.current),
        );
      } catch (error) {
        console.warn(
          "Could not save Stocky message language:",
          error,
        );
      }
    }
  };

  // Detect newly generated assistant messages and remember
  // the language selected when the question was submitted.
  useEffect(() => {
    const pending = pendingResponseRef.current;

    if (!pending) return;

    const newAssistantMessage = messages.find(
      (message) =>
        message.role === "assistant" &&
        !pending.existingAssistantIds.has(message.id),
    );

    if (newAssistantMessage) {
      rememberMessageLanguage(
        newAssistantMessage.id,
        pending.language,
      );

      if (status === "ready") {
        pendingResponseRef.current = null;
      }
    } else if (status === "ready") {
      pendingResponseRef.current = null;
    }
  }, [messages, status]);

  // Clear previous translation errors when the user changes language.
  useEffect(() => {
    if (previousLanguageRef.current !== lang) {
      previousLanguageRef.current = lang;
      failedTranslationRef.current.clear();
      setTranslationError("");
    }

    if (lang === "English") {
      setTranslationLoading(false);
    }
  }, [lang]);

  // ---------------------------------------------------------
  // Translation system
  // ---------------------------------------------------------

  useEffect(() => {
    if (!cacheReady || lang === "English") {
      return;
    }

    const latestMessageId = messages[messages.length - 1]?.id;

    const assistantMessages: TranslationInput[] = messages
      .filter(
        (message) =>
          message.role === "assistant" &&
          !(
            status === "streaming" &&
            message.id === latestMessageId
          ),
      )
      .map((message) => ({
        id: message.id,
        text: getMessageText(message),
      }))
      .filter((message) => message.text.trim().length > 0);

    const missingTranslations = assistantMessages.filter(
      (message) => {
        const key = `${lang}::${message.id}`;

        if (
          translationCacheRef.current[key] !== undefined ||
          inFlightRef.current.has(key) ||
          failedTranslationRef.current.has(key)
        ) {
          return false;
        }

        const originalLanguage =
          generatedLanguageRef.current[message.id];

        const isFallback = isStockyFallbackResponse(message.text);

        if (originalLanguage === lang && !isFallback) {
          return false;
        }

        return true;
      },
    );

    if (missingTranslations.length === 0) {
      if (inFlightRef.current.size === 0) {
        setTranslationLoading(false);
      }
      return;
    }

    const batches = splitTranslationBatches(missingTranslations);
    const allKeys = missingTranslations.map(
      (message) => `${lang}::${message.id}`,
    );

    allKeys.forEach((key) => inFlightRef.current.add(key));

    const requestLanguage = lang;
    const requestEpoch = cacheEpochRef.current;

    setTranslationLoading(true);
    setTranslationError("");

    const translate = async () => {
      for (const batch of batches) {
        if (requestEpoch !== cacheEpochRef.current) return;

        try {
          const response = await fetch("/api/translate", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              language: requestLanguage,
              messages: batch,
            }),
          });

          if (!response.ok) {
            throw new Error(
              `Translation request failed (${response.status}).`,
            );
          }

          const data = (await response.json()) as {
            translations?: Record<string, unknown>;
          };

          if (
            !data.translations ||
            typeof data.translations !== "object" ||
            Array.isArray(data.translations)
          ) {
            throw new Error("Invalid translation response.");
          }

          const newTranslations: Record<string, string> = {};

          for (const message of batch) {
            const translated = data.translations[message.id];

            if (
              typeof translated === "string" &&
              translated.trim().length > 0
            ) {
              newTranslations[
                `${requestLanguage}::${message.id}`
              ] = translated;
            }
          }

          if (Object.keys(newTranslations).length !== batch.length) {
            throw new Error(
              "The translation service did not translate every message.",
            );
          }

          if (requestEpoch === cacheEpochRef.current) {
            const updatedCache = {
              ...translationCacheRef.current,
              ...newTranslations,
            };

            translationCacheRef.current = updatedCache;
            setTranslationCache(updatedCache);
          }
        } catch (error) {
          if (requestEpoch === cacheEpochRef.current) {
            for (const message of batch) {
              failedTranslationRef.current.add(
                `${requestLanguage}::${message.id}`,
              );
            }

            if (previousLanguageRef.current === requestLanguage) {
              console.error("Stocky translation error:", error);
              setTranslationError(
                "Some answers could not be translated. Your original answers are safe. Switch languages and try again.",
              );
            }
          }
        } finally {
          for (const message of batch) {
            inFlightRef.current.delete(
              `${requestLanguage}::${message.id}`,
            );
          }
        }
      }

      if (
        requestEpoch === cacheEpochRef.current &&
        inFlightRef.current.size === 0
      ) {
        setTranslationLoading(false);
      }
    };

    void translate();
  }, [lang, messages, status, cacheReady]);

  // ---------------------------------------------------------
  // Conversation history actions
  // ---------------------------------------------------------

  const openConversation = async (conversationId: string) => {
    if (!supabase || !user || busy || historyLoading) return;

    const generation = authGenerationRef.current;

    cacheEpochRef.current += 1;
    inFlightRef.current.clear();
    failedTranslationRef.current.clear();
    pendingResponseRef.current = null;

    loaded.current = false;
    readyScopeRef.current = null;
    setCacheReady(false);

    setHistoryLoading(true);
    setHistoryError("");
    setTranslationError("");
    setPersistenceError("");

    try {
      const saved = await loadTutorConversation(
        supabase,
        conversationId,
      );

      if (
        generation !== authGenerationRef.current ||
        !user
      ) {
        return;
      }

      const translations = readStringMap(saved.translations);

      translationCacheRef.current = translations;
      generatedLanguageRef.current = readStringMap(
        saved.message_languages,
      );

      setTranslationCache(translations);
      setMessages(saved.messages as unknown as typeof messages);

      activeConversationIdRef.current = saved.id;
      setActiveConversationId(saved.id);

      setHistoryOpen(false);
    } catch (error) {
      console.error("Could not open Stocky conversation:", error);
      setHistoryError(
        "This conversation could not be opened. Please try again.",
      );
    } finally {
      if (generation === authGenerationRef.current) {
        readyScopeRef.current = user.id;
        loaded.current = true;
        setCacheReady(true);
        setHistoryLoading(false);
      }
    }
  };

  const removeConversation = async (conversationId: string) => {
    if (!supabase || !user || busy || historyLoading) return;

    try {
      await deleteTutorConversation(supabase, conversationId);

      setConversations((current) =>
        current.filter(
          (conversation) => conversation.id !== conversationId,
        ),
      );

      if (activeConversationIdRef.current === conversationId) {
        cacheEpochRef.current += 1;
        inFlightRef.current.clear();
        failedTranslationRef.current.clear();
        pendingResponseRef.current = null;

        activeConversationIdRef.current = null;
        setActiveConversationId(null);

        translationCacheRef.current = {};
        generatedLanguageRef.current = {};

        setMessages([]);
        setTranslationCache({});
        setTranslationError("");
      }

      setHistoryError("");
    } catch (error) {
      console.error("Could not delete Stocky conversation:", error);
      setHistoryError(
        "The conversation could not be deleted. Please try again.",
      );
    }
  };

  // ---------------------------------------------------------
  // New conversation
  // ---------------------------------------------------------

  const startNewConversation = async () => {
    if (busy) return;

    // Preserve the previous conversation before clearing the screen.
    if (user && supabase) {
      await persistCurrentConversation();
    }

    cacheEpochRef.current += 1;
    inFlightRef.current.clear();
    failedTranslationRef.current.clear();
    pendingResponseRef.current = null;

    activeConversationIdRef.current = null;
    setActiveConversationId(null);

    generatedLanguageRef.current = {};
    translationCacheRef.current = {};

    setMessages([]);
    setTranslationCache({});
    setTranslationError("");
    setTranslationLoading(false);
    setPersistenceError("");
    setInput("");
    setHistoryOpen(false);

    if (!user) {
      localStorage.removeItem(KEY);
      localStorage.removeItem(TRANSLATION_KEY);
      localStorage.removeItem(MESSAGE_LANGUAGE_KEY);
    }
  };

  // ---------------------------------------------------------
  // Message sending
  // ---------------------------------------------------------

  const send = (text: string) => {
    const question = text.trim();

    if (!question || busy || !cacheReady || authLoading) return;

    if (!isFinanceQuestion(question)) {
      const stamp = Date.now();
      const userId = `local-user-${stamp}`;
      const assistantId = `local-assistant-${stamp}`;

      setMessages((current) => [
        ...current,
        {
          id: userId,
          role: "user",
          parts: [{ type: "text", text: question }],
        },
        {
          id: assistantId,
          role: "assistant",
          parts: [{ type: "text", text: refusalFor(lang) }],
        },
      ]);

      rememberMessageLanguage(assistantId, lang);
      setInput("");
      return;
    }

    pendingResponseRef.current = {
      language: lang,
      existingAssistantIds: new Set(
        messages
          .filter((message) => message.role === "assistant")
          .map((message) => message.id),
      ),
    };

    sendMessage(
      { text: question },
      {
        body: {
          language: lang,
          context,
        },
      },
    );

    setInput("");
  };

  // Handle prompts sent from other Stocky components.
  useEffect(() => {
    if (pendingPrompt && cacheReady && !authLoading) {
      send(pendingPrompt);
      clearPrompt();
    }
  }, [pendingPrompt, cacheReady, authLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------------------------------------------------
  // User interface
  // ---------------------------------------------------------

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open Stocky AI Assistant"
          className="fixed bottom-6 right-6 z-50 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-2xl transition hover:scale-105"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 p-2 backdrop-blur-md sm:p-4 lg:p-6">
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Stocky AI Assistant"
            className="glass relative flex h-[calc(100dvh-1rem)] w-full max-w-[1200px] flex-col overflow-hidden rounded-xl border border-border bg-popover/95 shadow-2xl animate-in fade-in zoom-in-95 duration-200 sm:h-[calc(100dvh-2rem)] sm:rounded-2xl"
          >
            {/* Header */}
            <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                  <Bot className="h-6 w-6" />
                </span>

                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold tracking-tight sm:text-lg">
                    Stocky AI Assistant
                  </h2>

                  <p className="text-xs text-muted-foreground">
                    Your financial learning companion · Educational only
                  </p>

                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] text-muted-foreground">
                      {authLoading
                        ? "Connecting account..."
                        : user
                          ? "Cloud history enabled"
                          : "Guest session"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Conversation history */}
                <button
                  onClick={() => setHistoryOpen((value) => !value)}
                  title="Conversation history"
                  aria-label="Toggle conversation history"
                  aria-expanded={historyOpen}
                  className={`grid h-9 w-9 place-items-center rounded-lg transition ${
                    historyOpen
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <History className="h-4 w-4" />
                </button>

                {/* Language selector */}
                <div className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-2 py-1.5">
                  <Languages className="h-4 w-4 shrink-0 text-muted-foreground" />

                  <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                    aria-label="Assistant language"
                    className="max-w-[110px] bg-transparent text-xs outline-none sm:max-w-[130px]"
                  >
                    {LANGS.map((language) => (
                      <option key={language} value={language}>
                        {language}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => void startNewConversation()}
                  disabled={busy || !cacheReady}
                  title="New conversation"
                  aria-label="Start a new conversation"
                  className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setOpen(false)}
                  title="Close assistant"
                  aria-label="Close Stocky AI Assistant"
                  className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </header>

            {/* Conversation history drawer */}
            {historyOpen && (
              <aside className="absolute bottom-0 left-0 top-[76px] z-30 flex w-[min(340px,90%)] flex-col border-r border-border bg-popover shadow-2xl">
                <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-4">
                  <div>
                    <h3 className="text-sm font-bold">
                      Conversation history
                    </h3>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {user
                        ? `${conversations.length} saved conversations`
                        : "Available with an account"}
                    </p>
                  </div>

                  <button
                    onClick={() => setHistoryOpen(false)}
                    aria-label="Close conversation history"
                    className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {authLoading || historyLoading ? (
                  <div className="p-5 text-sm text-muted-foreground">
                    Loading your conversations...
                  </div>
                ) : !user ? (
                  <div className="p-5">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Sign in to save conversations to your account and
                      access them across sessions.
                    </p>
                    <a
                      href="/auth"
                      className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                    >
                      Sign in or create account
                    </a>
                  </div>
                ) : (
                  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
                    {historyError && (
                      <p
                        role="alert"
                        className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
                      >
                        {historyError}
                      </p>
                    )}

                    {conversations.length === 0 && (
                      <div className="px-3 py-8 text-center">
                        <History className="mx-auto h-8 w-8 text-muted-foreground/50" />
                        <p className="mt-3 text-sm font-medium">
                          No saved conversations yet
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Your conversations will appear here after you
                          start chatting.
                        </p>
                      </div>
                    )}

                    {conversations.map((conversation) => (
                      <div
                        key={conversation.id}
                        className={`flex items-center gap-1 rounded-xl border transition ${
                          activeConversationId === conversation.id
                            ? "border-primary/40 bg-primary/5"
                            : "border-transparent hover:border-border hover:bg-muted/50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            void openConversation(conversation.id)
                          }
                          disabled={historyLoading || busy}
                          className="min-w-0 flex-1 px-3 py-3 text-left disabled:opacity-50"
                        >
                          <span className="block truncate text-sm font-medium">
                            {conversation.title}
                          </span>
                          <span className="mt-1 block text-[10px] text-muted-foreground">
                            {formatConversationDate(
                              conversation.updated_at,
                            )}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void removeConversation(conversation.id)
                          }
                          disabled={historyLoading || busy}
                          title="Delete conversation"
                          aria-label={`Delete ${conversation.title}`}
                          className="mr-2 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {user && (
                  <div className="shrink-0 border-t border-border p-3">
                    <button
                      type="button"
                      onClick={() => void startNewConversation()}
                      disabled={busy || !cacheReady}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-40"
                    >
                      <MessageCircle className="h-4 w-4" />
                      New conversation
                    </button>
                  </div>
                )}
              </aside>
            )}

            {/* Main conversation area */}
            <div
              ref={ref}
              aria-live="polite"
              className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-7 lg:px-10"
            >
              <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
                {!cacheReady && (
                  <div className="my-auto flex min-h-[260px] items-center justify-center text-sm text-muted-foreground">
                    Preparing your Stocky assistant...
                  </div>
                )}

                {persistenceError && (
                  <div
                    role="status"
                    className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                  >
                    {persistenceError}
                  </div>
                )}

                {translationLoading && (
                  <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary">
                    <Languages className="h-4 w-4 animate-pulse" />
                    Translating previous answers into {lang}...
                  </div>
                )}

                {translationError && (
                  <div
                    role="status"
                    className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                  >
                    {translationError}
                  </div>
                )}

                {cacheReady && messages.length === 0 && (
                  <div className="my-auto flex min-h-[300px] flex-col items-center justify-center text-center">
                    <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                      <Bot className="h-9 w-9" />
                    </div>

                    <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      Where Money Meets Intelligence.
                    </h3>

                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                      Hello! I'm Stocky, your AI financial learning
                      companion. Ask me about stocks, cryptocurrency,
                      investing concepts, technical indicators, market
                      sentiment, economics, or financial literacy.
                    </p>

                    <p className="mt-3 text-xs text-muted-foreground">
                      Choose a suggested question below or type your own.
                      I can respond in {LANGS.length} languages.
                    </p>

                    <div className="mt-7 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
                      {CHIPS.map((chip) => (
                        <button
                          key={chip}
                          onClick={() => send(chip)}
                          disabled={busy}
                          className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-left text-sm transition hover:border-primary/50 hover:bg-primary/5 disabled:opacity-50"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>

                    <p className="mt-6 text-[10px] text-muted-foreground">
                      Stocky provides educational information, not
                      personalized investment advice.
                    </p>
                  </div>
                )}

                {messages.map((message, index) => {
                  const originalText = getMessageText(message);

                  const streaming =
                    status === "streaming" &&
                    index === messages.length - 1 &&
                    message.role === "assistant";

                  const cacheKey = `${lang}::${message.id}`;

                  const displayedText =
                    message.role === "assistant" &&
                    lang !== "English" &&
                    !streaming
                      ? translationCache[cacheKey] ?? originalText
                      : originalText;

                  const meta = message.metadata as
                    | {
                        ticker?: string;
                        price?: number;
                        pe?: number | null;
                        currency?: string;
                      }
                    | undefined;

                  return (
                    <div
                      key={message.id}
                      className={
                        message.role === "user"
                          ? "ml-auto max-w-[90%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-primary-foreground shadow-sm sm:max-w-[78%]"
                          : "w-full"
                      }
                    >
                      {message.role === "user" ? (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">
                          {originalText}
                        </p>
                      ) : (
                        <div className="min-w-0">
                          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary">
                            <Bot className="h-4 w-4" />
                            STOCKY AI
                          </div>

                          <ChatMarkdown
                            text={displayedText}
                            streaming={streaming}
                          />
                        </div>
                      )}

                      {message.role === "assistant" &&
                        !streaming &&
                        hasScenarioTable(originalText) && (
                          <ScenarioCalculator {...(meta ?? {})} />
                        )}
                    </div>
                  );
                })}

                {status === "submitted" && (
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <Bot className="h-4 w-4 text-primary" />
                    <span>Stocky is thinking</span>
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="h-2 w-2 animate-bounce rounded-full bg-primary"
                          style={{
                            animationDelay: `${i * 0.15}s`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-bear"
                  >
                    <p className="font-semibold">
                      The assistant couldn't complete your request.
                    </p>
                    <p className="mt-1 text-xs">
                      {error.message || "Please try again later."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Suggested prompts */}
            {messages.length > 0 && (
              <div className="shrink-0 border-t border-border/50 px-4 pt-3 sm:px-6">
                <div className="mx-auto flex max-w-4xl flex-wrap gap-2">
                  {CHIPS.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => send(chip)}
                      disabled={busy || !cacheReady}
                      className="rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-[11px] text-primary transition hover:bg-primary/10 disabled:opacity-40"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Message composer */}
            <div className="shrink-0 border-t border-border bg-background/40 px-3 py-3 sm:px-6 sm:py-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="mx-auto flex w-full max-w-4xl items-end gap-2 sm:gap-3"
              >
                <textarea
                  ref={inputRef}
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder="Ask Stocky about markets, financial concepts, or trends..."
                  aria-label="Type your message"
                  disabled={!cacheReady || authLoading}
                  className="max-h-32 min-h-12 flex-1 resize-y rounded-xl border border-input bg-muted/60 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary/30 disabled:opacity-60"
                />

                {busy ? (
                  <button
                    type="button"
                    onClick={stop}
                    className="h-12 shrink-0 rounded-xl bg-secondary px-4 text-sm font-medium transition hover:bg-secondary/80"
                  >
                    Stop
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim() || !cacheReady || authLoading}
                    aria-label="Send message"
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                )}
              </form>

              <p className="mt-2 text-center text-[10px] text-muted-foreground">
                Enter to send · Shift + Enter for a new line ·
                Educational information only
              </p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
