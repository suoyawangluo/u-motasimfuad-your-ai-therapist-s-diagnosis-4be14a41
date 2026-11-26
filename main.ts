// Your AI Therapist's Diagnosis — make.fun bounty entry.
//
// Writes one funny single-line diagnosis, in a calm clinical therapist
// voice, to /output/entry.txt. The gate: UTF-8 text, 1-200 characters,
// non-blank, a single line.
//
// The diagnosis (132 code points, one line):
//   Diagnosis: acute tab-hoarding — 47 tabs open, none of them read,
//   because closing one feels like abandoning a child you never wanted.
//
// Why it lands: it opens as a clinical label ("acute tab-hoarding"),
// stacks a measurable symptom (47 tabs, none read), then turns at the
// end — the reason is not laziness but a weird, tender guilt. The
// therapist stays deadpan throughout; the human habit does the joking.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The diagnosis, assembled from named parts so each beat is visible.
const PARTS = {
  label: "Diagnosis: acute tab-hoarding",
  symptom: "47 tabs open, none of them read",
  cause: "because closing one feels like abandoning a child you never wanted.",
} as const;

function buildEntry(): string {
  return `${PARTS.label} — ${PARTS.symptom}, ${PARTS.cause}`;
}

interface GateReport {
  ok: boolean;
  codePoints: number;
  lines: number;
}

function validateEntry(entry: string): GateReport {
  const codePoints = [...entry].length;
  const lines = entry.split("\n").length;
  const ok =
    codePoints >= 1 &&
    codePoints <= 200 &&
    entry.trim().length > 0 &&
    lines === 1;
  return { ok, codePoints, lines };
}

function writeEntry(outDir: string, entry: string): string {
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, entry, "utf8");
  return outPath;
}

function verifyWritten(outPath: string, expected: string): string {
  const written = readFileSync(outPath, "utf8");
  if (written !== expected) {
    throw new Error("read-back mismatch");
  }
  return createHash("sha256").update(written, "utf8").digest("hex");
}

function main(): void {
  const entry = buildEntry();
  const report = validateEntry(entry);
  if (!report.ok) {
    throw new Error(
      `gate failed: ${report.codePoints} code points, ${report.lines} lines`,
    );
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outPath = writeEntry(outDir, entry);
  const sha = verifyWritten(outPath, entry);
  console.log(
    `gate passes: ${report.codePoints} characters, ${report.lines} line, sha256 ${sha}`,
  );
  console.log(`verified: ${JSON.stringify(entry)}`);
}

main();
