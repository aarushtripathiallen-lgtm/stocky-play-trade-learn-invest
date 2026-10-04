# STOCKY AI Experience Upgrade

## Scope
- Add a full-screen cinematic intro that appears on each fresh app load, runs for three seconds, and can be skipped immediately.
- Enforce finance-only chatbot guardrails before any AI request, while reinforcing the same restriction in the tutor instructions.
- Add an interactive review form beside the community section and append submitted reviews to the visible grid.
- Update the footer attribution and add the requested support email.

## Experience
- The intro will use the existing dark financial-terminal visual system: animated network mark, grid, ambient glow, staged title reveal, typed tagline, and a blur/slide exit.
- The review form will include name, accessible 1–5 star selection, comment validation, and immediate confirmation after submission.
- User-submitted reviews will remain for the current browser session only; no account or database is needed.

## Technical Details
- Add a focused splash component and motion utilities with reduced-motion support.
- Add a shared finance-topic classifier used by both the chat interface and API endpoint, returning the exact required refusal without calling the model for unrelated prompts.
- Keep the complete chat history flowing to the model for accepted finance questions.
- Preserve the existing single-page navigation, market tools, and visual tokens.

## Verification
- Check timed and skipped intro paths at desktop and mobile sizes.
- Test an accepted finance question and a rejected unrelated question.
- Submit a review and confirm it appears in the testimonial grid.
- Confirm footer copy, support link, page metadata, and preview health.
