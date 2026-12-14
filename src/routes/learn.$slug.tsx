import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Lightbulb, Trophy } from "lucide-react";
import {
  getLessonBySlug,
  getModuleForLesson,
  lessonNeighbours,
  type Difficulty,
} from "@/lib/learn/curriculum";
import { completeLesson, useLearningProgress } from "@/lib/learn/progress";
import { getGlossaryCategoryForModule } from "@/lib/glossary";

const DIFF_TONE: Record<Difficulty, string> = {
  Beginner: "border-bull/40 bg-bull/10 text-bull",
  Intermediate: "border-neutral/40 bg-neutral/10 text-neutral",
  Advanced: "border-bear/40 bg-bear/10 text-bear",
};

export const Route = createFileRoute("/learn/$slug")({
  loader: ({ params }) => {
    const lesson = getLessonBySlug(params.slug);
    if (!lesson) throw notFound();
    return { title: lesson.title, intro: lesson.intro };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — STOCKY AI Learning Centre` },
          { name: "description", content: loaderData.intro.slice(0, 155) },
          { property: "og:title", content: `${loaderData.title} — STOCKY AI` },
          { property: "og:description", content: loaderData.intro.slice(0, 155) },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Lesson unavailable — STOCKY AI" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold">Lesson not found</h1>
      <Link to="/learn" className="mt-4 inline-block text-primary hover:underline">
        Back to the Learning Centre
      </Link>
    </div>
  ),
  component: LessonPage,
});

function LessonPage() {
  const { slug } = Route.useParams();
  const lesson = getLessonBySlug(slug)!;
  const mod = getModuleForLesson(slug)!;
  const glossaryCategory = getGlossaryCategoryForModule(mod.id);
  const { prev, next } = lessonNeighbours(slug);
  const { progress } = useLearningProgress();
  const done = progress.completedLessons.includes(slug);

  return (
    <article className="mx-auto max-w-3xl px-6 py-14">
      <Link
        to="/learn"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Learning Centre
      </Link>
      <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs">
        <span className="text-primary">
          MODULE {mod.id} · {mod.title}
        </span>
        <span className={`rounded-full border px-2 py-0.5 ${DIFF_TONE[lesson.difficulty]}`}>
          {lesson.difficulty}
        </span>
        <span className="text-muted-foreground">{lesson.minutes} min read</span>
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{lesson.intro}</p>
      {glossaryCategory && (
        <Link
          to="/glossary"
          search={{ category: glossaryCategory }}
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          Browse related financial terms <ArrowRight className="h-4 w-4" />
        </Link>
      )}

      <div className="mt-10 space-y-8">
        {lesson.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-xl font-semibold">{s.heading}</h2>
            <p className="mt-2 leading-relaxed text-foreground/90">{s.body}</p>
          </section>
        ))}
      </div>

      {lesson.facts && (
        <div className="glass mt-10 overflow-hidden">
          <table className="w-full text-sm">
            <caption className="border-b border-border px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-primary">
              Key concepts
            </caption>
            <tbody>
              {lesson.facts.map((f) => (
                <tr key={f.label} className="border-b border-border last:border-0">
                  <th scope="row" className="w-2/5 px-4 py-2.5 text-left font-medium">
                    {f.label}
                  </th>
                  <td className="px-4 py-2.5 text-muted-foreground">{f.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {lesson.example && (
        <div className="mt-8 rounded-xl border border-primary/30 bg-primary/5 p-5">
          <p className="flex items-center gap-2 font-semibold text-primary">
            <Lightbulb className="h-4 w-4" /> Example: {lesson.example.title}
          </p>
          <p className="mt-2 text-sm leading-relaxed">{lesson.example.body}</p>
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-semibold">Key takeaways</h2>
        <ul className="mt-3 space-y-2">
          {lesson.takeaways.map((t) => (
            <li key={t} className="flex gap-2 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bull" />
              {t}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-8 text-xs text-muted-foreground">
        Educational content only — not investment advice.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={() => completeLesson(slug)}
          disabled={done}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground glow disabled:cursor-default disabled:opacity-70"
        >
          <CheckCircle2 className="h-4 w-4" /> {done ? "Lesson completed" : "Mark lesson complete"}
        </button>
        <Link
          to="/quiz"
          search={{ level: mod.quizLevel }}
          className="glass inline-flex items-center gap-2 px-5 py-3 text-sm font-medium hover:border-primary/40"
        >
          <Trophy className="h-4 w-4 text-primary" /> Take the related quiz
        </Link>
      </div>

      <nav
        className="mt-10 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
        aria-label="Lesson navigation"
      >
        {prev ? (
          <Link
            to="/learn/$slug"
            params={{ slug: prev.slug }}
            className="glass p-4 text-sm hover:border-primary/40"
          >
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <ArrowLeft className="h-3 w-3" /> Previous
            </span>
            {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to="/learn/$slug"
            params={{ slug: next.slug }}
            className="glass p-4 text-right text-sm hover:border-primary/40"
          >
            <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
              Next <ArrowRight className="h-3 w-3" />
            </span>
            {next.title}
          </Link>
        ) : (
          <Link to="/learn" className="glass p-4 text-right text-sm hover:border-primary/40">
            Curriculum complete — back to Learning Centre
          </Link>
        )}
      </nav>
    </article>
  );
}
