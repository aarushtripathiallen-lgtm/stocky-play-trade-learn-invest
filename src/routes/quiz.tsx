import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, XCircle } from "lucide-react";
import { SectionHead } from "@/components/stocky/Sections";
import type { QuizLevel } from "@/lib/learn/curriculum";
import {
  percentScore,
  performanceFeedback,
  questionsForLevel,
  QUIZ_LEVELS,
  shuffleQuestions,
  type QuizQuestion,
} from "@/lib/learn/quiz";
import { achievementTitle, recordQuizResult, useLearningProgress } from "@/lib/learn/progress";

const LEVELS = ["novice", "investor", "pro"] as const;

export const Route = createFileRoute("/quiz")({
  validateSearch: (s: Record<string, unknown>): { level?: QuizLevel } =>
    LEVELS.includes(s["level"] as QuizLevel) ? { level: s["level"] as QuizLevel } : {},
  head: () => ({
    meta: [
      { title: "Quiz Arena — STOCKY AI" },
      {
        name: "description",
        content:
          "Test your stock market knowledge at Novice, Investor and Pro levels with instant explanations.",
      },
      { property: "og:title", content: "Quiz Arena — STOCKY AI" },
      {
        property: "og:description",
        content:
          "Test your stock market knowledge at Novice, Investor and Pro levels with instant explanations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuizPage,
});

type Round = {
  level: QuizLevel;
  questions: QuizQuestion[];
  index: number;
  picked: number | null;
  answers: boolean[];
  unlocked: string[] | null;
};

function QuizPage() {
  const search = Route.useSearch();
  const { progress } = useLearningProgress();
  const [round, setRound] = useState<Round | null>(null);

  const start = (level: QuizLevel) =>
    setRound({
      level,
      questions: shuffleQuestions(questionsForLevel(level)),
      index: 0,
      picked: null,
      answers: [],
      unlocked: null,
    });

  if (!round) {
    return (
      <section className="mx-auto max-w-5xl px-6 py-16">
        <SectionHead
          eyebrow="Quiz Arena"
          title="Test Your Market Knowledge"
          sub="Choose a level. One question at a time, with an explanation after every answer."
        />
        <div className="grid gap-5 md:grid-cols-3">
          {QUIZ_LEVELS.map((q) => {
            const s = progress.quizScores[q.level];
            return (
              <div
                key={q.level}
                className={`glass flex flex-col p-6 ${search.level === q.level ? "border-primary/60" : ""}`}
              >
                <p className="font-mono text-xs uppercase tracking-widest text-primary">
                  {q.label}
                </p>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{q.blurb}</p>
                <p className="mt-3 font-mono text-xs text-muted-foreground">
                  {q.count} questions · {s ? `Best ${s.best}%` : "Not attempted"}
                </p>
                <button
                  onClick={() => start(q.level)}
                  className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground glow"
                >
                  Start {q.label} quiz
                </button>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          Scores are saved only in this browser. A high score reflects knowledge, not guaranteed
          investing success.
        </p>
      </section>
    );
  }

  const total = round.questions.length;
  const finished =
    round.answers.length === total && round.picked === null && round.unlocked !== null;
  const correct = round.answers.filter(Boolean).length;

  if (finished) {
    const pct = percentScore(correct, total);
    const fb = performanceFeedback(pct);
    const missed = round.questions.filter((_, i) => !round.answers[i]);
    return (
      <section className="mx-auto max-w-3xl px-6 py-16">
        <div className="glass p-8">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            {round.level} results
          </p>
          <h1 className="mt-2 text-3xl font-bold">{fb.headline}</h1>
          <p className="mt-2 text-muted-foreground">{fb.detail}</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ["Total", total],
              ["Correct", correct],
              ["Incorrect", total - correct],
              ["Accuracy", `${pct}%`],
            ].map(([k, v]) => (
              <div key={k as string} className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd
                  className="mt-1 font-mono text-2xl font-bold"
                  data-testid={`result-${String(k).toLowerCase()}`}
                >
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 font-mono text-sm">
            Final score: {correct}/{total}
          </p>
          {missed.length > 0 && (
            <div className="mt-6">
              <p className="font-semibold">Concepts to revise</p>
              <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
                {missed.map((q) => (
                  <li key={q.id}>{q.topic}</li>
                ))}
              </ul>
            </div>
          )}
          {round.unlocked && round.unlocked.length > 0 && (
            <p className="mt-6 flex items-center gap-2 text-sm text-primary">
              <Trophy className="h-4 w-4" /> Achievement unlocked:{" "}
              {round.unlocked.map(achievementTitle).join(", ")}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => start(round.level)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <RotateCcw className="h-4 w-4" /> Retry quiz
            </button>
            <button onClick={() => setRound(null)} className="glass px-4 py-2 text-sm">
              Choose another level
            </button>
            <Link to="/learn" className="glass px-4 py-2 text-sm">
              Back to Learning Centre
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const q = round.questions[round.index]!;
  const answered = round.picked !== null;
  const choose = (i: number) => {
    if (answered) return; // prevents re-scoring the same question
    setRound({ ...round, picked: i, answers: [...round.answers, i === q.correctIndex] });
  };
  const nextQ = () => {
    if (round.index + 1 < total) setRound({ ...round, index: round.index + 1, picked: null });
    else {
      const finalCorrect = round.answers.filter(Boolean).length;
      setRound({
        ...round,
        picked: null,
        unlocked: recordQuizResult(round.level, finalCorrect, total),
      });
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
        <span data-testid="quiz-progress">
          Question {round.index + 1} of {total}
        </span>
        <span data-testid="quiz-score">
          Score {correct}/{round.answers.length}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${((round.index + (answered ? 1 : 0)) / total) * 100}%` }}
        />
      </div>
      <div className="glass mt-6 p-6">
        <p className="font-mono text-xs text-primary">{q.topic}</p>
        <h1 className="mt-2 text-xl font-semibold">{q.question}</h1>
        <div className="mt-5 grid gap-2" role="group" aria-label="Answer options">
          {q.options.map((o, i) => {
            const isCorrect = i === q.correctIndex;
            const cls = !answered
              ? "border-border hover:border-primary/50"
              : isCorrect
                ? "border-bull bg-bull/10"
                : i === round.picked
                  ? "border-bear bg-bear/10"
                  : "border-border opacity-60";
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={answered}
                className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${cls}`}
              >
                <span className="font-mono text-xs text-muted-foreground">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{o}</span>
                {answered && isCorrect && <CheckCircle2 className="h-4 w-4 text-bull" />}
                {answered && !isCorrect && i === round.picked && (
                  <XCircle className="h-4 w-4 text-bear" />
                )}
              </button>
            );
          })}
        </div>
        {answered && (
          <div
            className={`mt-5 rounded-lg border p-4 text-sm ${round.picked === q.correctIndex ? "border-bull/40 bg-bull/5" : "border-bear/40 bg-bear/5"}`}
            aria-live="polite"
          >
            <p className="font-semibold">
              {round.picked === q.correctIndex
                ? "Correct!"
                : `Not quite — the answer is ${String.fromCharCode(65 + q.correctIndex)}.`}
            </p>
            <p className="mt-1 text-muted-foreground">{q.explanation}</p>
          </div>
        )}
        {answered && (
          <button
            onClick={nextQ}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            {round.index + 1 < total ? "Next question" : "See results"}{" "}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </section>
  );
}
