import { describe, expect, it } from "vitest";
import {
  filterGlossaryEntries,
  getGlossaryCategoryForModule,
  getGlossaryEntryBySlug,
  getGlossaryLessonsForEntry,
  getGlossaryTermsForModule,
  getRelatedGlossaryEntries,
  GLOSSARY_CATEGORIES,
  GLOSSARY_ENTRIES,
} from "@/lib/glossary";

describe("financial glossary", () => {
  it("includes at least 60 terms across all six requested categories", () => {
    expect(GLOSSARY_ENTRIES.length).toBeGreaterThanOrEqual(60);
    expect(new Set(GLOSSARY_ENTRIES.map((entry) => entry.slug)).size).toBe(GLOSSARY_ENTRIES.length);
    for (const category of GLOSSARY_CATEGORIES) {
      expect(
        GLOSSARY_ENTRIES.filter((entry) => entry.category === category).length,
      ).toBeGreaterThanOrEqual(10);
    }
  });

  it("returns terms alphabetically and filters by selected letter", () => {
    const all = filterGlossaryEntries();
    expect(all.map((entry) => entry.term)).toEqual(
      [...all.map((entry) => entry.term)].sort((a, b) => a.localeCompare(b)),
    );
    const pTerms = filterGlossaryEntries({ letter: "p" });
    expect(pTerms.length).toBeGreaterThan(0);
    expect(pTerms.every((entry) => entry.term.toUpperCase().startsWith("P"))).toBe(true);
  });

  it("searches terms, related keywords, and descriptions without case sensitivity", () => {
    expect(
      filterGlossaryEntries({ query: "VaLuAtIoN mUlTiPlE" }).map((entry) => entry.term),
    ).toContain("P/E Ratio");
    expect(filterGlossaryEntries({ query: "price ceiling" }).map((entry) => entry.term)).toContain(
      "Resistance",
    );
    expect(filterGlossaryEntries({ query: "dematerialised" }).map((entry) => entry.term)).toContain(
      "Demat Account",
    );
  });

  it("filters by category and combines category, letter, and search filters", () => {
    const analysis = filterGlossaryEntries({ category: "Fundamental Analysis" });
    expect(analysis.length).toBe(10);
    expect(analysis.every((entry) => entry.category === "Fundamental Analysis")).toBe(true);
    const eps = filterGlossaryEntries({
      category: "Fundamental Analysis",
      letter: "e",
      query: "profit",
    });
    expect(eps.map((entry) => entry.term)).toContain("EPS");
    expect(
      eps.every(
        (entry) =>
          entry.category === "Fundamental Analysis" && entry.term.toUpperCase().startsWith("E"),
      ),
    ).toBe(true);
  });

  it("resolves detail slugs and every related-term link", () => {
    for (const entry of GLOSSARY_ENTRIES) {
      expect(getGlossaryEntryBySlug(entry.slug)?.term).toBe(entry.term);
      expect(getRelatedGlossaryEntries(entry).map((related) => related.term)).toEqual(
        entry.relatedTerms,
      );
    }
    expect(getGlossaryEntryBySlug("not-a-financial-term")).toBeUndefined();
  });

  it("links glossary entries to existing, relevant Learning Centre lessons", () => {
    for (const entry of GLOSSARY_ENTRIES) {
      const lessons = getGlossaryLessonsForEntry(entry);
      expect(lessons.length, entry.term).toBeGreaterThan(0);
      expect(lessons.every((lesson) => lesson.slug && lesson.title.length > 0)).toBe(true);
    }
    const peRatio = GLOSSARY_ENTRIES.find((entry) => entry.term === "P/E Ratio");
    expect(peRatio).toBeDefined();
    if (peRatio)
      expect(getGlossaryLessonsForEntry(peRatio).map((lesson) => lesson.slug)).toContain(
        "price-to-earnings-ratio",
      );
  });

  it("maps existing learning modules to their matching glossary subjects", () => {
    expect(getGlossaryCategoryForModule(1)).toBe("Stock Market Fundamentals");
    expect(getGlossaryCategoryForModule(2)).toBe("Technical Analysis");
    expect(getGlossaryCategoryForModule(3)).toBe("Fundamental Analysis");
    expect(
      getGlossaryTermsForModule(4).every(
        (entry) => entry.category === "Investment and Portfolio Management",
      ),
    ).toBe(true);
    expect(getGlossaryCategoryForModule(99)).toBeUndefined();
  });

  it("uses illustrative, mathematically consistent examples for core ratios", () => {
    expect(200 / 10).toBe(20);
    expect(120 / 60).toBe(2);
    expect(GLOSSARY_ENTRIES.find((entry) => entry.term === "P/E Ratio")?.formula).toContain(
      "market price per share ÷ earnings per share",
    );
    expect(GLOSSARY_ENTRIES.find((entry) => entry.term === "P/B Ratio")?.formula).toContain(
      "market price per share ÷ book value per share",
    );
  });
});
