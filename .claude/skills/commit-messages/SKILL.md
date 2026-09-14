---
name: commit-messages
description: >-
  Draft concise git commit messages following Conventional Commits v1.0.0 by
  analyzing staged or unstaged diffs and recent repo history. Runs docs-review
  first unless -no-docs, and Fallow CLI audit unless -no-fallow. Tracks skip
  counters with tiered debt reminders. Use when the user asks for a commit
  message, reviews changes before commit, invokes /commit-messages, or wants
  help improving IDE-generated messages (Cursor sparkle button).
---

<!-- Generated from .cursor/skills/commit-messages/SKILL.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Commit Messages

Spec: [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)

## Parameters

Parse from `/commit-messages` args or the user message. **Default: recommended only**, with docs-review and Fallow audit preflights.

| Param | Default | Include when |
|-------|---------|--------------|
| `recommended` | **on** | Always (unless user asks only for another param). Full message in one copy-ready `text` fence. |
| `one-liner` | off | User passes `one-liner`, asks for a short subject, or sets `one-liner=true`. |
| `split-suggestion` | off | User passes `split`, `split-suggestion`, asks to split commits, or sets `split-suggestion=true`. |
| `-no-docs` | off | User passes `-no-docs`, `no-docs`, or `no-docs=true`. Skip the docs-review preflight. |
| `-no-fallow` | off | User passes `-no-fallow`, `no-fallow`, or `no-fallow=true`. Skip the Fallow audit preflight. |

Examples:

1. `/commit-messages` → docs-review report, Fallow audit summary, then recommended message.
2. `/commit-messages -no-docs` → Fallow audit summary, then message.
3. `/commit-messages -no-fallow` → docs-review report, then message.
4. `/commit-messages -no-docs -no-fallow` → message only.
5. `/commit-messages one-liner split` → both preflights (unless opted out), then one-liner + split.

Do not emit `one-liner` or `split-suggestion` unless requested.

## Preflight skip counters

Track how often docs-review and Fallow audit were skipped via `-no-docs` / `-no-fallow`. State file: `.cursor/skills/commit-messages/preflight-counters.json` (gitignored, repo-local). Script: `node scripts/commit-messages-preflight-counters.mjs`.

| Counter | Increments when | Resets when |
|---------|-----------------|-------------|
| `noDocs` | `/commit-messages -no-docs` (or both skips) | Docs-review runs (this skill without `-no-docs`, or `/docs-review`) |
| `noFallow` | `/commit-messages -no-fallow` (or both skips) | Fallow audit runs (this skill without `-no-fallow`, or explicit `run fallow` / `/agent-pack-freshness`) |

**Tier coloring** (chat display — use emoji; HTML color is not reliable in chat):

| Skips since last clear | Tier | Emoji |
|------------------------|------|-------|
| 0–5 | green | 🟢 |
| 6–10 | amber | 🟡 |
| 11+ | red | 🔴 |

### Counter commands

1. **Before preflights** — `node scripts/commit-messages-preflight-counters.mjs show` (optional; for awareness only).
2. **After preflights resolve** — one `apply` with flags for this invocation:
   - Docs ran → `--run-docs`; skipped → `--skip-docs`
   - Fallow ran → `--run-fallow`; skipped → `--skip-fallow`
   - Example both skipped: `node scripts/commit-messages-preflight-counters.mjs apply --skip-docs --skip-fallow`
3. Parse JSON `display`, `tiers`, and `closeGap` for chat output.

Counters are **not** retroactive; skipping does not queue work. `closeGap` strings are copy-ready user prompts to clear debt when count > 0.

## Workflow

1. **Docs review (default)** — Unless `-no-docs`, read and follow `.cursor/skills/docs-review/SKILL.md` as **report only** (`fix` off). Emit that report first. Then continue here. Do not stop the message draft because of docs blockers; note them in the review section. Do not apply doc fixes unless the user also asked for `fix` / docs edits in the same request.
2. **Fallow audit (default)** — Unless `-no-fallow`, run the Fallow CLI (not MCP): `fallow audit --base HEAD`. Prefer CLI over Fallow MCP to keep token cost low. Emit a **short** summary only: verdict (`pass` / `warn` / `fail`), counts per category if present, and at most 3–5 top actionable findings (path + one line each). Do **not** paste full JSON, styling dumps, or long action arrays into chat. Do not stop the message draft because of warn/fail; note them in the Fallow section. For PR/release branch audit (`--base main`), use skill `agent-pack-freshness` or an explicit “run fallow” request instead of this preflight.
3. **Preflight counters** — Run `apply` per **Counter commands** above from this invocation’s skip/run outcome.
4. Inspect changes via **Inspecting changes (RTK)** below — Shell only; do not use Read/Grep as the primary diff source.
5. Read recent subjects: `git log -10 --format="%s"` (and bodies if the repo uses multi-line commits).
6. Determine **one primary type** for the subject. If `split-suggestion` is on and changes clearly split into unrelated types (e.g. `feat` + `docs` only), propose separate commits per the spec FAQ; if the user keeps one commit, lead with the dominant type and mention the rest briefly in the body.
7. Output per **Parameters** (subject required; body and footers when useful).

