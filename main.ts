// last-words-at-one-percent — writes one last-words line to entry.txt.
// Deterministic, stdlib-only: no network, no randomness, no dates.

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const LAST_WORDS =
  "Tell the group chat I died doing what I loved: reading their messages and replying to none of them.";

const FALLBACK_OUTPUT = "/output/entry.txt";

// Directory this script lives in; every relative path anchors here,
// never to the process working directory.
function homeDir(): string {
  return dirname(fileURLToPath(import.meta.url));
}

// Resolve `value` against `base` when it is relative; leave it alone
// when it is already absolute.
function anchored(base: string, value: string): string {
  return isAbsolute(value) ? value : resolve(base, value);
}

// True when `target` sits inside the repository directory, where this
// program must never write.
function insideRepo(base: string, target: string): boolean {
  const rel = relative(base, target);
  return rel !== "" && rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}

// Pick the output file, in priority order:
// 1. MAKEFUN_OUTPUT_DIR -> entry.txt inside it.
// 2. OUTPUT_PATH -> used directly as the file path.
// 3. First CLI argument -> entry.txt inside it when it names a
//    directory, otherwise used directly as the file path.
// 4. Default /output/entry.txt.
function pickTarget(base: string): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (outDir) {
    return join(anchored(base, outDir), "entry.txt");
  }

  const outPath = process.env.OUTPUT_PATH;
  if (outPath) {
    return anchored(base, outPath);
  }

  const arg = process.argv[2];
  if (arg) {
    const candidate = anchored(base, arg);
    let isDir = arg.endsWith(sep);
    if (!isDir) {
      try {
        isDir = statSync(candidate).isDirectory();
      } catch {
        // Path does not exist yet: treat it as the file to create.
        isDir = false;
      }
    }
    return isDir ? join(candidate, "entry.txt") : candidate;
  }

  return FALLBACK_OUTPUT;
}

// Create the output file's parent directory when it is missing.
function ensureParent(target: string): void {
  mkdirSync(dirname(target), { recursive: true });
}

// Write the line byte-for-byte, with no trailing newline.
function emit(target: string): void {
  ensureParent(target);
  writeFileSync(target, LAST_WORDS, "utf8");
}

function main(): void {
  const base = homeDir();
  let target = pickTarget(base);
  if (insideRepo(base, target)) {
    target = FALLBACK_OUTPUT;
  }
  emit(target);
}

main();
