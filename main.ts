// last-words-at-one-percent — entry for the "last words at 1%" bounty.
// Writes exactly one line (no trailing newline) to the output file.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LINE =
  "Tell the group chat I died doing what I loved: reading their messages and replying to none of them.";

/** The directory this script lives in, independent of the working directory. */
function anchored(): string {
  return dirname(fileURLToPath(import.meta.url));
}

/** Resolve a path relative to the script's directory, not the cwd. */
function asFilePath(p: string): string {
  return resolve(anchored(), p);
}

/** Pick the output path, in priority order: env dir, env file, argv, default. */
function pickOutputPath(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir) return asFilePath(join(envDir, "entry.txt"));

  const envPath = process.env.OUTPUT_PATH;
  if (envPath) return asFilePath(envPath);

  const arg = process.argv[2];
  if (arg) {
    const p = asFilePath(arg);
    return p.endsWith(".txt") ? p : join(p, "entry.txt");
  }

  return "/output/entry.txt";
}

/** Write the single line with no trailing newline, creating the dir first. */
function writeLine(path: string, line: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, line, "utf8");
}

function main(): void {
  writeLine(pickOutputPath(), LINE);
}

main();
