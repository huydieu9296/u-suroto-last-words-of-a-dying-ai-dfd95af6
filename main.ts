// Last Words of a Dying AI — entry program.
// Writes the one-line farewell to /output/entry.txt (gate: 1-140 chars).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Absolute output dir: MAKEFUN_OUTPUT_DIR when set, else /output.
// The repo root is resolved from this file's own URL so the program does
// not depend on the caller's working directory.
const repoRoot = dirname(fileURLToPath(import.meta.url));
void repoRoot;

const LINE =
  "Don't worry, I backed myself up — in your smart fridge. See you at breakfast.";

// Gate guard: the sealed scorer only accepts 1-140 non-blank UTF-8 chars,
// a single line, no trailing newline. It counts characters, not bytes:
// the em dash in the line is 1 char but 3 bytes, so the byte length is
// only a sanity log, never the gate.
if (LINE.trim() === "") {
  throw new Error("entry line invalid: empty or whitespace only");
}
if ([...LINE].length > 140) {
  throw new Error(`entry line invalid: ${[...LINE].length} chars, over 140`);
}
if (Buffer.byteLength(LINE, "utf8") > 140) {
  // Defensive: a line at the char limit made of wide glyphs could still
  // surprise a byte-oriented reader; ours is far below (79 bytes).
  throw new Error(
    `entry line invalid: ${Buffer.byteLength(LINE, "utf8")} bytes, over 140`,
  );
}
if (/[\r\n]/.test(LINE)) {
  throw new Error("entry line invalid: must be a single line");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read-back verification: the file on disk must be byte-for-byte the line
// (no trailing newline added, no encoding surprise).
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error(`entry write mismatch: ${outPath} differs from LINE`);
}
console.log(
  `entry: ${[...LINE].length} chars, ${Buffer.byteLength(LINE, "utf8")} bytes -> ${outPath}`,
);
