import { MODULE_1 } from "./module-1";
import { MODULE_2 } from "./module-2";
import { MODULE_3 } from "./module-3";
import { MODULE_4 } from "./module-4";
import { MODULE_5 } from "./module-5";
import type { Lesson, LearningModule } from "./types";

export type {
  Difficulty,
  FactRow,
  Lesson,
  LessonSection,
  LearningModule,
  QuizLevel,
} from "./types";

export const MODULES: LearningModule[] = [MODULE_1, MODULE_2, MODULE_3, MODULE_4, MODULE_5];

export const ALL_LESSONS: Lesson[] = MODULES.flatMap((m) => m.lessons);

export const TOTAL_LESSONS = ALL_LESSONS.length;

export function getLessonBySlug(slug: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.slug === slug);
}

export function getModuleForLesson(slug: string): LearningModule | undefined {
  return MODULES.find((m) => m.lessons.some((l) => l.slug === slug));
}

/** Previous and next lessons in curriculum order, for lesson-page navigation. */
export function lessonNeighbours(slug: string): { prev: Lesson | null; next: Lesson | null } {
  const i = ALL_LESSONS.findIndex((l) => l.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? ALL_LESSONS[i - 1]! : null,
    next: i < ALL_LESSONS.length - 1 ? ALL_LESSONS[i + 1]! : null,
  };
}

/** Approximate word count of a lesson's readable body (used by tests and lesson meta). */
export function lessonWordCount(lesson: Lesson): number {
  const parts = [
    lesson.intro,
    ...lesson.sections.flatMap((s) => [s.heading, s.body]),
    ...(lesson.facts?.flatMap((f) => [f.label, f.value]) ?? []),
    lesson.example ? [lesson.example.title, lesson.example.body] : [],
    ...lesson.takeaways,
  ];
  return parts.join(" ").trim().split(/\s+/).filter(Boolean).length;
}
