#!/usr/bin/env node
/* Checks production.json before it goes live.
   Run: node tools/verify-production.mjs [--offline]
   Exit 1 on any problem. Nothing in the file is trusted until this passes. */

import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "production.json");
const AXES = ["tests", "ci_cd", "security", "performance", "monitoring", "docs", "seed_data"];
const offline = process.argv.includes("--offline");

const problems = [];
const warnings = [];

function fail(id, msg) { problems.push(`${id}: ${msg}`); }
function warn(id, msg) { warnings.push(`${id}: ${msg}`); }
function isUrl(v) { return typeof v === "string" && /^https?:\/\//.test(v); }

async function reachable(url, label, id) {
  if (offline) { warn(id, `${label} not checked (offline)`); return; }
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 20000);
    const res = await fetch(url, { redirect: "follow", signal: ctl.signal });
    clearTimeout(timer);
    if (!res.ok) fail(id, `${label} answered ${res.status}: ${url}`);
  } catch (e) {
    fail(id, `${label} did not answer: ${url} (${e.name})`);
  }
}

const raw = await readFile(FILE, "utf8");
let doc;
try { doc = JSON.parse(raw); } catch (e) { console.error("production.json is not valid JSON:", e.message); process.exit(1); }

if (doc.schema !== 1) fail("file", "schema must be 1");
if (!doc.projects || typeof doc.projects !== "object") { console.error("production.json has no projects object"); process.exit(1); }

const projectsJson = JSON.parse(await readFile(path.join(ROOT, "projects.json"), "utf8"));
const known = new Set((projectsJson.projects || []).map((p) => p.id));

const jobs = [];
for (const [id, entry] of Object.entries(doc.projects)) {
  if (!known.has(id)) fail(id, "no such project id in projects.json");
  if (entry.verified !== true) {
    warn(id, "not verified, the page shows nothing for it");
    continue;
  }
  if (!entry.verified_at || Number.isNaN(Date.parse(entry.verified_at))) fail(id, "verified_at is missing or not a date");

  if (!entry.tests || typeof entry.tests.count !== "number" || !Number.isFinite(entry.tests.count)) fail(id, "tests.count must be the number the runner printed");
  if (!entry.tests || !entry.tests.command) fail(id, "tests.command is missing");
  if (!entry.tests || !isUrl(entry.tests.evidence)) fail(id, "tests.evidence must be a URL");

  if (entry.staging && (entry.staging.url || entry.staging.health_url)) {
    if (!isUrl(entry.staging.url)) fail(id, "staging.url must be a URL a stranger can open");
    if (!isUrl(entry.staging.health_url)) fail(id, "staging.health_url must be a URL");
    if (isUrl(entry.staging.url) && isUrl(entry.staging.health_url)) jobs.push(reachable(entry.staging.health_url, "staging health", id));
  } else {
    warn(id, "no staging yet, so no staging button (allowed while the axis stays pending)");
  }

  if (!entry.video || !isUrl(entry.video.url)) fail(id, "video.url is missing");
  if (!entry.case_study || !isUrl(entry.case_study.url)) fail(id, "case_study.url is missing");

  const axes = entry.axes || {};
  for (const axis of AXES) {
    const a = axes[axis];
    if (!a) { fail(id, `axes.${axis} is missing`); continue; }
    if (a.status !== "verified") { warn(id, `axes.${axis} is ${a.status || "unset"}, its badge stays off`); continue; }
    if (!isUrl(a.evidence)) fail(id, `axes.${axis}.evidence must be a URL`);
  }
  for (const extra of Object.keys(axes)) {
    if (!AXES.includes(extra)) warn(id, `unknown axis "${extra}" is ignored by the page`);
  }

  if (isUrl(entry.video?.url)) jobs.push(reachable(entry.video.url, "video", id));
  if (isUrl(entry.case_study?.url)) {
    if (entry.case_study.url.startsWith("https://moamen-altanahy.github.io/")) {
      const rel = entry.case_study.url.replace("https://moamen-altanahy.github.io/", "");
      if (!existsSync(path.join(ROOT, rel))) fail(id, `case study file is not in the repo yet: ${rel}`);
    }
    jobs.push(reachable(entry.case_study.url, "case study", id));
  }
}

await Promise.all(jobs);

for (const w of warnings) console.warn("warn  " + w);
for (const p of problems) console.error("FAIL  " + p);
const verifiedCount = Object.values(doc.projects).filter((e) => e.verified === true).length;
console.log(`\n${verifiedCount} verified of ${Object.keys(doc.projects).length} entries, ${known.size} projects known.`);
if (problems.length) { console.error(`${problems.length} problem(s). Do not commit.`); process.exit(1); }
console.log("production.json passes.");
