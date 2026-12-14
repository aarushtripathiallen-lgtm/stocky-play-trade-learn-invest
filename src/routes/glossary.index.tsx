import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Search, X } from "lucide-react";
import { SectionHead } from "@/components/stocky/Sections";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ALPHABET,
  filterGlossaryEntries,
  GLOSSARY_CATEGORIES,
  type GlossaryCategory,
} from "@/lib/glossary";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type GlossarySearch = { q?: string; category?: GlossaryCategory; letter?: string };

export const Route = createFileRoute("/glossary/")({
  validateSearch: (search: Record<string, unknown>): GlossarySearch => {
    const category = GLOSSARY_CATEGORIES.find((item) => item === search["category"]);
    const q = typeof search["q"] === "string" ? search["q"].slice(0, 100) : undefined;
    const letter =
      typeof search["letter"] === "string" && /^[A-Z]$/i.test(search["letter"])
        ? search["letter"].toUpperCase()
        : undefined;
    return {
      ...(q ? { q } : {}),
      ...(category ? { category } : {}),
      ...(letter ? { letter } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Financial Glossary — STOCKY AI" },
      {
        name: "description",
        content:
          "Search clear, beginner-friendly explanations of 60 stock market and investing terms, with formulas, examples and related concepts.",
      },
      { property: "og:title", content: "Financial Glossary — STOCKY AI" },
      {
        property: "og:description",
        content:
          "Explore stock market terminology with accessible definitions, examples and related concepts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GlossaryPage,
});

function GlossaryPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/glossary/" });
  const entries = filterGlossaryEntries({
    ...(search.q ? { query: search.q } : {}),
    ...(search.category ? { category: search.category } : {}),
    ...(search.letter ? { letter: search.letter } : {}),
  });
  const updateSearch = (patch: {
    q?: string | undefined;
    category?: GlossaryCategory | undefined;
    letter?: string | undefined;
  }) => {
    void navigate({
      search: (previous) => {
        const next = { ...previous };
        if ("q" in patch) {
          if (patch.q) next.q = patch.q;
          else delete next.q;
        }
        if ("category" in patch) {
          if (patch.category) next.category = patch.category;
          else delete next.category;
        }
        if ("letter" in patch) {
          if (patch.letter) next.letter = patch.letter;
          else delete next.letter;
        }
        return next;
      },
    });
  };
  const clearFilters = () => void navigate({ search: {} });

  return (
    <section className="mx-auto max-w-7xl px-6 py-14 sm:py-16">
      <SectionHead
        eyebrow="Reference · 60 terms"
        title="Financial Glossary"
        sub="Straightforward explanations of market language, with practical examples and related concepts. Examples are illustrative, not current market data."
      />

      <div className="mt-8 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(240px,0.65fr)_auto]">
        <label className="relative block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="text"
            role="searchbox"
            value={search.q ?? ""}
            onChange={(event) => updateSearch({ q: event.target.value || undefined })}
            placeholder="Search terms, definitions, or keywords"
            aria-label="Search glossary"
            className="pl-9"
          />
        </label>
        <Select
          value={search.category ?? "all"}
          onValueChange={(value) =>
            updateSearch({ category: value === "all" ? undefined : (value as GlossaryCategory) })
          }
        >
          <SelectTrigger aria-label="Filter by category">
            <SelectValue placeholder="All categories">
              {search.category ?? "All categories"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {GLOSSARY_CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {(search.q || search.category || search.letter) && (
          <Button type="button" variant="outline" onClick={clearFilters}>
            <X aria-hidden="true" /> Clear filters
          </Button>
        )}
      </div>

      <div
        className="mt-5 flex flex-wrap items-center gap-1.5"
        aria-label="Filter glossary by first letter"
      >
        <span className="mr-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          A–Z
        </span>
        {ALPHABET.map((letter) => (
          <Button
            key={letter}
            type="button"
            variant={search.letter === letter ? "default" : "ghost"}
            size="sm"
            aria-pressed={search.letter === letter}
            aria-label={`Show terms beginning with ${letter}`}
            onClick={() => updateSearch({ letter: search.letter === letter ? undefined : letter })}
            className="h-8 min-w-8 px-2 font-mono"
          >
            {letter}
          </Button>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between border-b border-border pb-3">
        <p className="font-mono text-xs text-muted-foreground" aria-live="polite">
          {entries.length} {entries.length === 1 ? "term" : "terms"}
          {search.category ? ` · ${search.category}` : ""}
          {search.letter ? ` · ${search.letter}` : ""}
        </p>
        <Link
          to="/learn"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <BookOpen className="h-3.5 w-3.5" /> Learning Centre{" "}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {entries.length > 0 ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <Link
              key={entry.slug}
              to="/glossary/$slug"
              params={{ slug: entry.slug }}
              className="glass group flex min-h-40 flex-col p-5 transition hover:border-primary/40"
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
                {entry.category}
              </span>
              <span className="mt-2 text-lg font-semibold">{entry.term}</span>
              <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {entry.definition}
              </span>
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-medium text-primary opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                Open explanation <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8 border-y border-border py-12 text-center" role="status">
          <Search className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold">No matching terms</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another word, category, or letter.
          </p>
          <Button type="button" variant="outline" onClick={clearFilters} className="mt-4">
            Clear filters
          </Button>
        </div>
      )}
    </section>
  );
}
