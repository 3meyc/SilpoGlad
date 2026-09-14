---
paths:
  - "src/scripts/stores/**"
  - "src/scripts/services/**"
  - "src/scripts/helpers/**"
  - "src/lib/**"
  - "vite.config.ts"
  - "docs/agent-pack/**"
---
<!-- Generated from .cursor/rules/Agent-Pack-Maintenance.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Keep agent-pack docs aligned with architecture changes using the freshness script and Fallow CLI -->

# Agent-pack maintenance

Trigger when a task changes any of:

- `src/scripts/stores/`
- `src/scripts/services/`
- `src/scripts/helpers/`
- `src/lib/`
- `vite.config.ts` (path aliases, dev server, build targets)
- `docs/agent-pack/`
- New or renamed **domain term**, enum, identity field, or **UI surface** that needs a glossary definition
- New fields on persisted shapes that introduce domain meaning

## Before finishing

1. Run `node scripts/verify-agent-pack.mjs` when agent-pack docs or referenced anchors changed.
2. Run the **cheap** freshness check (no auto `fallow audit`): `node scripts/verify-agent-pack-freshness.mjs --since=HEAD` (includes staged, unstaged, and untracked paths). The full `fallow audit` timing policy lives in `.cursor/skills/agent-pack-freshness/SKILL.md` — do not restate it here.
3. Update the smallest doc set:
   - New domain noun / relation / enum → `docs/agent-pack/DOMAIN_GLOSSARY.md` (short bullet + HTML `<a id="…">` if presentation will link)
   - New store / service → `docs/agent-pack/ARCHITECTURE_MAP.md` + recipe `anchor_files`
   - New workflow → new or extended recipe + a `task-routes.yaml` row
4. **Dual-doc:** after agent-pack updates for a topic listed in the `docs/presentation/README.md` Source of truth table, check whether the linked presentation page needs a one-line or table refresh. Do **not** fork recipes into presentation. Presentation is **not** part of `verify:agent-pack` or Fallow gates — see `.cursor/rules/Human-Presentation-Docs.mdc`.

## Anti-gap rules

- Do **not** leave a new product term only in the UI — the glossary gets a one-line definition.
- Do **not** document a field in presentation without a glossary meaning (or a clear "schema-only" note).
- Prefer **relations** (A → B) in the glossary when adding a second tree, mode, or store that copies or derives from another.

Do not update agent-pack for style-only edits.
