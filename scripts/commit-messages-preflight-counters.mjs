import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, "..");
const STATE_PATH = join(
  REPO_ROOT,
  ".cursor",
  "skills",
  "commit-messages",
  "preflight-counters.json",
);

/** @typedef {'green' | 'amber' | 'red'} CounterTier */

/** @typedef {{ noDocs: number; noFallow: number }} CounterState */

/** @typedef {{
 *   noDocs: number;
 *   noFallow: number;
 *   tiers: { noDocs: CounterTier; noFallow: CounterTier };
 *   display: { noDocs: string; noFallow: string };
 *   closeGap: { noDocs: string | null; noFallow: string | null };
 * }} CounterReport */

/** @returns {CounterState} */
function defaultState() {
  return { noDocs: 0, noFallow: 0 };
}

/** @returns {CounterState} */
function readState() {
  if (!existsSync(STATE_PATH)) {
    return defaultState();
  }
  try {
    const raw = readFileSync(STATE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    const noDocs = Number(parsed?.noDocs);
    const noFallow = Number(parsed?.noFallow);
    return {
      noDocs: Number.isFinite(noDocs) && noDocs >= 0 ? Math.floor(noDocs) : 0,
      noFallow: Number.isFinite(noFallow) && noFallow >= 0 ? Math.floor(noFallow) : 0,
    };
  } catch {
    return defaultState();
  }
}

/** @param {CounterState} state */
function writeState(state) {
  mkdirSync(dirname(STATE_PATH), { recursive: true });
  writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

/** @param {number} count @returns {CounterTier} */
function tierForCount(count) {
  if (count <= 5) return "green";
  if (count <= 10) return "amber";
  return "red";
}

/** @param {CounterTier} tier @returns {string} */
function emojiForTier(tier) {
  if (tier === "green") return "🟢";
  if (tier === "amber") return "🟡";
  return "🔴";
}

/** @param {number} count @param {CounterTier} tier @returns {string} */
function formatDisplay(count, tier) {
  return `${emojiForTier(tier)} ${count}`;
}

/** @param {CounterState} state @returns {CounterReport} */
function buildReport(state) {
  const noDocsTier = tierForCount(state.noDocs);
  const noFallowTier = tierForCount(state.noFallow);
  return {
    noDocs: state.noDocs,
    noFallow: state.noFallow,
    tiers: { noDocs: noDocsTier, noFallow: noFallowTier },
    display: {
      noDocs: formatDisplay(state.noDocs, noDocsTier),
      noFallow: formatDisplay(state.noFallow, noFallowTier),
    },
    closeGap: {
      noDocs:
        state.noDocs > 0 ? "/docs-review fix — semantic doc gaps from skipped preflights" : null,
      noFallow:
        state.noFallow > 0
          ? "run fallow — or /agent-pack-freshness (PR: fallow audit --base main)"
          : null,
    },
  };
}

/** @param {string[]} argv */
function parseApplyFlags(argv) {
  return {
    skipDocs: argv.includes("--skip-docs"),
    runDocs: argv.includes("--run-docs"),
    skipFallow: argv.includes("--skip-fallow"),
    runFallow: argv.includes("--run-fallow"),
    resetAll: argv.includes("--reset-all"),
  };
}

/** @param {CounterState} state @param {ReturnType<typeof parseApplyFlags>} flags @returns {CounterState} */
function applyFlags(state, flags) {
  const next = { ...state };
  if (flags.resetAll) {
    return defaultState();
  }
  if (flags.runDocs) {
    next.noDocs = 0;
  } else if (flags.skipDocs) {
    next.noDocs += 1;
  }
  if (flags.runFallow) {
    next.noFallow = 0;
  } else if (flags.skipFallow) {
    next.noFallow += 1;
  }
  return next;
}

function printUsage() {
  console.error(`Usage:
  node scripts/commit-messages-preflight-counters.mjs show
  node scripts/commit-messages-preflight-counters.mjs apply [--skip-docs|--run-docs] [--skip-fallow|--run-fallow] [--reset-all]

Tiers: green <= 5, amber <= 10, red > 10 skipped preflights since last clear.`);
}

function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command || command === "-h" || command === "--help") {
    printUsage();
    process.exit(command ? 0 : 1);
  }

  if (command === "show") {
    console.log(JSON.stringify(buildReport(readState()), null, 2));
    return;
  }

  if (command === "apply") {
    const flags = parseApplyFlags(rest);
    const hasMutation =
      flags.resetAll || flags.skipDocs || flags.runDocs || flags.skipFallow || flags.runFallow;
    if (!hasMutation) {
      printUsage();
      process.exit(1);
    }
    const next = applyFlags(readState(), flags);
    writeState(next);
    console.log(JSON.stringify(buildReport(next), null, 2));
    return;
  }

  printUsage();
  process.exit(1);
}

main();