Do not commit unless the user explicitly asks.

## Message structure

```
<type>[optional scope]: <description>

[optional body — short prose, or thematic bullets when multi-theme; not a file changelog]

[optional footer(s)]
```

- **Subject**: imperative mood, lowercase after the colon, no trailing period, ~72 characters max.
- **Body**: separated from subject by one blank line; explain *why* and non-obvious behavior, not a file list. For **multi-theme** commits (see below), use a `-` bullet list by default.
- **Footers**: git-trailer style (`Refs:`, `Reviewed-by:`, `BREAKING CHANGE:`). Match ticket/issue footers when present in `git log` (e.g. `ref: #ISSD-123`).

### Multi-theme body (default when applicable)

Use when one commit covers **2–4 distinct themes** (e.g. API behavior + UI wiring + docs). Format:

```
- First theme: outcome in one sentence.
- Second theme: outcome in one sentence.
```

Rules: thematic outcomes only (not paths); 2–4 bullets; each bullet one line when possible; blank line before footers. For a **single** theme, use one short prose paragraph or a single bullet — no forced list.

## Types (pick one for the subject)

| Type | Use when |
|------|----------|
| `feat` | New behavior or capability |
| `fix` | Bug fix |
| `docs` | Documentation only (no production logic change) |
| `refactor` | Behavior-preserving restructure |
| `perf` | Performance improvement |
| `test` | Tests only |
| `build` | Build system or dependencies |
| `ci` | CI configuration |
| `chore` | Maintenance that does not fit above |
| `revert` | Reverts a prior commit (include `Refs:` SHA when known) |

Other types from the spec are allowed if they fit. Use `feat!` or a `BREAKING CHANGE:` footer only for breaking API or behavior changes.

**Scope** (optional): noun in parentheses, e.g. `feat(users):`, `fix(api):`. Omit if unclear.

## Inspecting changes (RTK)

