
import { useSyncExternalStore } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  ALL_LESSONS,
  MODULES,
  TOTAL_LESSONS,
  type QuizLevel,
} from "./curriculum";

const STORAGE_KEY = "stocky-learn-progress";
const VERSION = 1;

export type StoredQuizScore = { latest: number; best: number };

export type StoredProgress = {
  version: number;
  completedLessons: string[];
  quizAttempts: number;
  quizScores: Partial<Record<QuizLevel, StoredQuizScore>>;
  achievements: string[];
  updatedAt: string;
};

export type LearningStats = {
  completed: number;
  total: number;
  percent: number;
  quizAttempts: number;
  recommendedSlug: string | null;
};

export type LearningProgressSyncStatus =
  | "guest"
  | "loading"
  | "saving"
  | "synced"
  | "error";

export const ACHIEVEMENTS: {
  id: string;
  title: string;
  description: string;
}[] = [
  {
    id: "first-quiz",
    title: "First Quiz Completed",
    description: "Finish any quiz round in the Quiz Arena.",
  },
  {
    id: "market-basics",
    title: "Market Basics Mastered",
    description: "Complete every lesson in Module 1 — Stock Market Fundamentals.",
  },
  {
    id: "fundamental-analyst",
    title: "Fundamental Analyst",
    description:
      "Complete every lesson in Module 3 — Fundamental Analysis and Valuation.",
  },
  {
    id: "risk-awareness",
    title: "Risk Awareness Achieved",
    description:
      "Complete every lesson in Module 4 — Risk Management and Diversification.",
  },
  {
    id: "learning-champion",
    title: "Financial Learning Champion",
    description:
      "Complete all 35 lessons and score at least 70% in any quiz tier.",
  },
];

export const EMPTY_PROGRESS: StoredProgress = {
  version: VERSION,
  completedLessons: [],
  quizAttempts: 0,
  quizScores: {},
  achievements: [],
  updatedAt: "",
};

const KNOWN_LESSONS = new Set(ALL_LESSONS.map((lesson) => lesson.slug));
const KNOWN_LEVELS = new Set<QuizLevel>(["novice", "investor", "pro"]);
const KNOWN_ACHIEVEMENTS = new Set(
  ACHIEVEMENTS.map((achievement) => achievement.id),
);

const clampPercent = (value: unknown): number => {
  const number =
    typeof value === "number" && Number.isFinite(value) ? value : 0;

  return Math.min(100, Math.max(0, Math.round(number)));
};

function emptyProgress(): StoredProgress {
  return {
    version: VERSION,
    completedLessons: [],
    quizAttempts: 0,
    quizScores: {},
    achievements: [],
    updatedAt: "",
  };
}

/** Coerce anything, including corrupted storage, into valid progress. */
export function normalizeProgress(raw: unknown): StoredProgress {
  if (
    !raw ||
    typeof raw !== "object" ||
    Array.isArray(raw)
  ) {
    return emptyProgress();
  }

  const record = raw as Partial<StoredProgress> &
    Record<string, unknown>;

  const completedLessons = Array.isArray(record.completedLessons)
    ? [
        ...new Set(
          record.completedLessons.filter(
            (slug): slug is string =>
              typeof slug === "string" && KNOWN_LESSONS.has(slug),
          ),
        ),
      ]
    : [];

  const quizScores: StoredProgress["quizScores"] = {};

  if (
    record.quizScores &&
    typeof record.quizScores === "object" &&
    !Array.isArray(record.quizScores)
  ) {
    for (const [level, value] of Object.entries(
      record.quizScores as Record<string, unknown>,
    )) {
      if (
        !KNOWN_LEVELS.has(level as QuizLevel) ||
        !value ||
        typeof value !== "object" ||
        Array.isArray(value)
      ) {
        continue;
      }

      const score = value as Record<string, unknown>;

      quizScores[level as QuizLevel] = {
        latest: clampPercent(score.latest),
        best: clampPercent(score.best),
      };
    }
  }

  return {
    version: VERSION,
    completedLessons,
    quizAttempts:
      typeof record.quizAttempts === "number" &&
      Number.isFinite(record.quizAttempts) &&
      record.quizAttempts >= 0
        ? Math.floor(record.quizAttempts)
        : 0,
    quizScores,
    achievements: Array.isArray(record.achievements)
      ? [
          ...new Set(
            record.achievements.filter(
              (achievement): achievement is string =>
                typeof achievement === "string" &&
                KNOWN_ACHIEVEMENTS.has(achievement),
            ),
          ),
        ]
      : [],
    updatedAt:
      typeof record.updatedAt === "string" ? record.updatedAt : "",
  };
}

