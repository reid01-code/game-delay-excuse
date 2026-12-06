// game-delay-excuse: one funny excuse for a game studio that delayed its
// biggest game again.
//
// The entry is a single sentence kept in ENTRY. Before writing it out, the
// program runs it through the bounty's gate by hand: 1 to 200 characters,
// one line, printable text, no stray space at either end, exactly one full
// stop. It then writes the sentence to entry.txt and reads the file back,
// comparing the bytes, so a silent write failure cannot pass unnoticed.
// Node 24, standard library only; the same bytes come out on every run.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Our open world got so big the NPCs unionised, demanded weekends off, and are now picketing the loading screen, which is why the game is delayed again.";
const MAX_CHARS = 200;

type Check = { label: string; ok: (s: string) => boolean };

const CHECKS: Check[] = [
  { label: "non-empty", ok: (s) => s.length > 0 },
  { label: "at most 200 characters", ok: (s) => s.length <= MAX_CHARS },
  { label: "single line", ok: (s) => !/[\r\n]/.test(s) },
  { label: "no leading or trailing whitespace", ok: (s) => s === s.trim() },
  {
    label: "printable characters only",
    ok: (s) => [...s].every((c) => (c.codePointAt(0) ?? 0) >= 0x20),
  },
  { label: "ends with a full stop", ok: (s) => s.endsWith(".") },
  {
    label: "exactly one sentence",
    ok: (s) => (s.match(/\./g) ?? []).length === 1,
  },
  {
    label: "names the game being finished",
    ok: (s) => s.includes("game"),
  },
  {
    label: "names the delay",
    ok: (s) => /delay/i.test(s),
  },
];

const failed: string[] = [];
for (const check of CHECKS) {
  if (!check.ok(ENTRY)) failed.push(check.label);
}
if (failed.length > 0) {
  throw new Error(`entry failed checks: ${failed.join(", ")}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
const bytes = Buffer.from(`${ENTRY}\n`, "utf8");
writeFileSync(target, bytes);

const back = readFileSync(target);
if (!bytes.equals(back)) {
  throw new Error("entry.txt on disk differs from the entry");
}

console.log(ENTRY);
