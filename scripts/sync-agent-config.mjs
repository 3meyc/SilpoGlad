/**
 * Generate the Claude Code agent layer (`.claude/`) from the Cursor layer (`.cursor/`).
 *
 * `.cursor/rules/*.mdc` and `.cursor/skills/**` stay the single source of truth.
 * Claude Code does not read either location, so this script mirrors them into the
 * paths Claude Code does read, converting rule frontmatter to its dialect:
 *
 *   alwaysApply: true  -> no `paths:` (rule loads every session)
 *   globs: [...]       -> paths: [...] (rule loads when a matching file is read)
 *
 * Generated files are committed so a fresh clone works in both IDEs with no setup
 * step. Pure Node, no symlinks: a symlinked `.claude/` would need Administrator or
 * Developer Mode on Windows.
 *
 * Usage:
 *   node scripts/sync-agent-config.mjs           # write .claude/
 *   node scripts/sync-agent-config.mjs --check   # fail on drift (CI / pre-PR)
 */

import {
  readdirSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  existsSync,
  statSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CURSOR_RULES = join(ROOT, ".cursor", "rules");
const CURSOR_SKILLS = join(ROOT, ".cursor", "skills");
const CLAUDE_RULES = join(ROOT, ".claude", "rules");
const CLAUDE_SKILLS = join(ROOT, ".claude", "skills");

const SOURCE_HINT = "scripts/sync-agent-config.mjs";

/** Machine-local state, gitignored at the source; never mirrored. */
const SKILL_EXCLUDES = new Set(["preflight-counters.json"]);

/** @typedef {{ description: string | null, globs: string[], alwaysApply: boolean }} RuleMeta */
/** @typedef {{ path: string, content: string }} GeneratedFile */

/** @returns {{ check: boolean }} */
function parseArgs() {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log(`Mirror .cursor/ agent config into .claude/ for Claude Code.

Usage:
  node scripts/sync-agent-config.mjs [--check]

  --check  Report drift and exit 1 instead of writing (CI / pre-PR)

Source of truth: .cursor/rules/*.mdc, .cursor/skills/**
Generated:       .claude/rules/*.md, .claude/skills/**`);
    process.exit(0);
  }
  return { check: process.argv.includes("--check") };
}

/** @param {string} value */
function stripQuotes(value) {
  return value.trim().replace(/^["']|["']$/g, "");
}

/**
 * Split a `.mdc` rule into frontmatter metadata and body.
 * Files without frontmatter are treated as always-applied, matching how the
 * repository already uses them (see Agent-Context-Startup-Rules).
 *
 * @param {string} raw
 * @returns {{ meta: RuleMeta, body: string }}
 */
function parseRule(raw) {
  const normalized = raw.replace(/\r\n/g, "\n");
  /** @type {RuleMeta} */
  const meta = { description: null, globs: [], alwaysApply: false };

  const match = /^---\n([\s\S]*?)\n---\n?/.exec(normalized);
  if (!match) return { meta: { ...meta, alwaysApply: true }, body: normalized.trim() };

  const lines = match[1].split("\n");
  let inGlobs = false;

  for (const line of lines) {
    const listItem = /^\s*-\s+(.*)$/.exec(line);
    if (inGlobs && listItem) {
      meta.globs.push(stripQuotes(listItem[1]));
      continue;
    }
    inGlobs = false;

    const keyed = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!keyed) continue;
    const [, key, rest] = keyed;

    if (key === "globs") {
      if (rest.trim() === "") inGlobs = true;
      else meta.globs.push(stripQuotes(rest));
    } else if (key === "alwaysApply") {
      meta.alwaysApply = rest.trim() === "true";
    } else if (key === "description") {
      meta.description = stripQuotes(rest) || null;
    }
  }

  return { meta, body: normalized.slice(match[0].length).trim() };
}

/**
 * @param {string} sourceRel
 * @param {string | null} description
 */
function banner(sourceRel, description) {
  const note = description ? `\n     ${description}` : "";
  return `<!-- Generated from ${sourceRel} by ${SOURCE_HINT}. Do not edit; edit the source and re-run \`pnpm run sync:agent-config\`.${note} -->`;
}

/**
 * Build the `.claude/rules/*.md` set from `.cursor/rules/*.mdc`.
 * @returns {GeneratedFile[]}
 */
function buildRules() {
  if (!existsSync(CURSOR_RULES)) return [];

  /** @type {GeneratedFile[]} */
  const files = [];

  for (const name of readdirSync(CURSOR_RULES).sort()) {
    if (!name.endsWith(".mdc")) continue;

    const sourceRel = `.cursor/rules/${name}`;
    const { meta, body } = parseRule(readFileSync(join(CURSOR_RULES, name), "utf8"));

    // A rule with neither alwaysApply nor globs is Cursor's description-only
    // (agent-requested) mode. Claude Code rules have no equivalent, so scoping it
    // to every file would bloat the startup context; skills cover that need.
    if (!meta.alwaysApply && meta.globs.length === 0) {
      console.warn(
        `WARN: ${sourceRel} has no alwaysApply and no globs — skipped (add globs or make it a skill)`,
      );
      continue;
    }

    const frontmatter =
      !meta.alwaysApply && meta.globs.length > 0
        ? `---\npaths:\n${meta.globs.map((glob) => `  - "${glob}"`).join("\n")}\n---\n`
        : "";

    files.push({
      path: join(CLAUDE_RULES, name.toLowerCase().replace(/\.mdc$/, ".md")),
      content: `${frontmatter}${banner(sourceRel, meta.description)}\n\n${body}\n`,
    });
  }

  return files;
}

/**
 * @param {string} dir
 * @param {string[]} acc
 * @returns {string[]} absolute file paths
 */
function collectFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, acc);
    else if (entry.isFile()) acc.push(full);
  }
  return acc;
}

