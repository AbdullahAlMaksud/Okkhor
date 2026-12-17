// Usage: node scripts/benchmark.mjs <cli> <model> <dev.tsv> <audio-dir> [count]
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
const [cli, model, tsv, files, count = "100"] = process.argv.slice(2);
const rows = readFileSync(tsv, "utf8")
  .trim()
  .split(/\r?\n/)
  .map((l) => l.split("\t"))
  .filter((r) => existsSync(join(files, r[1])))
  .slice(0, +count);
if (rows.length !== +count) throw Error("Insufficient audio");
const tokens = (s) =>
  s
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N} ]/gu, " ")
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
function distance(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1];
    for (let j = 0; j < b.length; j++)
      next.push(
        Math.min(next[j] + 1, row[j + 1] + 1, row[j] + Number(a[i] !== b[j])),
      );
    row = next;
  }
  return row[b.length];
}
let total = 0,
  errors = 0,
  duration = 0,
  time = 0;
const prompt = readFileSync("desktop/src/voice.rs", "utf8").match(
  /const PROMPT\s*:\s*&str\s*=\s*"([^"]+)"/,
)[1];
for (const [, name, , ref, , samples] of rows) {
  const start = performance.now();
  const result = spawnSync(
    cli,
    [
      "-m",
      model,
      "-l",
      "bn",
      "-nt",
      "-bs",
      "1",
      "-bo",
      "1",
      "-of",
      "okkhor",
      "--prompt",
      prompt,
      "-f",
      "-",
    ],
    {
      windowsHide: true,
      input: readFileSync(join(files, name)),
      timeout: 90000,
    },
  );
  if (result.status !== 0)
    throw Error(String(result.error || result.stderr || result.status));
  const ms = performance.now() - start;
  time += ms;
  const got = result.stdout.toString("utf8").trim();
  const expected = tokens(ref),
    diff = distance(expected, tokens(got));
  duration += +samples / 16000;
  total += expected.length;
  errors += diff;
  console.log(JSON.stringify({ name, ms: Math.round(ms), ref, got, diff }));
}
console.log(
  JSON.stringify({
    clips: rows.length,
    seconds: duration,
    elapsed: time / 1000,
    mean: time / rows.length / 1000,
    wordErrorRate: errors / total,
  }),
);
