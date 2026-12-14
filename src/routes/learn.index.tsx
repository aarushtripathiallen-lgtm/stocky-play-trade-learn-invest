import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  GraduationCap,
  Info,
  Search,
  Trophy,
} from "lucide-react";
import { SectionHead } from "@/components/stocky/Sections";
import { Button } from "@/components/ui/button";
import { MODULES, getLessonBySlug, type Difficulty } from "@/lib/learn/curriculum";
import { ACHIEVEMENTS, useLearningProgress } from "@/lib/learn/progress";
import { QUIZ_LEVELS } from "@/lib/learn/quiz";

export const Route = createFileRoute("/learn/")({
  head: () => ({
    meta: [
      { title: "Learning Centre — STOCKY AI" },
      {
        name: "description",
        content:
          "Five structured modules and 35 lessons taking you from stock market basics to portfolio management, with progress tracking.",
      },
      { property: "og:title", content: "Learning Centre — STOCKY AI" },
      {
        property: "og:description",
        content:
          "Five structured modules and 35 lessons taking you from stock market basics to portfolio management.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LearnPage,
});

export const DIFF_TONE: Record<Difficulty, string> = {
  Beginner: "border-bull/40 bg-bull/10 text-bull",
  Intermediate: "border-neutral/40 bg-neutral/10 text-neutral",
  Advanced: "border-bear/40 bg-bear/10 text-bear",
};

function LearnPage() {
  const { progress, stats, unlocked } = useLearningProgress();
  const done = new Set(progress.completedLessons);
  const rec = stats.recommendedSlug ? getLessonBySlug(stats.recommendedSlug) : null;
  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <SectionHead
        eyebrow="Learning Centre"
        title="Learn the Market, Step by Step"
        sub="Five modules, from how a share works to managing a full portfolio. Read each lesson, mark it complete, then test yourself in the Quiz Arena."
      />

      <Button asChild variant="outline" className="mb-8">
        <Link to="/glossary">
          <Search aria-hidden="true" /> Look up a financial term
        </Link>
      </Button>

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr_1.3fr]">
        <div className="glass p-6">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Overall progress
          </p>
          <p className="mt-2 font-mono text-4xl font-bold text-primary" data-testid="learn-percent">
            {stats.percent}%
          </p>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={stats.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Lessons completed"
          >
            <div
              className="h-full bg-primary transition-all duration-700"
              style={{ width: `${stats.percent}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-muted-foreground" data-testid="learn-count">
            {stats.completed} of {stats.total} lessons completed · {stats.quizAttempts} quiz attempt
            {stats.quizAttempts === 1 ? "" : "s"}
          </p>
        </div>
        <div className="glass p-6">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Quiz scores
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {QUIZ_LEVELS.map((q) => {
              const s = progress.quizScores[q.level];
              return (
                <li key={q.level} className="flex justify-between">
                  <span>{q.label}</span>
                  <span className="font-mono text-muted-foreground">
                    {s ? `Latest ${s.latest}% · Best ${s.best}%` : "Not attempted"}
                  </span>
                </li>
              );
            })}
          </ul>
          <Link
            to="/quiz"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <Trophy className="h-4 w-4" /> Go to Quiz Arena
          </Link>
        </div>
        <div className="glass border-primary/30 p-6">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Recommended next
          </p>
          {rec ? (
            <>
              <h3 className="mt-2 text-lg font-semibold">{rec.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{rec.intro}</p>
              <Link
                to="/learn/$slug"
                params={{ slug: rec.slug }}
                className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground glow"
              >
                Start lesson
              </Link>
            </>
          ) : (
            <p className="mt-2 text-sm">
              Every lesson is complete — revisit any module or take a Pro quiz.
            </p>
          )}
        </div>
      </div>

      <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <Info className="h-3.5 w-3.5" /> Progress is saved only in this browser on this device and
        is not synced between devices.
      </p>

      <div className="mt-12 space-y-8">
        {MODULES.map((m) => {
          const n = m.lessons.filter((l) => done.has(l.slug)).length;
          return (
            <div key={m.id} className="glass p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-primary">MODULE {m.id}</p>
                  <h3 className="mt-1 text-xl font-semibold">{m.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{m.blurb}</p>
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {n}/{m.lessons.length} done
                </span>
              </div>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {m.lessons.map((l) => (
                  <li key={l.slug}>
                    <Link
                      to="/learn/$slug"
                      params={{ slug: l.slug }}
                      className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-sm transition hover:border-primary/40"
                    >
                      {done.has(l.slug) ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-bull"
                          aria-label="Completed"
                        />
                      ) : (
                        <Circle
                          className="h-4 w-4 shrink-0 text-muted-foreground"
                          aria-label="Not completed"
                        />
                      )}
                      <span className="flex-1">{l.title}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] ${DIFF_TONE[l.difficulty]}`}
                      >
                        {l.difficulty}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-12">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <Award className="h-5 w-5 text-primary" /> Achievements
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ACHIEVEMENTS.map((a) => {
            const on = unlocked.includes(a.id);
            return (
              <div
                key={a.id}
                className={`glass p-4 ${on ? "border-primary/50" : "opacity-60"}`}
                data-unlocked={on}
              >
                {on ? (
                  <GraduationCap className="h-5 w-5 text-primary" />
                ) : (
                  <BookOpen className="h-5 w-5 text-muted-foreground" />
                )}
                <p className="mt-2 text-sm font-semibold">{a.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{a.description}</p>
                <p
                  className={`mt-2 font-mono text-[10px] ${on ? "text-primary" : "text-muted-foreground"}`}
                >
                  {on ? "UNLOCKED" : "LOCKED"}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