The terminal tool is **Shell** in Cursor and **Bash** in Claude Code; "Shell/Bash" below means that tool. When [RTK](https://github.com/rtk-ai/rtk) hooks are active (e.g. a Cursor `preToolUse` hook on Shell), plain `git diff` is rewritten and compressed. Use Shell/Bash for all diff inspection — Read/Grep must not replace diff for message drafting.

### Tier 1 — Triage (always)

1. `git status`
2. `git diff --cached --stat` (staged); add `git diff --stat` when unstaged changes matter or nothing is staged
3. From `--stat`, estimate scope: file count and total changed lines (`insertions + deletions` summary)

### Tier 2 — Choose analysis depth

| Scope | Heuristic | Next step |
|-------|-----------|-----------|
| Small/medium | ≤~15 files and ≤~400 changed lines | Tier 3a |
| Large | More than above, but one cohesive theme | Tier 3b |
| XL / multi-theme | Many files across unrelated areas | Tier 3b + `split-suggestion` when enabled |

### Tier 3a — Full diff (small/medium)

Run explicitly — do not wait for an RTK truncation hint:

- Staged: `rtk git diff --cached --no-compact`
- Unstaged: `rtk git diff --no-compact`

If RTK is not installed, `git diff --cached` / `git diff` are equivalent.

### Tier 3b — Large diff (efficiency-first)

1. Compact overview: `rtk git diff --cached` (or `rtk git diff` for unstaged)
2. Escalate when output contains `[full diff: rtk git diff --no-compact]`, themes stay unclear, or compact output omits a whole area:
   - Path-scoped: `rtk git diff --cached --no-compact -- <paths>` (up to 2–4 dirs/files per unclear theme)
   - Full: `rtk git diff --cached --no-compact` only when `--stat` still looks moderate after compact review
3. Prefer **split-suggestion** when unrelated types are obvious (`feat` + `docs` only, etc.)

### Mandatory rules

- **Never ignore** `[full diff: rtk git diff --no-compact]` — rerun with `--no-compact` (or path-scoped `--no-compact`)
- **Do not** pipe, head, or truncate diff output (`head`, `Select-Object -First`, etc.) except path-scoped `--` limits in Tier 3b
- **Do not** substitute Read/Grep for diff; Read one file only to clarify a single ambiguous hunk after diff review

### RTK bypass (optional)

- `RTK_DISABLED=1 git diff ...` — full raw output, no RTK rewrite
- `rtk proxy git diff ...` — raw streaming, still tracked by RTK

## Quality rules

1. **Analyze the full diff** per **Inspecting changes (RTK)** — not only large markdown or README hunks. Code, API, and helpers outweigh doc-only narratives when both change.
2. **Be concise** — prefer one strong subject; avoid IDE-style bullet lists that restate every file.
3. **No file inventory** — do not list paths unless a path is the whole point of the change.
4. **Match repo tone** — mirror recent `git log` (prefix style, scope usage, ticket footers).
5. **Mixed commits** — subject reflects the main user-visible or behavioral change; body uses **thematic bullets** (one per theme: code, wiring, docs, etc.).
6. **Multi-theme default** — if the diff has multiple unrelated themes in one commit, prefer a bulleted body over a dense paragraph.

## Anti-patterns

| Avoid | Prefer |
|-------|--------|
| Bullets that list files or every hunk | 2–4 bullets by theme/outcome |
| Long bullet lists (5+ items) | Split commits (`split-suggestion`) or prose |
| `docs:` when `feat`/`fix` logic changed | `feat`/`fix` subject + brief docs note in body |
| Vague subjects (`update files`, `misc changes`) | Specific outcome (`batch by-logins above API limit`) |
| Repeating the subject in the body | Body adds context the subject cannot carry |
| Read/Grep instead of Shell/Bash diff | RTK tiered workflow (3a/3b) via Shell/Bash |
| Ignoring RTK `[full diff: …]` hint | `rtk git diff --no-compact` (or path-scoped) |

## IDE commit-message buttons

**Cursor:** the Source Control sparkle runs `cursor.generateGitCommitMessage` on the staged diff only; it cannot be prompted. **Claude Code:** no equivalent button — invoke `/commit-messages`. Either way this skill produces richer messages for chat/agent use. For closer sparkle behavior, keep commits focused so the diff has a single theme.

## Output format

Emit enabled preflight sections first (docs-review report, then Fallow short summary), each followed by a short separator, then **Preflight debt** (when any counter > 0), then only the commit-message sections enabled by **Parameters**. Skip omitted preflights entirely (`-no-docs` / `-no-fallow`).

### Preflight debt (when `noDocs` or `noFallow` > 0)

Numbered list after preflights, before the commit message. Use `display` emoji + count from the post-`apply` JSON. One line per non-zero counter; include `closeGap` as a copy-ready snippet.

Example (counts illustrative):

1. **Docs review skipped** — 🟡 7 — `/docs-review fix`
2. **Fallow audit skipped** — 🟢 3 — `run fallow`

When both counters are 0, omit this section (do not emit “debt: none”).

### Fallow summary (when audit ran)

Numbered list, no JSON dump:

1. **Verdict** — pass / warn / fail (and base ref `HEAD`).
2. **Counts** — dead-code / health / dupes (and styling if present) in one line.
3. **Top findings** — up to 5 path + one-line actions; say “none” when clean.

### Single message (`recommended`, `one-liner`)

One fenced `text` block per section, with a short heading outside the fence:

**Recommended**

```text
feat(scope): short subject

- Core behavior change in one sentence.
- Secondary theme (e.g. docs or wiring) in one sentence.

ref: #TICKET-123
```

### Multiple messages (`split-suggestion`)

Use a **numbered list** (preferred). Each item: one-line label, then a nested fenced `text` block with only the commit message (no "Subject:" labels inside).

**Split suggestion**

1. Feature commit

   ```text
   feat(users): first change
   ```

2. Docs commit

   ```text
   docs: second change
   ```

Use a bulleted list only if numbering is awkward. Keep a one-sentence intro before the list when helpful.

### Copy-ready block rules

- Use a plain `text` fence (not `git` or `bash`) so the message copies verbatim.
- Inside the fence: commit message only — no markdown headings or param names.
- Thematic `-` bullets are allowed **inside** the commit message body for multi-theme commits (see above). Numbered/bulleted lists in **chat** are only for `split-suggestion` (multiple separate commits).

## Examples

See [examples.md](examples.md).
