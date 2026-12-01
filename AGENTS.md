<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep financial-topic enforcement in the shared guardrail module and apply it in both the chat client and server endpoint, so direct requests cannot bypass the tutor scope.
- MCP server lives in src/lib/mcp/ (one tool per file, registered in index.ts, mounted at /mcp via mcpPlugin); it is public by user choice, so tools must only expose public market data — never user or privileged data.
- Portfolio math lives in the shared pure portfolio module; snapshots must reflect genuine observed values so trades and chart tests use the same calculations.
- AI recovery transforms the existing UI message stream server-side after guardrails; built-in lessons are used only for eligible upstream failures, preserving normal metadata and streaming.
- Lessons, quiz bank and learning progress live in src/lib/learn/ (pure functions + one browser-only store); progress pages read it via useLearningProgress so all screens stay consistent and SSR-safe.
- Glossary entries and pure lookup/filtering live in src/lib/glossary.ts, keeping static education content reusable and SSR-safe across glossary and lesson pages.
