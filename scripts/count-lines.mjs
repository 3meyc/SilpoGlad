import { createReadStream } from "node:fs";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { resolve } from "node:path";

/** @param {string} filePath */
async function countLines(filePath) {
  let count = 0;
  const rl = createInterface({
    input: createReadStream(filePath, { encoding: "utf8" }),
    crlfDelay: Infinity,
  });
  rl.on("line", () => {
    count++;
  });
  await once(rl, "close");
  return count;
}

async function main() {
  const files = process.argv.slice(2);
  if (files.length === 0) {
    console.error("Usage: node scripts/count-lines.mjs <file>...");
    process.exit(1);
  }

  let exitCode = 0;
  for (const file of files) {
    const path = resolve(file);
    try {
      const lines = await countLines(path);
      console.log(`${String(lines).padStart(6)} ${path}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`count-lines: ${path}: ${message}`);
      exitCode = 1;
    }
  }
  process.exit(exitCode);
}

main();
