import { useSyncExternalStore } from "react";
import { ALL_LESSONS, MODULES, TOTAL_LESSONS, type QuizLevel } from "./curriculum";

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

export const ACHIEVEMENTS: { id: string; title: string; description: string }[] = [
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
    description: "Complete every lesson in Module 3 — Fundamental Analysis and Valuation.",
  },
  {
    id: "risk-awareness",
    title: "Risk Awareness Achieved",
    description: "Complete every lesson in Module 4 — Risk Management and Diversification.",
  },
  {
    id: "learning-champion",
    title: "Financial Learning Champion",
    description: "Complete all 35 lessons and score at least 70% in any quiz tier.",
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

const KNOWN_LESSONS = new Set(ALL_LESSONS.map((l) => l.slug));
const KNOWN_LEVELS = new Set<QuizLevel>(["novice", "investor", "pro"]);
const KNOWN_ACHIEVEMENTS = new Set(ACHIEVEMENTS.map((a) => a.id));

const clampPercent = (n: unknown): number => {
  const v = typeof n === "number" && Number.isFinite(n) ? n : 0;
  return Math.min(100, Math.max(0, Math.round(v)));
};

/** Coerce anything (including corrupted storage) into a valid progress object. */
export function normalizeProgress(raw: unknown): StoredProgress {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...EMPTY_PROGRESS };
  const r = raw as Partial<StoredProgress> & Record<string, unknown>;
  const completedLessons = Array.isArray(r.completedLessons)
    ? [
        ...new Set(
          r.completedLessons.filter(
            (s): s is string => typeof s === "string" && KNOWN_LESSONS.has(s),
          ),
        ),
      ]
    : [];
  const quizScores: StoredProgress["quizScores"] = {};
  if (r.quizScores && typeof r.quizScores === "object" && !Array.isArray(r.quizScores)) {
    for (const [level, value] of Object.entries(r.quizScores as Record<string, unknown>)) {
      if (!KNOWN_LEVELS.has(level as QuizLevel) || !value || typeof value !== "object") continue;
      const v = value as Record<string, unknown>;
      quizScores[level as QuizLevel] = {
        latest: clampPercent(v["latest"]),
        best: clampPercent(v["best"]),
      };
    }
  }
  return {
    version: VERSION,
    completedLessons,
    quizAttempts:
      typeof r.quizAttempts === "number" && Number.isFinite(r.quizAttempts) && r.quizAttempts >= 0
        ? Math.floor(r.quizAttempts)
        : 0,
    quizScores,
    achievements: Array.isArray(r.achievements)
      ? [
          ...new Set(
            r.achievements.filter(
              (a): a is string => typeof a === "string" && KNOWN_ACHIEVEMENTS.has(a),
            ),
          ),
        ]
      : [],
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : "",
  };
}

/** Pure: mark one lesson complete. Unknown or duplicate slugs leave state unchanged. */
export function applyLessonCompletion(state: StoredProgress, slug: string): StoredProgress {
  if (!KNOWN_LESSONS.has(slug) || state.completedLessons.includes(slug)) return state;
  const next: StoredProgress = {
    ...state,
    completedLessons: [...state.completedLessons, slug],
    updatedAt: new Date().toISOString(),
  };
  return { ...next, achievements: computeAchievements(next) };
}

/** Pure: fold one finished quiz round into the state and return newly unlocked achievements. */
export function applyQuizResult(
  state: StoredProgress,
  level: QuizLevel,
  correct: number,
  total: number,
): { state: StoredProgress; newlyUnlocked: string[] } {
  const percent = total > 0 ? Math.min(100, Math.max(0, Math.round((correct / total) * 100))) : 0;
  const prev = state.quizScores[level];
  const next: StoredProgress = {
    ...state,
    quizAttempts: state.quizAttempts + 1,
    quizScores: {
      ...state.quizScores,
      [level]: { latest: percent, best: Math.max(percent, prev?.best ?? 0) },
    },
    updatedAt: new Date().toISOString(),
  };
  const before = new Set(next.achievements);
  const withAchievements = { ...next, achievements: computeAchievements(next) };
  const newlyUnlocked = withAchievements.achievements.filter(
    (a) => !before.has(a) && !state.achievements.includes(a),
  );
  return { state: withAchievements, newlyUnlocked };
}

/** Pure: achievements earned by the given state. */
export function computeAchievements(state: StoredProgress): string[] {
  const done = new Set(state.completedLessons);
  const earned: string[] = [];
  if (state.quizAttempts >= 1) earned.push("first-quiz");
  const moduleComplete = (id: number) =>
    MODULES.find((m) => m.id === id)?.lessons.every((l) => done.has(l.slug)) ?? false;
  if (moduleComplete(1)) earned.push("market-basics");
  if (moduleComplete(3)) earned.push("fundamental-analyst");
  if (moduleComplete(4)) earned.push("risk-awareness");
  const allLessons = done.size >= TOTAL_LESSONS;
  const anyQuizPassed = Object.values(state.quizScores).some((s) => (s?.best ?? 0) >= 70);
  if (allLessons && anyQuizPassed) earned.push("learning-champion");
  return earned;
}

/** Pure: headline numbers for the Learning Centre dashboard. */
export function deriveStats(state: StoredProgress): LearningStats {
  const completed = state.completedLessons.length;
  const recommendedSlug =
    ALL_LESSONS.find((l) => !state.completedLessons.includes(l.slug))?.slug ?? null;
  return {
    completed,
    total: TOTAL_LESSONS,
    percent: TOTAL_LESSONS > 0 ? Math.round((completed / TOTAL_LESSONS) * 100) : 0,
    quizAttempts: state.quizAttempts,
    recommendedSlug,
  };
}

function readStorage(): StoredProgress {
  if (typeof window === "undefined") return { ...EMPTY_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_PROGRESS };
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return { ...EMPTY_PROGRESS };
  }
}

function writeStorage(state: StoredProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode, quota) — progress stays in memory.
  }
}

// ----- Tiny reactive store shared by every page -----
let state: StoredProgress | null = null;
const listeners = new Set<() => void>();

function current(): StoredProgress {
  if (!state) state = readStorage();
  return state;
}

function commit(next: StoredProgress): void {
  state = next;
  writeStorage(next);
  for (const fn of listeners) fn();
}

export function subscribeLearnProgress(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getLearnProgressSnapshot(): StoredProgress {
  return current();
}

export function getServerLearnProgressSnapshot(): StoredProgress {
  return EMPTY_PROGRESS;
}

/** Client action: complete a lesson (idempotent). */
export function completeLesson(slug: string): void {
  commit(applyLessonCompletion(current(), slug));
}

/** Client action: record a finished quiz round; returns newly unlocked achievement ids. */
export function recordQuizResult(level: QuizLevel, correct: number, total: number): string[] {
  const { state: next, newlyUnlocked } = applyQuizResult(current(), level, correct, total);
  commit(next);
  return newlyUnlocked;
}

/** Client action: force a re-read of storage (used after refresh in tests). */
export function reloadLearnProgress(): void {
  state = readStorage();
  for (const fn of listeners) fn();
}

export function achievementTitle(id: string): string {
  return ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id;
}

/** Hook: consistent learning progress across all pages, SSR-safe. */
export function useLearningProgress(): {
  progress: StoredProgress;
  stats: LearningStats;
  unlocked: string[];
} {
  const progress = useSyncExternalStore(
    subscribeLearnProgress,
    getLearnProgressSnapshot,
    getServerLearnProgressSnapshot,
  );
  return { progress, stats: deriveStats(progress), unlocked: progress.achievements };
}
