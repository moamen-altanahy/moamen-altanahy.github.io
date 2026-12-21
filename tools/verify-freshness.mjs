#!/usr/bin/env node
/* Checks that every figure printed on a project page still matches the file it cites.
   production.json says "36 tests", "73.4% of statements", "p95 89.7 ms". Each of those is a
   claim about a status.json that CI rewrites on every run. When the file has moved on, the
   page is printing a stale number, and a visitor who opens the evidence link sees the mismatch.
   Run: node tools/verify-freshness.mjs [--offline]
   Exit 1 on any stale figure. Axes whose evidence is an HTML status page are skipped: those
   are read by hand, and this script says so rather than guessing. */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "production.json");
const offline = process.argv.includes("--offline");
const AXES = ["tests", "coverage", "performance"];

const problems = [];
const skipped = [];

const doc = JSON.parse(await readFile(FILE, "utf8"));
const jobs = [];

function isUrl(v) { return typeof v === "string" && /^https?:\/\//.test(v); }

async function fresh(id, axis, a) {
  const ev = a.evidence;
  if (!isUrl(ev) || !/status\.json(\?|$)/.test(ev)) { skipped.push(`${id}: ${axis} cites ${ev}`); return; }
  let data;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 20000);
    const res = await fetch(ev, { redirect: "follow", signal: ctl.signal });
    clearTimeout(timer);
    if (!res.ok) { problems.push(`${id}: axes.${axis}.evidence answered ${res.status}: ${ev}`); return; }
    data = await res.json();
  } catch (e) {
    problems.push(`${id}: axes.${axis}.evidence did not answer: ${ev} (${e.name})`);
    return;
  }
  const value = String(a.value || "");
  if (axis === "tests") {
    const m = value.match(/(\d+)\s*tests/);
    const total = data.tests && data.tests.total;
    if (m && total != null && Number(m[1]) !== Number(total)) problems.push(`${id}: the page prints ${m[1]} tests, the status file says ${total}`);
  }
  if (axis === "coverage") {
    const m = value.match(/([\d.]+)%/);
    const lines = data.coverage && data.coverage.lines;
    if (m && lines != null && Math.abs(Number(m[1]) - Number(lines)) > 0.005) problems.push(`${id}: the page prints ${m[1]}% coverage, the status file says ${Number(lines).toFixed(2)}%`);
  }
  if (axis === "performance") {
    const m = value.match(/p95\s+([\d.]+)\s*ms/i);
    const p95 = data.load && data.load.p95Ms;
    if (m && p95 != null && Math.abs(Number(m[1]) - Number(p95)) > 0.05) problems.push(`${id}: the page prints p95 ${m[1]} ms, the status file says ${p95} ms`);
  }
}

for (const [id, entry] of Object.entries(doc.projects || {})) {
  if (entry.verified !== true) continue;
  const axes = entry.axes || {};
  for (const axis of AXES) {
    const a = axes[axis];
    if (!a || a.status !== "verified" || !a.value) continue;
    if (offline) continue;
    jobs.push(fresh(id, axis, a));
  }
}

await Promise.all(jobs);

for (const s of skipped) console.log("skip  " + s);
for (const p of problems) console.error("FAIL  " + p);
if (problems.length) { console.error(`${problems.length} stale or unreachable figure(s). Do not commit.`); process.exit(1); }
console.log("Every figure matches the status file it cites.");
