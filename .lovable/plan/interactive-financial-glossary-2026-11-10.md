# Interactive Financial Glossary

## Scope
- Add a searchable, alphabetized `/glossary` with six categories and at least 60 static educational entries.
- Give each term a detail page with definition, beginner explanation, illustrative example, relevance, related term links, and an optional formula.
- Add lightweight links from existing lessons and the AI Tutor, plus a Glossary navigation tab; preserve existing features and visual style.

## Technical details
- Keep glossary content and pure search/category/letter helpers in `src/lib/glossary.ts`; add TanStack leaf routes for the index and term details.
- Use current design tokens and shared UI controls, with validated route/search parameters and leaf-specific metadata.
- Add focused tests for the term count/categories, alphabetical ordering, search, filters, and related-link resolution; run the full suite and inspect build logs.
