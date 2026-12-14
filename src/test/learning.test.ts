import { beforeEach, describe, expect, it } from "vitest";
import {
  ALL_LESSONS,
  MODULES,
  TOTAL_LESSONS,
  lessonNeighbours,
  lessonWordCount,
} from "@/lib/learn/curriculum";
import { QUIZ_QUESTIONS, percentScore, questionsForLevel } from "@/lib/learn/quiz";
import {
  EMPTY_PROGRESS,
  applyLessonCompletion,
  applyQuizResult,
  completeLesson,
  deriveStats,
  getLearnProgressSnapshot,
  normalizeProgress,
  reloadLearnProgress,
} from "@/lib/learn/progress";

describe("curriculum", () => {
  it("has five modules and 35 unique lessons", () => {
    expect(MODULES).toHaveLength(5);
    expect(TOTAL_LESSONS).toBe(35);
    expect(new Set(ALL_LESSONS.map((l) => l.slug)).size).toBe(35);
  });
  it("lessons are substantive (≥200 words)", () => {
    for (const l of ALL_LESSONS) expect(lessonWordCount(l), l.slug).toBeGreaterThanOrEqual(200);
  });
  it("prev/next navigation is correct at the ends", () => {
    expect(lessonNeighbours(ALL_LESSONS[0]!.slug).prev).toBeNull();
    expect(lessonNeighbours(ALL_LESSONS[0]!.slug).next?.slug).toBe(ALL_LESSONS[1]!.slug);
    expect(lessonNeighbours(ALL_LESSONS[34]!.slug).next).toBeNull();
  });
});

describe("quiz bank", () => {
  it("has at least 5 questions per level and 15 total", () => {
    expect(QUIZ_QUESTIONS.length).toBeGreaterThanOrEqual(15);
    for (const lvl of ["novice", "investor", "pro"] as const)
      expect(questionsForLevel(lvl).length).toBeGreaterThanOrEqual(5);
  });
  it("every question has four distinct options and a valid answer", () => {
    for (const q of QUIZ_QUESTIONS) {
      expect(new Set(q.options).size).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
    }
  });
  it("answers to calculation questions are mathematically right", () => {
    expect(QUIZ_QUESTIONS.find((q) => q.id === "inv-4")!.options[1]).toBe("₹2");
    expect(QUIZ_QUESTIONS.find((q) => q.id === "inv-5")!.options[1]).toBe("₹5,000 crore");
    // ₹10k monthly SIP at 12% for 10 yrs ≈ ₹23L
    const r = 0.01;
    const fv = 10000 * ((Math.pow(1 + r, 120) - 1) / r) * (1 + r);
    expect(Math.round(fv / 1e5)).toBe(23);
  });
  it("percent score rounds correctly", () => {
    expect(percentScore(4, 6)).toBe(67);
    expect(percentScore(0, 0)).toBe(0);
  });
});

describe("progress tracking", () => {
  beforeEach(() => {
    window.localStorage.clear();
    reloadLearnProgress();
  });

  it("duplicate completions do not increase the count", () => {
    const s1 = applyLessonCompletion(EMPTY_PROGRESS, ALL_LESSONS[0]!.slug);
    const s2 = applyLessonCompletion(s1, ALL_LESSONS[0]!.slug);
    expect(deriveStats(s2).completed).toBe(1);
    expect(deriveStats(s2).recommendedSlug).toBe(ALL_LESSONS[1]!.slug);
  });
  it("latest and best quiz scores are tracked separately", () => {
    let s = applyQuizResult(EMPTY_PROGRESS, "novice", 5, 6).state;
    s = applyQuizResult(s, "novice", 2, 6).state;
    expect(s.quizScores.novice).toEqual({ latest: 33, best: 83 });
    expect(s.quizAttempts).toBe(2);
  });
  it("first quiz unlocks First Quiz Completed only once", () => {
    const a = applyQuizResult(EMPTY_PROGRESS, "pro", 1, 6);
    expect(a.newlyUnlocked).toEqual(["first-quiz"]);
    expect(applyQuizResult(a.state, "pro", 1, 6).newlyUnlocked).toEqual([]);
  });
  it("completing Module 1 unlocks Market Basics Mastered", () => {
    let s = EMPTY_PROGRESS;
    for (const l of MODULES[0]!.lessons) s = applyLessonCompletion(s, l.slug);
    expect(s.achievements).toContain("market-basics");
    expect(s.achievements).not.toContain("fundamental-analyst");
  });
  it("champion needs all lessons and a ≥70% quiz", () => {
    let s = EMPTY_PROGRESS;
    for (const l of ALL_LESSONS) s = applyLessonCompletion(s, l.slug);
    expect(s.achievements).not.toContain("learning-champion");
    expect(applyQuizResult(s, "novice", 4, 6).state.achievements).not.toContain(
      "learning-champion",
    );
    expect(applyQuizResult(s, "novice", 5, 6).state.achievements).toContain("learning-champion");
  });
  it("corrupted storage falls back to empty progress", () => {
    localStorage.setItem("stocky-learn-progress", "{not json");
    reloadLearnProgress();
    expect(getLearnProgressSnapshot().completedLessons).toEqual([]);
    expect(
      normalizeProgress({
        completedLessons: ["fake", 3],
        quizAttempts: -2,
        quizScores: { novice: { latest: 400 } },
      }),
    ).toMatchObject({
      completedLessons: [],
      quizAttempts: 0,
      quizScores: { novice: { latest: 100, best: 0 } },
    });
  });
  it("progress persists across a reload", () => {
    completeLesson(ALL_LESSONS[2]!.slug);
    reloadLearnProgress();
    expect(getLearnProgressSnapshot().completedLessons).toEqual([ALL_LESSONS[2]!.slug]);
  });
});
