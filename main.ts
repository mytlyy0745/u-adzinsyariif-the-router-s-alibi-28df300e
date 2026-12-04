// Entry program for make.fun competition u-adzinsyariif-the-router-s-alibi-28df300e.
// Reads entry.txt, enforces the competition gate (1-200 chars,
// single line, not only whitespace, no leading/trailing whitespace,
// no trailing newline), writes it byte-identical to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), reads
// the output back and exits non-zero unless the bytes match exactly.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 200;

const here = dirname(fileURLToPath(import.meta.url));
const entry = readFileSync(join(here, "entry.txt"), "utf8");

const chars = [...entry];
const entryBytes = Buffer.byteLength(entry, "utf8");
if (chars.length < 1 || chars.length > MAX_CHARS) {
  console.error(
    `gate: length check failed — entry is ${chars.length} chars, expected 1-${MAX_CHARS} chars`,
  );
  process.exit(1);
}
if (entry.trim().length === 0) {
  console.error(
    `gate: whitespace check failed — entry is only whitespace (${chars.length} chars, 0 non-whitespace)`,
  );
  process.exit(1);
}
if (entry !== entry.trim()) {
  const leading = entry.length - entry.trimStart().length;
  const trailing = entry.length - entry.trimEnd().length;
  console.error(
    `gate: whitespace check failed — entry has ${leading} leading and ${trailing} trailing whitespace chars, expected 0`,
  );
  process.exit(1);
}
if (entry.endsWith("\n") || entry.endsWith("\r")) {
  console.error(
    `gate: trailing-newline check failed — entry ends with ${JSON.stringify(entry.at(-1))}, expected the last char to be non-newline`,
  );
  process.exit(1);
}
const nlIndex = entry.search(/[\n\r]/);
if (nlIndex !== -1) {
  console.error(
    `gate: single-line check failed — newline character ${JSON.stringify(entry[nlIndex])} at char index ${nlIndex} of ${chars.length}, expected no line breaks`,
  );
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, entry, "utf8");

const back = readFileSync(outPath, "utf8");
const backBytes = Buffer.byteLength(back, "utf8");
if (back !== entry || backBytes !== entryBytes) {
  console.error(
    `verify: output does not match entry.txt — read back ${backBytes} bytes, expected ${entryBytes} bytes`,
  );
  process.exit(1);
}
console.log(`wrote ${chars.length} chars (${entryBytes} bytes) to ${outPath}`);