/** Pure: mark one lesson complete. */
export function applyLessonCompletion(
  state: StoredProgress,
  slug: string,
): StoredProgress {
  if (
    !KNOWN_LESSONS.has(slug) ||
    state.completedLessons.includes(slug)
  ) {
    return state;
  }

  const next: StoredProgress = {
    ...state,
    completedLessons: [...state.completedLessons, slug],
    updatedAt: new Date().toISOString(),
  };

  return {
    ...next,
    achievements: computeAchievements(next),
  };
}

/** Pure: record a finished quiz round. */
export function applyQuizResult(
  state: StoredProgress,
  level: QuizLevel,
  correct: number,
  total: number,
): {
  state: StoredProgress;
  newlyUnlocked: string[];
} {
  const percent =
    total > 0
      ? Math.min(100, Math.max(0, Math.round((correct / total) * 100)))
      : 0;

  const previousScore = state.quizScores[level];

  const next: StoredProgress = {
    ...state,
    quizAttempts: state.quizAttempts + 1,
    quizScores: {
      ...state.quizScores,
      [level]: {
        latest: percent,
        best: Math.max(percent, previousScore?.best ?? 0),
      },
    },
    updatedAt: new Date().toISOString(),
  };

  const withAchievements = {
    ...next,
    achievements: computeAchievements(next),
  };

  const newlyUnlocked = withAchievements.achievements.filter(
    (achievement) => !state.achievements.includes(achievement),
  );

  return {
    state: withAchievements,
    newlyUnlocked,
  };
}

/** Pure: calculate achievements earned by a progress record. */
export function computeAchievements(state: StoredProgress): string[] {
  const completed = new Set(state.completedLessons);
  const earned: string[] = [];

  if (state.quizAttempts >= 1) {
    earned.push("first-quiz");
  }

  const moduleComplete = (id: number) =>
    MODULES.find((module) => module.id === id)?.lessons.every(
      (lesson) => completed.has(lesson.slug),
    ) ?? false;

  if (moduleComplete(1)) earned.push("market-basics");
  if (moduleComplete(3)) earned.push("fundamental-analyst");
  if (moduleComplete(4)) earned.push("risk-awareness");

  const allLessonsComplete = completed.size >= TOTAL_LESSONS;

  const anyQuizPassed = Object.values(state.quizScores).some(
    (score) => (score?.best ?? 0) >= 70,
  );

  if (allLessonsComplete && anyQuizPassed) {
    earned.push("learning-champion");
  }

  return earned;
}

/** Pure: headline numbers for the Learning Centre dashboard. */
export function deriveStats(state: StoredProgress): LearningStats {
  const completed = state.completedLessons.length;

  const recommendedSlug =
    ALL_LESSONS.find(
      (lesson) => !state.completedLessons.includes(lesson.slug),
    )?.slug ?? null;

  return {
    completed,
    total: TOTAL_LESSONS,
    percent:
      TOTAL_LESSONS > 0
        ? Math.round((completed / TOTAL_LESSONS) * 100)
        : 0,
    quizAttempts: state.quizAttempts,
    recommendedSlug,
  };
}

// ---------------------------------------------------------
// Local storage
// ---------------------------------------------------------

function readStorage(): StoredProgress {
  if (typeof window === "undefined") {
    return emptyProgress();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return emptyProgress();
    }

    return normalizeProgress(JSON.parse(raw));
  } catch {
    return emptyProgress();
  }
}

