---
paths:
  - "docs/presentation/**"
  - "docs/agent-pack/**"
  - ".cursor/skills/**/SKILL.md"
---
<!-- Generated from .cursor/rules/Human-Presentation-Docs.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Keep human presentation docs linked to agent-pack SoT; no forked recipes -->

# Human presentation docs (dual-doc)

## Layers

1. **Source of truth (behavior):** `docs/agent-pack/`, its recipes, and `.cursor/skills/*/SKILL.md`.
2. **Source of truth (domain vocabulary):** [`DOMAIN_GLOSSARY.md`](docs/agent-pack/DOMAIN_GLOSSARY.md) — presentation **links** glossary anchors; it does not redefine terms at length.
3. **Newcomer summaries:** `docs/presentation/` — short pages that **link** to SoT.

## Rules

1. Do **not** copy long recipe step tables, full endpoint maintenance detail, or task-routes YAML into presentation.
2. When **behavior** changes: update agent-pack (and recipe `anchor_files`) **first**, then refresh the matching presentation summary (or leave it if still accurate).
3. When adding a presentation topic, add a row to the **Source of truth** table in `docs/presentation/README.md`.
4. When adding a newcomer topic that introduces domain terms, require a SoT row that points at **DOMAIN_GLOSSARY** (and schema/recipe as needed).
5. Presentation stays **rule-driven**. Do **not** gate it with `verify:agent-pack` or Fallow freshness.
6. Presentation pages are written for newcomers to this product. Keep internal tooling detail (build plumbing, agent-config sync) out of them unless the page is about that tooling.
7. Fragment links must put the hash **inside** the URL: `[label](../agent-pack/FILE.md#anchor)`, never `](FILE.md)#anchor`. Prefer HTML `<a id="…"></a>` on agent-pack headings that presentation links to (Cursor/VS Code ignores Pandoc `{#id}`).
8. **Mermaid labels:** use readable prose with spaces and `Title: detail` where it helps. Keep **node IDs** camelCase/PascalCase with no spaces (`prep["Preflight: build, CDP, env"]`). Use underscores/hyphens in labels **only** when they are real identifiers (paths, package names, service file stems like `main-event-route`). Do not snake_case whole sentences for Mermaid safety.
9. Never abbreviate **Natural Language** to `NL` in presentation, agent-pack, or skills. Write `Natural Language prompt` / `Natural Language flow` in full — `NL` is confusing.

## Triggers

Apply when editing `docs/presentation/`, when a behavior change maps to a Source-of-truth row, or when **DOMAIN_GLOSSARY** gains a section that newcomers should see summarized.
