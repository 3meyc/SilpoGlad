import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ARCHITECTURE_PATH_PREFIXES,
  architectureChangedWithoutDocs,
  mergeGitNameOnlyOutputs,
} from "./verify-agent-pack.utils.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** @param {string[]} args */
function gitStdout(args) {
  return execFileSync("git", args, {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function parseArgs() {
  /** @type {{ since: string; strict: boolean }} */
  const opts = { since: "HEAD", strict: false };
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--since=")) {
      opts.since = arg.slice(8);
    } else if (arg === "--strict") {
      opts.strict = true;
    } else if (arg === "--help" || arg === "-h") {
      console.log(`Check whether architecture files changed without agent-pack doc updates.

Usage:
  node scripts/verify-agent-pack-freshness.mjs [--since=REF] [--strict]

Options:
  --since=REF   Git ref for diff base (default: HEAD — staged + unstaged + untracked vs last commit)
  --strict      Exit 1 when architecture changed but docs/agent-pack/ did not

Do not auto-run fallow audit after every task. Audit when:
  /commit-messages (default, --base HEAD) unless -no-fallow
  explicit "run fallow" / /agent-pack-freshness
  before PR/release: fallow audit --base main

See .cursor/skills/agent-pack-freshness/SKILL.md`);
      process.exit(0);
    }
  }
  return opts;
}

/** @returns {string[]} */
function gitChangedFiles(since) {
  try {
    const untracked = gitStdout(["ls-files", "--others", "--exclude-standard"]);
    if (since === "HEAD") {
      const trackedVsHead = gitStdout(["diff", "--name-only", "HEAD"]);
      const staged = gitStdout(["diff", "--name-only", "--cached", "HEAD"]);
      return mergeGitNameOnlyOutputs(trackedVsHead, staged, untracked);
    }

    const committed = gitStdout(["diff", "--name-only", `${since}...HEAD`]);
    const workingTree = gitStdout(["diff", "--name-only", since]);
    return mergeGitNameOnlyOutputs(committed, workingTree, untracked);
  } catch {
    console.warn("WARN: Not a git repo or git diff failed — skipping diff-based freshness check.");
    return [];
  }
}

function main() {
  const { since, strict } = parseArgs();
  const changed = gitChangedFiles(since);

  if (changed.length === 0) {
    console.log("verify:agent-pack:freshness OK (no changed files detected)");
    return;
  }

  const archChanged = changed.filter((p) =>
    ARCHITECTURE_PATH_PREFIXES.some((prefix) => p.replace(/\\/g, "/").startsWith(prefix)),
  );
  const docChanged = changed.filter((p) => p.replace(/\\/g, "/").startsWith("docs/agent-pack/"));

  console.log(`Changed files (${since}): ${changed.length}`);
  if (archChanged.length > 0) {
    console.log(`Architecture paths: ${archChanged.join(", ")}`);
  }
  if (docChanged.length > 0) {
    console.log(`Agent-pack docs: ${docChanged.join(", ")}`);
  }

  const needsDocUpdate = architectureChangedWithoutDocs(changed, ARCHITECTURE_PATH_PREFIXES);

  console.log("");
  console.log("Fallow CLI — defer audit (not required after this script):");
  console.log(`  commit-messages default: fallow audit --base HEAD`);
  console.log(`  PR/release:             fallow audit --base main`);
  if (since !== "HEAD" && since !== "main") {
    console.log(`  custom base from --since: fallow audit --base ${since}`);
  }
  console.log("");
  console.log("Local: node scripts/verify-agent-pack.mjs");

  if (needsDocUpdate) {
    const msg =
      "Architecture files changed but no docs/agent-pack/ files in the same diff — update STATE_AND_EVENTS, recipes, or task-routes.yaml.";
    if (strict) {
      console.error(`verify:agent-pack:freshness FAILED: ${msg}`);
      process.exit(1);
    }
    console.warn(`WARN: ${msg}`);
    return;
  }

  console.log("verify:agent-pack:freshness OK");
}

main();