function writeStorage(progress: StoredProgress): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(progress),
    );
  } catch {
    // Progress remains available in memory if browser storage is unavailable.
  }
}

// ---------------------------------------------------------
// Shared reactive store and cloud synchronization
// ---------------------------------------------------------

type ProgressMutation = (
  base: StoredProgress,
) => StoredProgress;

let state: StoredProgress | null = null;

const listeners = new Set<() => void>();

let activeUserId: string | null = null;
let cloudClient: SupabaseClient | null = null;
let cloudReady = false;

let syncStatus: LearningProgressSyncStatus = "guest";
let syncError: string | null = null;

let syncGeneration = 0;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

let saveQueue: Promise<void> = Promise.resolve();

const pendingMutations: ProgressMutation[] = [];

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

function current(): StoredProgress {
  if (!state) {
    state = readStorage();
  }

  return state;
}

function scheduleCloudSave(): void {
  if (!activeUserId || !cloudClient || !cloudReady) {
    return;
  }

  if (saveTimer) {
    clearTimeout(saveTimer);
  }

  syncStatus = "saving";
  syncError = null;
  notify();

  const ownerId = activeUserId;
  const client = cloudClient;
  const generation = syncGeneration;

  saveTimer = setTimeout(() => {
    saveTimer = null;

    const snapshot = normalizeProgress(current());

    saveQueue = saveQueue
      .catch(() => undefined)
      .then(async () => {
        if (
          generation !== syncGeneration ||
          activeUserId !== ownerId ||
          !cloudReady
        ) {
          return;
        }

        const { error } = await client
          .from("learning_progress")
          .upsert(
            {
              user_id: ownerId,
              progress: snapshot,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: "user_id",
            },
          );

        if (error) {
          throw error;
        }

        if (
          generation === syncGeneration &&
          activeUserId === ownerId
        ) {
          syncStatus = "synced";
          syncError = null;
          notify();
        }
      })
      .catch((error: unknown) => {
        console.error(
          "Could not synchronize Stocky learning progress:",
          error,
        );

        if (
          generation === syncGeneration &&
          activeUserId === ownerId
        ) {
          syncStatus = "error";
          syncError =
            "Your learning progress could not be synchronized. Check your connection and try again.";
          notify();
        }
      });
  }, 500);
}

function commit(
  next: StoredProgress,
  mutation: ProgressMutation,
): void {
  state = next;

  if (!activeUserId) {
    writeStorage(next);
  } else if (cloudReady) {
    scheduleCloudSave();
  } else if (syncStatus === "loading") {
    // Preserve actions made while the initial cloud record is loading.
    pendingMutations.push(mutation);
  }

  notify();
}

/**
 * Connect the progress store to the currently authenticated account.
 *
 * Existing guest progress is migrated only when the account has no
 * cloud record. Existing account data always takes precedence.
 */
