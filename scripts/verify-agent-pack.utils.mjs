/**
 * Pure helpers for agent-pack link verification (testable).
 */

import { dirname, resolve } from "node:path";

/** @param {string} content */
export function parseAnchorFiles(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return [];

  /** @type {string[]} */
  const anchors = [];
  let inAnchors = false;
  for (const line of match[1].split("\n")) {
    if (line.trim() === "anchor_files:") {
      inAnchors = true;
      continue;
    }
    if (inAnchors) {
      const item = line.match(/^ {2}- (.+)$/);
      if (item) {
        anchors.push(item[1].trim());
        continue;
      }
      if (line.trim() !== "" && !line.startsWith("  ")) {
        inAnchors = false;
      }
    }
  }
  return anchors;
}

/** @param {string} yamlText */
export function parseTaskRouteDocs(yamlText) {
  /** @type {string[]} */
  const docs = [];
  for (const line of yamlText.split("\n")) {
    const docMatch = line.match(/^\s+-\s+(.+\.md)\s*$/);
    if (docMatch) {
      docs.push(docMatch[1]);
    }
  }
  return docs;
}

/** @param {string} yamlText */
export function parseVerificationSections(yamlText) {
  /** @type {string[]} */
  const sections = [];
  let inSectionBlock = false;
  for (const line of yamlText.split("\n")) {
    if (/^\s+verification_sections:\s*$/.test(line)) {
      inSectionBlock = true;
      continue;
    }
    if (inSectionBlock) {
      const item = line.match(/^\s+-\s+([a-z0-9-]+)\s*$/);
      if (item) {
        sections.push(item[1]);
        continue;
      }
      if (/^\S/.test(line) || /^\s+[a-z_]+:/.test(line)) {
        inSectionBlock = false;
      }
    }
  }
  return sections;
}

/** @param {string} markdown */
export function extractHeadingIds(markdown) {
  /** @type {string[]} */
  const ids = [];
  for (const line of markdown.split("\n")) {
    const h = line.match(/^#{1,6}\s+.+\s+\{#([a-z0-9-]+)\}\s*$/);
    if (h) ids.push(h[1]);
  }
  return ids;
}

/**
 * Merge one or more `git … --name-only` / `git ls-files` stdout blobs into unique paths.
 * @param {...string} outputs
 * @returns {string[]}
 */
export function mergeGitNameOnlyOutputs(...outputs) {
  /** @type {string[]} */
  const paths = [];
  for (const out of outputs) {
    for (const line of out.split("\n")) {
      const trimmed = line.trim();
      if (trimmed) paths.push(trimmed.replace(/\\/g, "/"));
    }
  }
  return [...new Set(paths)];
}

/** @param {string[]} changedPaths @param {string[]} architecturePrefixes */
export function architectureChangedWithoutDocs(changedPaths, architecturePrefixes) {
  const normalized = changedPaths.map((p) => p.replace(/\\/g, "/"));
  const touchedArch = normalized.some((p) =>
    architecturePrefixes.some((prefix) => p.startsWith(prefix.replace(/\\/g, "/"))),
  );
  if (!touchedArch) return false;
  return !normalized.some((p) => p.startsWith("docs/agent-pack/"));
}

/** Default architecture path prefixes for freshness checks. */
export const ARCHITECTURE_PATH_PREFIXES = [
  "src/scripts/stores/",
  "src/scripts/services/",
  "src/scripts/helpers/",
  "src/lib/",
  "vite.config.ts",
];

/** @param {string} content */
export function parseFrontmatterTaskTypes(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return [];

  const inline = match[1].match(/^task_types:\s*\[([^\]]*)\]/m);
  if (inline) {
    return inline[1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  /** @type {string[]} */
  const types = [];
  let inBlock = false;
  for (const line of match[1].split("\n")) {
    if (/^task_types:\s*$/.test(line)) {
      inBlock = true;
      continue;
    }
    if (inBlock) {
      const item = line.match(/^ {2}- ([a-z0-9-]+)\s*$/);
      if (item) {
        types.push(item[1]);
        continue;
      }
      if (line.trim() !== "" && !line.startsWith("  ")) {
        break;
      }
    }
  }
  return types;
}

/** @param {string} yamlText */
export function parseTaskRouteTypeIds(yamlText) {
  /** @type {string[]} */
  const ids = [];
  let inTaskTypes = false;
  for (const line of yamlText.split("\n")) {
    if (/^task_types:\s*$/.test(line)) {
      inTaskTypes = true;
      continue;
    }
    if (inTaskTypes) {
      const key = line.match(/^ {2}([a-z0-9-]+):\s*$/);
      if (key) {
        ids.push(key[1]);
        continue;
      }
      if (line.trim() !== "" && !line.startsWith("  ")) {
        inTaskTypes = false;
      }
    }
  }
  return ids;
}

/** @param {string} content */
export function parseRecipeIndexLinks(content) {
  /** @type {string[]} */
  const links = [];
  const linkRe = /\[([^\]]+\.md)\]\(([^)]+\.md)(?:#[^)]*)?\)/g;
  let match;
  while ((match = linkRe.exec(content)) !== null) {
    links.push(match[2].replace(/#.*$/, ""));
  }
  return [...new Set(links)];
}

/** @param {string} content */
export function extractInternalMarkdownLinks(content) {
  const body = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  /** @type {string[]} */
  const links = [];
  const linkRe = /\[([^\]]*)\]\(([^)]+)\)/g;
  let match;
  while ((match = linkRe.exec(body)) !== null) {
    const raw = match[2].trim();
    if (!raw || raw.startsWith("#")) continue;
    if (/^(https?:|mailto:)/i.test(raw)) continue;
    const pathOnly = raw.split("#")[0].trim();
    if (!pathOnly) continue;
    links.push(pathOnly);
  }
  return links;
}

/** @param {string} linkPath @param {string} fromFile */
export function resolveMarkdownLinkPath(linkPath, fromFile) {
  return resolve(dirname(fromFile), linkPath);
}

/** @param {string[]} recipeBasenames @param {string[]} indexLinks */
export function findUnlistedRecipeFiles(recipeBasenames, indexLinks) {
  const indexSet = new Set(indexLinks.map((name) => name.replace(/^\.\//, "")));
  return recipeBasenames.filter((name) => name !== "README.md" && !indexSet.has(name));
}

/** @param {string[]} recipeTaskTypes @param {string[]} routeTypeIds */
export function findUnknownRecipeTaskTypes(recipeTaskTypes, routeTypeIds) {
  const routeSet = new Set(routeTypeIds);
  return recipeTaskTypes.filter((type) => !routeSet.has(type));
}
