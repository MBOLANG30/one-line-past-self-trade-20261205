// One Line to Your Past Self Before That Trade — make.fun entry.
//
// Writes exactly ONE line to /output/entry.txt: the warning I would send
// back to myself moments before tapping "approve unlimited" on a free
// airdrop that drained the wallet. One line, no explanation, no trailing
// newline — the grader's gate wants 1 to 280 UTF-8 characters, and this
// line is 163.
//
// The program is deterministic: the same line, byte for byte, on every
// run. It validates the line before writing (single line, no CR/LF, not
// blank, inside the 1-280 character gate) and verifies the file by
// reading it back after the write. It only ever overwrites the file's
// contents; it never removes the /output directory itself, which the
// grader mounts.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "Past me, don't tap 'approve unlimited' for that free airdrop, in nine minutes your wallet is empty, the airdrop was the trade, and you paid yourself to get robbed.";

const OUT_DIR = "/output";
const OUT_FILE = "/output/entry.txt";

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// The line must be exactly one line: no CR, no LF, not blank, and inside
// the grader's 1-280 character gate. The byte length is checked too, so a
// future edit that sneaks in a multi-byte character cannot silently push
// the file past the gate.
if (LINE.length < 1 || LINE.length > 280) {
  fail(`line is ${LINE.length} characters, outside the 1-280 gate`);
}
if (Buffer.byteLength(LINE, "utf8") > 280) {
  fail(`line is ${Buffer.byteLength(LINE, "utf8")} bytes, outside the 280-byte gate`);
}
if (LINE.includes("\r") || LINE.includes("\n")) {
  fail("line contains a line break");
}
if (LINE.trim().length === 0) {
  fail("line is only whitespace");
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, LINE, "utf8");

// Read back and confirm the file holds exactly the line, nothing else:
// same gates applied to the bytes actually on disk, so a partial or
// corrupted write cannot pass silently.
const written = readFileSync(OUT_FILE, "utf8");
if (written !== LINE) {
  fail("read-back mismatch: /output/entry.txt does not hold the line");
}
if (
  written.length < 1 ||
  written.length > 280 ||
  written.includes("\r") ||
  written.includes("\n") ||
  written.trim().length === 0
) {
  fail("read-back failed the gate: /output/entry.txt is not one valid line");
}

console.log(`wrote ${LINE.length} characters to ${OUT_FILE}`);