export async function configureLearningProgressAccount(
  supabase: SupabaseClient,
  userId: string | null,
): Promise<void> {
  if (
    userId === activeUserId &&
    (userId === null ||
      syncStatus === "loading" ||
      syncStatus === "synced" ||
      syncStatus === "saving")
  ) {
    return;
  }

  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }

  const previousUserId = activeUserId;
  const guestSnapshot =
    previousUserId === null
      ? normalizeProgress(current())
      : null;

  const sameAccountRetry =
    userId !== null && userId === previousUserId;

  if (!sameAccountRetry) {
    pendingMutations.length = 0;
  }

  const generation = ++syncGeneration;

  activeUserId = userId;
  cloudClient = userId ? supabase : null;
  cloudReady = false;

  if (!userId) {
    pendingMutations.length = 0;

    state = readStorage();
    syncStatus = "guest";
    syncError = null;

    notify();
    return;
  }

  // Do not briefly display another account's progress.
  state = emptyProgress();
  syncStatus = "loading";
  syncError = null;
  notify();

  try {
    const { data, error } = await supabase
      .from("learning_progress")
      .select("progress")
      .eq("user_id", userId)
      .maybeSingle();

    if (generation !== syncGeneration) return;

    if (error) {
      throw error;
    }

    let loadedProgress: StoredProgress;

    if (data) {
      // Existing cloud data is authoritative for this account.
      loadedProgress = normalizeProgress(data.progress);
    } else {
      // First-time account: migrate guest progress if available.
      loadedProgress = guestSnapshot ?? emptyProgress();

      const { error: insertError } = await supabase
        .from("learning_progress")
        .upsert(
          {
            user_id: userId,
            progress: loadedProgress,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "user_id",
          },
        );

      if (generation !== syncGeneration) return;

      if (insertError) {
        throw insertError;
      }
    }

    // Apply any lesson completions or quiz attempts made while loading.
    const mutations = [...pendingMutations];
    pendingMutations.length = 0;

    state = mutations.reduce(
      (progress, mutation) => mutation(progress),
      loadedProgress,
    );

    cloudReady = true;
    syncStatus = "synced";
    syncError = null;

    notify();

    if (mutations.length > 0) {
      scheduleCloudSave();
    }
  } catch (error) {
    console.error(
      "Could not load Stocky learning progress:",
      error,
    );

    if (generation === syncGeneration) {
      cloudReady = false;
      state = emptyProgress();
      syncStatus = "error";
      syncError =
        "Your learning progress could not be loaded. Check your connection and try again.";
      notify();
    }
  }
}

/** Retry synchronization after a cloud error. */
export function retryLearningProgressSync(): void {
  if (activeUserId && cloudClient) {
    void configureLearningProgressAccount(
      cloudClient,
      activeUserId,
    );
  }
}

export function subscribeLearnProgress(
  listener: () => void,
): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getLearnProgressSnapshot(): StoredProgress {
  return current();
}

export function getServerLearnProgressSnapshot(): StoredProgress {
  return EMPTY_PROGRESS;
}

export function getLearningProgressSyncStatus():
  LearningProgressSyncStatus {
  return syncStatus;
}

export function getServerLearningProgressSyncStatus():
  LearningProgressSyncStatus {
  return "guest";
}

export function getLearningProgressSyncError(): string | null {
  return syncError;
}

// ---------------------------------------------------------
// Client actions
// ---------------------------------------------------------

/** Complete a lesson. Duplicate lesson completions are ignored. */
export function completeLesson(slug: string): void {
  const mutation: ProgressMutation = (base) =>
    applyLessonCompletion(base, slug);

  const previous = current();
  const next = mutation(previous);

  if (next === previous) return;

  commit(next, mutation);
}

/** Record a finished quiz round and return new achievement IDs. */
export function recordQuizResult(
  level: QuizLevel,
  correct: number,
  total: number,
): string[] {
  const mutation: ProgressMutation = (base) =>
    applyQuizResult(base, level, correct, total).state;

  const result = applyQuizResult(current(), level, correct, total);

  commit(result.state, mutation);

  return result.newlyUnlocked;
}

/** Re-read guest storage. Account data is loaded through Supabase instead. */
export function reloadLearnProgress(): void {
  if (activeUserId) {
    return;
  }

  state = readStorage();
  notify();
}

export function achievementTitle(id: string): string {
  return ACHIEVEMENTS.find(
    (achievement) => achievement.id === id,
  )?.title ?? id;
}

/** Hook: progress, statistics and synchronization status. */
export function useLearningProgress(): {
  progress: StoredProgress;
  stats: LearningStats;
  unlocked: string[];
  syncStatus: LearningProgressSyncStatus;
  syncError: string | null;
} {
  const progress = useSyncExternalStore(
    subscribeLearnProgress,
    getLearnProgressSnapshot,
    getServerLearnProgressSnapshot,
  );

  const status = useSyncExternalStore(
    subscribeLearnProgress,
    getLearningProgressSyncStatus,
    getServerLearningProgressSyncStatus,
  );

  return {
    progress,
    stats: deriveStats(progress),
    unlocked: progress.achievements,
    syncStatus: status,
    syncError: getLearningProgressSyncError(),
  };
}
