import { readFile, readdir, stat } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  extractHeadingIds,
  extractInternalMarkdownLinks,
  findUnlistedRecipeFiles,
  findUnknownRecipeTaskTypes,
  parseAnchorFiles,
  parseFrontmatterTaskTypes,
  parseRecipeIndexLinks,
  parseTaskRouteDocs,
  parseTaskRouteTypeIds,
  parseVerificationSections,
  resolveMarkdownLinkPath,
} from "./verify-agent-pack.utils.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const AGENT_PACK = join(ROOT, "docs", "agent-pack");

function parseArgs() {
  const strict = process.argv.includes("--strict");
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log(`Validate agent-pack doc integrity.

Usage:
  node scripts/verify-agent-pack.mjs [--strict]

  --strict  Treat broken internal markdown links as errors (default: warn only)`);
    process.exit(0);
  }
  return { strict };
}

/** @param {string} path */
async function pathExists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

/** @param {string} dir @param {string[]} acc */
async function collectMarkdownFiles(dir, acc = []) {
  if (!(await pathExists(dir))) return acc;

  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      await collectMarkdownFiles(full, acc);
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      acc.push(full);
    }
  }
  return acc;
}

/** @param {string} relativePath */
function resolveAgentPackPath(relativePath) {
  if (relativePath.startsWith("../")) {
    return resolve(AGENT_PACK, relativePath);
  }
  return join(AGENT_PACK, relativePath);
}

/** @param {string} file */
function relFromRoot(file) {
  return file.replace(/\\/g, "/").replace(`${ROOT.replace(/\\/g, "/")}/`, "");
}

async function main() {
  const { strict } = parseArgs();

  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const warnings = [];

  const routesPath = join(AGENT_PACK, "task-routes.yaml");
  if (!(await pathExists(routesPath))) {
    console.error("Missing docs/agent-pack/task-routes.yaml");
    process.exit(1);
  }

  const routesYaml = await readFile(routesPath, "utf8");
  const routeDocs = parseTaskRouteDocs(routesYaml);
  const routeTypeIds = parseTaskRouteTypeIds(routesYaml);
  const verificationSections = parseVerificationSections(routesYaml);

  for (const doc of routeDocs) {
    const full = resolveAgentPackPath(doc);
    if (!(await pathExists(full))) {
      errors.push(`task-routes.yaml references missing doc: ${doc}`);
    }
  }

  const verificationGuidePath = join(AGENT_PACK, "VERIFICATION_GUIDE.md");
  if (await pathExists(verificationGuidePath)) {
    const verificationGuide = await readFile(verificationGuidePath, "utf8");
    const guideIds = new Set(extractHeadingIds(verificationGuide));
    for (const sectionId of verificationSections) {
      if (!guideIds.has(sectionId)) {
        errors.push(
          `task-routes.yaml verification_sections missing heading in VERIFICATION_GUIDE.md: {#${sectionId}}`,
        );
      }
    }
  }

  const recipesDir = join(AGENT_PACK, "recipes");
  const recipesReadmePath = join(recipesDir, "README.md");
  if (await pathExists(recipesReadmePath)) {
    const recipesReadme = await readFile(recipesReadmePath, "utf8");
    const indexLinks = parseRecipeIndexLinks(recipesReadme);

    for (const link of indexLinks) {
      const recipePath = join(recipesDir, link.replace(/^\.\//, ""));
      if (!(await pathExists(recipePath))) {
        errors.push(`recipes/README.md index links missing file: recipes/${link}`);
      }
    }

    const recipeEntries = await readdir(recipesDir, { withFileTypes: true });
    const recipeBasenames = recipeEntries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => entry.name);

    for (const orphan of findUnlistedRecipeFiles(recipeBasenames, indexLinks)) {
      errors.push(`recipes/${orphan} is not listed in recipes/README.md index`);
    }
  }

  const mdFiles = await collectMarkdownFiles(AGENT_PACK, []);
  for (const file of mdFiles) {
    const content = await readFile(file, "utf8");
    const relFile = relFromRoot(file);

    const anchors = parseAnchorFiles(content);
    for (const anchor of anchors) {
      if (anchor.endsWith("/")) {
        const dirPath = join(ROOT, anchor.replace(/\/$/, ""));
        if (!(await pathExists(dirPath))) {
          errors.push(`${relFile} anchor_files missing directory: ${anchor}`);
        }
        continue;
      }

      const anchorPath = join(ROOT, anchor);
      if (!(await pathExists(anchorPath))) {
        errors.push(`${relFile} anchor_files missing file: ${anchor}`);
      }
    }

    if (file.startsWith(recipesDir) && file.endsWith(".md")) {
      const recipeTaskTypes = parseFrontmatterTaskTypes(content);
      const unknownTypes = findUnknownRecipeTaskTypes(recipeTaskTypes, routeTypeIds);
      for (const type of unknownTypes) {
        errors.push(`${relFile} task_types references unknown route id: ${type}`);
      }
    }

    for (const link of extractInternalMarkdownLinks(content)) {
      const resolved = resolveMarkdownLinkPath(link, file);
      if (!(await pathExists(resolved))) {
        const msg = `${relFile} broken markdown link: ${link}`;
        if (strict) errors.push(msg);
        else warnings.push(msg);
      }
    }
  }

  for (const warning of warnings) {
    console.warn(`WARN: ${warning}`);
  }

  if (errors.length > 0) {
    console.error("verify:agent-pack failed:\n");
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  const warnNote = warnings.length > 0 ? `, ${warnings.length} link warning(s)` : "";
  console.log(
    `verify:agent-pack OK (${routeDocs.length} route docs, ${verificationSections.length} verification sections, ${mdFiles.length} markdown files scanned${warnNote})`,
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
