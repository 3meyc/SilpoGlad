<!-- Generated from .cursor/skills/local-dev/examples.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# local-dev examples

Assume this repo (`package.json` name `silpoglad`), remote `origin`, base `develop`, clean tree unless noted.

## 1. Defaults

**Input:** `/local-dev ISSD-123`
**Computed branch:** `feat/SG-ISSD-123` (default title = `{APP}` only; no version/patch)
**Commands:**

1. `git fetch origin`
2. `git checkout -b feat/SG-ISSD-123 origin/develop`
3. `git push -u origin feat/SG-ISSD-123`

## 2. Custom prefix and title

**Input:** `/local-dev ISSD-237 prefix=fix title=footer hint`
**Slug:** `footer-hint`
**Branch:** `fix/footer-hint-ISSD-237`

## 3. Title normalization (pasted branch-like string)

**Input:** `/local-dev ISSD-347 base=develop title=feat/SG-enhancements-ISSD-347`
**Normalization:** strip leading `feat/`, strip trailing `-ISSD-347` → `SG-enhancements`
**Branch:** `feat/SG-enhancements-ISSD-347`

## 4. Dirty working tree

**Input:** `/local-dev ISSD-100` (modified components, untracked files, etc.)
**Plan note:** `git status --porcelain` is non-empty; changes are kept, not stashed.
**Commands:** fetch → `git checkout -b feat/SG-ISSD-100 origin/develop` → push -u
After checkout, the same dirty files remain in the working tree on `feat/SG-ISSD-100`.

## 5. Rejected task ids

| Input      | Reason                |
| ---------- | --------------------- |
| `issd-123` | lowercase project key |
| `ISSD123`  | missing hyphen        |
| `ISSD-`    | missing digits        |

## 6. Missing base

**Input:** `/local-dev ISSD-123 base=v3.0` when `origin/v3.0` does not exist
**Result:** fail with a clear message; do not substitute another base.

## 7. Remote branch collision

**Input:** `/local-dev ISSD-123` and `origin/feat/SG-ISSD-123` already exists
**Result:** fail unless `force` is set. With `force`, push uses `--force-with-lease`.

## 8. Report shape

- Branch: `feat/SG-ISSD-123`
- Upstream: `origin/feat/SG-ISSD-123`
- Working tree: 2 modified, 1 untracked file carried over
