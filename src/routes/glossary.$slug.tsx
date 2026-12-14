import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getGlossaryEntryBySlug,
  getGlossaryLessonsForEntry,
  getRelatedGlossaryEntries,
} from "@/lib/glossary";

export const Route = createFileRoute("/glossary/$slug")({
  loader: ({ params }) => {
    const entry = getGlossaryEntryBySlug(params.slug);
    if (!entry) throw notFound();
    return entry;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.term} — Financial Glossary | STOCKY AI` },
          { name: "description", content: loaderData.definition.slice(0, 155) },
          { property: "og:title", content: `${loaderData.term} — STOCKY AI Financial Glossary` },
          { property: "og:description", content: loaderData.definition.slice(0, 155) },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [
          { title: "Glossary term unavailable — STOCKY AI" },
          { name: "description", content: "This Financial Glossary entry could not be found." },
          { property: "og:title", content: "Glossary term unavailable — STOCKY AI" },
          {
            property: "og:description",
            content: "This Financial Glossary entry could not be found.",
          },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "robots", content: "noindex" },
        ],
  }),
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold">This term could not be opened</h1>
      <Link to="/glossary" className="mt-4 inline-block text-primary hover:underline">
        Back to Financial Glossary
      </Link>
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-primary">Financial Glossary</p>
      <h1 className="mt-3 text-2xl font-semibold">Term not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This entry may have moved or the link may be incomplete.
      </p>
      <Link
        to="/glossary"
        className="mt-5 inline-flex items-center gap-2 text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Browse all terms
      </Link>
    </div>
  ),
  component: GlossaryTermPage,
});

function GlossaryTermPage() {
  const entry = Route.useLoaderData();
  const related = getRelatedGlossaryEntries(entry);
  const lessons = getGlossaryLessonsForEntry(entry);

  return (
    <article className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
      <Link
        to="/glossary"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Financial Glossary
      </Link>

      <header className="mt-7 border-b border-border pb-7">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">{entry.category}</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{entry.term}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">
          {entry.definition}
        </p>
      </header>

      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(240px,0.72fr)]">
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-semibold">In plain language</h2>
            <p className="mt-2 leading-relaxed text-foreground/90">{entry.explanation}</p>
          </section>

          {entry.formula && (
            <section className="border-l-2 border-primary pl-4" aria-label="Formula">
              <h2 className="font-mono text-xs uppercase tracking-widest text-primary">Formula</h2>
              <p className="mt-2 break-words font-mono text-sm leading-relaxed">{entry.formula}</p>
            </section>
          )}

          <section className="rounded-lg border border-border bg-muted/40 p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Lightbulb className="h-4 w-4 text-neutral" /> Illustrative example
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{entry.example}</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Why it matters</h2>
            <p className="mt-2 leading-relaxed text-foreground/90">{entry.importance}</p>
          </section>
          <p className="text-xs text-muted-foreground">
            Educational reference only. Examples are illustrative, not live financial data or
            investment advice.
          </p>
        </div>

        <aside className="md:border-l md:border-border md:pl-6">
          <h2 className="flex items-center gap-2 font-semibold">
            <BookOpen className="h-4 w-4 text-primary" /> Related terms
          </h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  to="/glossary/$slug"
                  params={{ slug: item.slug }}
                  className="group flex items-center justify-between gap-3 py-3 text-sm hover:text-primary"
                >
                  <span>{item.term}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-5 w-full">
            <Link to="/glossary">Browse all terms</Link>
          </Button>
          {lessons.length > 0 && (
            <section className="mt-8 border-t border-border pt-5">
              <h2 className="flex items-center gap-2 font-semibold">
                <BookOpen className="h-4 w-4 text-primary" /> From the Learning Centre
              </h2>
              <ul className="mt-2">
                {lessons.map((lesson) => (
                  <li key={lesson.slug}>
                    <Link
                      to="/learn/$slug"
                      params={{ slug: lesson.slug }}
                      className="group flex items-start justify-between gap-3 py-3 text-sm hover:text-primary"
                    >
                      <span>{lesson.title}</span>
                      <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}