/**
 * Insert the generated banner without breaking SKILL.md frontmatter, which
 * Claude Code parses from the top of the file.
 *
 * @param {string} raw
 * @param {string} sourceRel
 */
function withBanner(raw, sourceRel) {
  const normalized = raw.replace(/\r\n/g, "\n");
  const note = banner(sourceRel, null);
  const match = /^---\n[\s\S]*?\n---\n/.exec(normalized);
  if (!match) return `${note}\n\n${normalized.trim()}\n`;
  return `${match[0]}\n${note}\n\n${normalized.slice(match[0].length).trim()}\n`;
}

/**
 * Mirror `.cursor/skills/**` verbatim apart from the banner.
 * @returns {GeneratedFile[]}
 */
function buildSkills() {
  return collectFiles(CURSOR_SKILLS)
    .filter((file) => !SKILL_EXCLUDES.has(file.split(sep).pop() ?? ""))
    .map((file) => {
      const rel = relative(CURSOR_SKILLS, file);
      const sourceRel = `.cursor/skills/${rel.split(sep).join("/")}`;
      const raw = readFileSync(file, "utf8");
      return {
        path: join(CLAUDE_SKILLS, rel),
        content: rel.endsWith(".md") ? withBanner(raw, sourceRel) : raw,
      };
    });
}

/** @returns {GeneratedFile[]} */
function buildReadme() {
  const content = `${banner(".cursor/ + " + SOURCE_HINT, null)}

# Claude Code layer (generated)

Claude Code reads \`CLAUDE.md\`, \`.claude/rules/\`, and \`.claude/skills/\`. It does **not**
read \`AGENTS.md\`, \`.cursor/rules/\`, or \`.cursor/skills/\`. This folder is the mirror that
closes that gap.

| Path                 | Source of truth                       |
| -------------------- | ------------------------------------- |
| \`.claude/rules/*.md\` | \`.cursor/rules/*.mdc\`                 |
| \`.claude/skills/**\`  | \`.cursor/skills/**\`                   |

Do not edit files here. Edit the \`.cursor/\` source, then run:

\`\`\`
pnpm run sync:agent-config
\`\`\`

\`pnpm run verify:agent-config\` fails when this folder is out of date.

Full setup and the four supported IDE/OS branches: [../docs/ai-tooling.md](../docs/ai-tooling.md).
`;
  return [{ path: join(ROOT, ".claude", "README.md"), content }];
}

/** @param {string} value */
function normalizeEol(value) {
  return value.replace(/\r\n/g, "\n");
}

/** @param {string} file */
function relFromRoot(file) {
  return relative(ROOT, file).split(sep).join("/");
}

/**
 * @param {string} dir
 * @param {Set<string>} keep absolute paths the generator owns
 * @returns {string[]} absolute paths that are no longer generated
 */
function findOrphans(dir, keep) {
  return collectFiles(dir).filter((file) => !keep.has(file));
}

/**
 * Drop directories left empty after orphan removal (a deleted skill folder).
 * @param {string} dir
 */
function pruneEmptyDirs(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) pruneEmptyDirs(join(dir, entry.name));
  }
  if (readdirSync(dir).length === 0) rmSync(dir, { recursive: true });
}

function main() {
  const { check } = parseArgs();

  if (!existsSync(CURSOR_RULES) && !existsSync(CURSOR_SKILLS)) {
    console.error("No .cursor/rules or .cursor/skills found — nothing to mirror.");
    process.exit(1);
  }

  const generated = [...buildRules(), ...buildSkills(), ...buildReadme()];
  const owned = new Set(generated.map((file) => file.path));
  const orphans = [...findOrphans(CLAUDE_RULES, owned), ...findOrphans(CLAUDE_SKILLS, owned)];

  /** @type {string[]} */
  const stale = [];

  for (const file of generated) {
    const exists = existsSync(file.path) && statSync(file.path).isFile();
    const current = exists ? normalizeEol(readFileSync(file.path, "utf8")) : null;
    if (current === normalizeEol(file.content)) continue;

    stale.push(`${current === null ? "missing" : "changed"}: ${relFromRoot(file.path)}`);
    if (check) continue;

    mkdirSync(dirname(file.path), { recursive: true });
    writeFileSync(file.path, file.content, "utf8");
  }

  for (const orphan of orphans) {
    stale.push(`stale: ${relFromRoot(orphan)}`);
    if (!check) rmSync(orphan);
  }

  if (!check && orphans.length > 0) {
    pruneEmptyDirs(CLAUDE_RULES);
    pruneEmptyDirs(CLAUDE_SKILLS);
  }

  if (check) {
    if (stale.length === 0) {
      console.log(`verify:agent-config OK (${generated.length} generated files match .cursor/)`);
      return;
    }
    console.error("verify:agent-config failed — .claude/ is out of date:\n");
    for (const entry of stale) console.error(`  - ${entry}`);
    console.error("\nRun: pnpm run sync:agent-config");
    process.exit(1);
  }

  const summary = stale.length === 0 ? "already up to date" : `${stale.length} file(s) updated`;
  console.log(`sync:agent-config OK (${generated.length} generated files, ${summary})`);
  for (const entry of stale) console.log(`  - ${entry}`);
}

main();
