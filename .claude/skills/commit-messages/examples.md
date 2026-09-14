<!-- Generated from .cursor/skills/commit-messages/examples.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Commit message examples

Message **content** below. Agent wraps output per **Parameters** (default: recommended only).

## Default: `/commit-messages`

Runs [docs-review](../docs-review/SKILL.md) first (report), then [Fallow audit](../agent-pack-freshness/SKILL.md) (`fallow audit --base HEAD`, short summary), then the message below.

Skip docs with `/commit-messages -no-docs`. Skip Fallow with `/commit-messages -no-fallow`. Skip both with `/commit-messages -no-docs -no-fallow`.

Skipped preflights accumulate in `.cursor/skills/commit-messages/preflight-counters.json`. When debt remains, chat shows tier emoji (🟢 ≤5, 🟡 ≤10, 🔴 >10) and a close-gap snippet before the commit message.

**Preflight debt** (example when counters > 0)

1. **Docs review skipped** — 🟡 7 — `/docs-review fix`
2. **Fallow audit skipped** — 🟢 3 — `run fallow`

**Recommended**

```text
feat(users): batch by-logins lookups above API limit

- Chunk and merge by-logins requests above the 100-login cap with bounded parallelism and accurate request HUD via trackRequest.
- Route quick group and group validation through resolveUsersByLogins.
- Add architecture diagram and README links.

ref: #ISSD-237
```

## Single-theme (prose body, no bullet list)

```text
fix(api): honor trackRequest for batched sub-requests

Skip per-request HUD updates on batched by-logins sub-calls so the counter matches visible loading state.
```

## With `one-liner`

**One-liner**

```text
feat(users): batch by-logins above API limit; add architecture docs
```

## With `split-suggestion`

**Split suggestion**

Staged changes fit two focused commits:

1. Users API batching

   ```text
   feat(users): batch by-logins lookups above API limit

   Chunk and merge requests above the 100-login cap with bounded
   parallelism and accurate request HUD via trackRequest.

   ref: #ISSD-237
   ```

2. Architecture docs

   ```text
   docs: add architecture diagram and README links
   ```

## Bad — file-inventory bullets in body

```text
docs: enhance README

- README.md: added Documentation section
- ARCHITECTURE_DIAGRAM.md: new Mermaid diagram
- ARCHITECTURE_MAP.md: link to diagram
```

**Why bad:** Bullets name files/changes, not themes; use outcome bullets or split commits.

## Bad — vague

```text
chore: update stuff
```

## Breaking change

```text
feat(api)!: remove legacy searchUsers export

BREAKING CHANGE: callers must use resolveUsersByLogins from the helper.
```
