// Suitcase entry runner.
// Reads entry.txt from this file's own directory, validates it,
// and writes the single line plus one newline to /output/entry.txt
// (or $MAKEFUN_OUTPUT_DIR when set). node:fs and node:path only.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CAP = 160; // gate: 1 to 160 characters

function fail(message: string): never {
  console.error("suitcase-runner: " + message);
  process.exit(1);
}

function loadLine(): string {
  const path = join(HERE, "entry.txt");
  if (!existsSync(path)) {
    fail("entry.txt is missing next to main.ts");
  }
  const raw = readFileSync(path, "utf8");
  // The gate counts characters, so strip exactly one trailing newline
  // and check what is left before anything else happens.
  const line = raw.replace(/\r?\n$/, "");
  if (line.trim().length === 0) {
    fail("entry.txt holds only whitespace");
  }
  if (line.includes("\n")) {
    fail("entry.txt must hold one line, not several");
  }
  return line;
}

function writeOutput(line: string): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }
  const target = join(outDir, "entry.txt");
  writeFileSync(target, line + "\n", "utf8");
  console.log("wrote " + target + " (" + Buffer.byteLength(line, "utf8") + " bytes)");
}

const text = loadLine();
if (Buffer.byteLength(text, "utf8") > CAP) {
  fail("line is over the " + CAP + " character gate");
}
writeOutput(text);
