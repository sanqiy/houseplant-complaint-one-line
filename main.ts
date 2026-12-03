// The Houseplant's Complaint, One Line
// make.fun bounty: u-anik-hasan-the-houseplant-s-complaint-one-line-de7541cb
//
// Writes the houseplant's single text message to <output>/entry.txt,
// where <output> is MAKEFUN_OUTPUT when set, otherwise /output.
// The line is validated against the competition gate before it is written:
//   - UTF-8 text, 1 to 140 characters, not only white space
//   - a single line (no line breaks), no trailing newline in the file
//   - at most 20 words

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one text from a thirsty houseplant to its owner, after a week
// without water. Deadpan, first person, no plea, no pun: the plant has been
// standing in the same spot all week, drying out, and has developed views.
const LINE =
  "I've been standing in the same spot for a week, slowly becoming a raisin with opinions.";

const MAX_CHARS = 140;
const MAX_WORDS = 20;

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

function validate(line: string): void {
  if (line.length === 0) fail("line is empty");
  if (line.length > MAX_CHARS) {
    fail(`line is ${line.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (line.trim().length === 0) fail("line is only white space");
  if (/[\r\n]/.test(line)) fail("line contains a line break");
  if (line !== line.trim()) fail("line has leading or trailing white space");
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length > MAX_WORDS) {
    fail(`line is ${words.length} words, over the ${MAX_WORDS} limit`);
  }
  // Must round-trip as UTF-8 with no replacement characters.
  const roundTripped = Buffer.from(line, "utf8").toString("utf8");
  if (roundTripped !== line) fail("line is not clean UTF-8 text");
}

function main(): void {
  validate(LINE);

  const outDir = process.env.MAKEFUN_OUTPUT ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  // No trailing newline: the file holds exactly the one line.
  writeFileSync(outPath, LINE, "utf8");

  // Verify what was actually written: re-read the file and re-run the gate
  // on its contents, so a write failure or encoding surprise cannot slip
  // through silently.
  const written = readFileSync(outPath, "utf8");
  if (written !== LINE) fail("written file does not match the validated line");
  validate(written);

  console.log(`wrote ${outPath} (${LINE.length} chars, ${LINE.split(/\s+/).length} words)`);
}

main();
