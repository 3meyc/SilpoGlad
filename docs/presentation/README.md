# Presentation pack (for people)

Short pages for newcomers. Agents use [`docs/agent-pack/`](../agent-pack/INDEX.md) instead.

These pages **summarize and link**; they never fork a recipe or restate a step table. When
behavior changes, the agent-pack document changes first, then the summary here is refreshed if it
no longer reads true.

## Start here

1. [Root README](../../README.md) — install, run, build.
2. [Project overview](../agent-pack/PROJECT_OVERVIEW.md) — what the product is and what ships.
3. [Architecture map](../agent-pack/ARCHITECTURE_MAP.md) — where code lives and which layer owns what.
4. [AI tooling](../ai-tooling.md) — how Cursor and Claude Code are configured here.

## Source of truth

Each newcomer topic points at the document that owns the behavior. Add a row when you add a page.

| Topic                | Presentation page | Source of truth                                              |
| -------------------- | ----------------- | ------------------------------------------------------------ |
| Layering and folders | _this page_       | [ARCHITECTURE_MAP.md](../agent-pack/ARCHITECTURE_MAP.md)     |
| Domain vocabulary    | _this page_       | [DOMAIN_GLOSSARY.md](../agent-pack/DOMAIN_GLOSSARY.md)       |
| What to run          | _this page_       | [VERIFICATION_GUIDE.md](../agent-pack/VERIFICATION_GUIDE.md) |
| Agent configuration  | _this page_       | [ai-tooling.md](../ai-tooling.md)                            |

## Rules for this folder

1. No long recipe step tables — link the recipe.
2. No internal tooling detail unless the page is about that tooling.
3. Put the fragment inside the link (`[label](../agent-pack/FILE.md#anchor)`), never after it.
4. Presentation is not gated by `verify:agent-pack` or Fallow. It is kept honest by review.

Rule: [`.cursor/rules/Human-Presentation-Docs.mdc`](../../.cursor/rules/Human-Presentation-Docs.mdc).
