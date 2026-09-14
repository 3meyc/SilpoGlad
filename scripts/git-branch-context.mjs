import { execFileSync } from "node:child_process";

/** @param {string[]} args @returns {string | null} */
function git(...args) {
  try {
    return execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch {
    return null;
  }
}

/** @param {string} ref @returns {boolean} */
function refExists(ref) {
  return git("rev-parse", "--verify", ref) !== null;
}

function main() {
  const branch = git("rev-parse", "--abbrev-ref", "HEAD");
  if (!branch) {
    console.error("git-branch-context: not a git repository or git is unavailable.");
    process.exit(1);
  }

  const upstream = git("rev-parse", "--abbrev-ref", "@{upstream}");
  const hasMain = refExists("refs/remotes/origin/main") || refExists("main");
  const hasMaster = refExists("refs/remotes/origin/master") || refExists("master");

  /** @type {'main' | 'master' | null} */
  let defaultBase = null;
  if (hasMain) defaultBase = "main";
  else if (hasMaster) defaultBase = "master";

  console.log(
    JSON.stringify(
      {
        branch,
        upstream,
        defaultBase,
        hasMain,
        hasMaster,
      },
      null,
      2,
    ),
  );
}

main();
