// One line, one excuse: why the game is delayed again.
//
// The studio's open world grew so large that its NPCs formed a union,
// demanded weekends off, and took their protest to the loading screen.
// That is the whole excuse, in a single sentence, and this file is the
// only place it lives: it checks the sentence, writes it to entry.txt,
// and reads it back to prove the bytes on disk are the ones intended.
// Node 24, standard library only. Every run produces the same bytes.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const excuse =
  "Our open world got so big the NPCs unionised, demanded weekends off, and are now picketing the loading screen, which is why the game is delayed again.";

const CHAR_CAP = 200;

function isNonEmpty(text: string): boolean {
  return text.length > 0;
}

function fitsCap(text: string): boolean {
  return text.length <= CHAR_CAP;
}

function isOneLine(text: string): boolean {
  return !text.includes("\n") && !text.includes("\r");
}

function hasCleanEnds(text: string): boolean {
  return text.trim() === text;
}

function isPrintable(text: string): boolean {
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) return false;
  }
  return true;
}

function endsWithFullStop(text: string): boolean {
  return text.length > 0 && text[text.length - 1] === ".";
}

function isSingleSentence(text: string): boolean {
  let stops = 0;
  for (const ch of text) {
    if (ch === "." || ch === "!" || ch === "?") stops += 1;
  }
  return stops === 1 && endsWithFullStop(text);
}

function mentionsGame(text: string): boolean {
  return text.toLowerCase().includes("game");
}

function mentionsDelay(text: string): boolean {
  return text.toLowerCase().includes("delay");
}

const gates: Array<[string, (text: string) => boolean]> = [
  ["empty entry", isNonEmpty],
  [`over ${CHAR_CAP} characters`, fitsCap],
  ["spans more than one line", isOneLine],
  ["leading or trailing whitespace", hasCleanEnds],
  ["non-printable character", isPrintable],
  ["does not end with a full stop", endsWithFullStop],
  ["not exactly one sentence", isSingleSentence],
  ["does not mention the game", mentionsGame],
  ["does not mention the delay", mentionsDelay],
];

const failures: string[] = [];
for (const [name, test] of gates) {
  if (!test(excuse)) failures.push(name);
}
if (failures.length > 0) {
  throw new Error(`entry rejected: ${failures.join("; ")}`);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
const written = Buffer.from(excuse + "\n", "utf8");
writeFileSync(entryPath, written);

const onDisk = readFileSync(entryPath);
if (!written.equals(onDisk)) {
  throw new Error("entry.txt differs from the excuse after writing");
}

console.log(excuse);
