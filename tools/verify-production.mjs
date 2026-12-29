#!/usr/bin/env node
/* Checks production.json before it goes live.
   Run: node tools/verify-production.mjs [--offline]
   Exit 1 on any problem. Nothing in the file is trusted until this passes. */

import { readFile } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "production.json");
const AXES = ["database_api", "tests", "coverage", "ci_cd", "staging", "security", "performance", "monitoring", "docs", "seed_data"];
// The nine rows the project page must show, in his order. A row is built from one or more
// stored axes; production.js must declare exactly these keys, in this order.
const ROWS = [
  ["database_api", ["database_api"]],
  ["tests_coverage", ["tests", "coverage"]],
  ["ci_staging", ["ci_cd", "staging"]],
  ["security", ["security"]],
  ["performance", ["performance"]],
  ["monitoring", ["monitoring"]],
  ["docs", ["docs"]],
  ["seed_data", ["seed_data"]],
  ["video_case_study", null],
];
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

  if (entry.staging && (entry.staging.url || entry.staging.health_url)) {
    if (!isUrl(entry.staging.url)) fail(id, "staging.url must be a URL a stranger can open");
    if (!isUrl(entry.staging.health_url)) fail(id, "staging.health_url must be a URL");
    if (isUrl(entry.staging.url) && isUrl(entry.staging.health_url)) jobs.push(reachable(entry.staging.health_url, "staging health", id));
  } else {
    warn(id, "no staging yet, so no staging button (allowed while the axis stays pending)");
  }

  if (!entry.video || !isUrl(entry.video.url)) warn(id, "no walkthrough video yet, its row says pending");
  if (!entry.case_study || !isUrl(entry.case_study.url)) warn(id, "no case study yet, its row says pending");

  const axes = entry.axes || {};
  for (const axis of AXES) {
    const a = axes[axis];
    if (!a) { fail(id, `axes.${axis} is missing (write it as pending if it is not done)`); continue; }
    if (a.status === "not_applicable") { warn(id, `axes.${axis} is not applicable: ${a.note || "no reason given"}`); continue; }
    if (a.status !== "verified") { warn(id, `axes.${axis} shows as ${a.status || "pending"}`); continue; }
    if (!isUrl(a.evidence)) fail(id, `axes.${axis}.evidence must be a URL`);
    const liveOk = a.kind && isUrl(a.source);
    if (!a.value && !liveOk) fail(id, `axes.${axis} needs either a value with evidence, or a kind and a source the page reads at load`);
    if (a.value && liveOk) fail(id, `axes.${axis} carries both a stored value and a live source; a stored number can go stale, so keep only the source`);
  }
  for (const extra of Object.keys(axes)) {
    if (!AXES.includes(extra)) warn(id, `unknown axis "${extra}" is ignored by the page`);
  }

  // Numbers taken from a repository status file instead of the live endpoint must say so,
  // naming both the commit the numbers came from and the commit the deployment was built from.
  const fromRepoFile = Object.values(axes).some((a) => isUrl(a?.evidence) && /raw\.githubusercontent\.com/.test(a.evidence));
  if (fromRepoFile) {
    const note = String(entry.build_note || "");
    if (!note) fail(id, "numbers come from a repository status file, so build_note must name both commits");
    else {
      if (!/\b[0-9a-f]{7}\b/.test(note)) fail(id, "build_note must name the commit the numbers came from");
      const commits = note.match(/\b[0-9a-f]{7}\b/g) || [];
      if (commits.length < 2) fail(id, "build_note must name both the numbers commit and the deployed build commit");
    }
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

// --- the nine rows on the page ------------------------------------------------

// The page must show exactly his nine items, in his order, each wired to the axes behind it.
const prodjs = await readFile(path.join(ROOT, "production.js"), "utf8");
const itemsBlock = prodjs.match(/var ITEMS = \[([\s\S]*?)\];/);
if (!itemsBlock) fail("production.js", "the ITEMS list that defines the nine rows is gone");
else {
  const keys = [...itemsBlock[1].matchAll(/key:\s*"([a-z_]+)"/g)].map((m) => m[1]);
  const want = ROWS.map((r) => r[0]);
  if (keys.length !== 9) fail("production.js", `the page must show nine rows, it declares ${keys.length}`);
  else if (keys.join(",") !== want.join(",")) fail("production.js", `the nine rows are out of order or renamed: ${keys.join(",")} (expected ${want.join(",")})`);
  const chunks = [...itemsBlock[1].matchAll(/\{\s*key:\s*"([a-z_]+)"[\s\S]*?\}/g)].map((m) => ({ key: m[1], body: m[0] }));
  for (const [rowKey, parts] of ROWS) {
    if (!parts) continue;
    const chunk = chunks.find((c) => c.key === rowKey);
    const m = chunk && chunk.body.match(/parts:\s*\[([^\]]*)\]/);
    const declared = m ? [...m[1].matchAll(/"([a-z_]+)"/g)].map((x) => x[1]) : [];
    if (declared.join(",") !== parts.join(",")) {
      fail("production.js", `row ${rowKey} must be built from ${parts.join("+")}, it reads ${declared.join("+") || "nothing"}`);
    }
  }
}

// The media folder carries no banned word either: no link or value may point at the old path.
for (const [id, entry] of Object.entries(doc.projects)) {
  const all = JSON.stringify(entry);
  if (/\/demos\//.test(all)) fail(id, "a link still points at the old /demos/ path");
}

// No banned wording may reach a reader, in English or Arabic, including in the values the
// page prints and the notes under them. The media folder name is a URL path and is not
// scanned here; only text a visitor reads.
const BANNED = /practice|sample|training|demo|synthetic|تدريب|تجريب|نموذج|عينة/i;
for (const [id, entry] of Object.entries(doc.projects)) {
  for (const [axis, a] of Object.entries(entry.axes || {})) {
    for (const k of ["value", "note"]) {
      const v = a && a[k];
      if (typeof v === "string" && BANNED.test(v)) fail(id, `axes.${axis}.${k} carries banned wording: "${v.slice(0, 80)}"`);
    }
  }
  const note = entry.build_note;
  if (typeof note === "string" && BANNED.test(note)) fail(id, `build_note carries banned wording: "${note.slice(0, 80)}"`);
}

// --- structural rules the site itself must keep -----------------------------

// A card is not done unless it links its case study. Cards are built in app.js, and the
// case study comes from this file, so the wiring has to be there.
const appjs = await readFile(path.join(ROOT, "app.js"), "utf8");
if (!/case_study\.url/.test(appjs)) fail("app.js", "the card no longer reads case_study from production.json, so cards would stop linking it");
if (!/T\[lang\]\.case/.test(appjs)) fail("app.js", "the card no longer prints the case study label");

// A case study is not done unless it returns to the portfolio and offers contact.
for (const [id, entry] of Object.entries(doc.projects)) {
  const url = entry.case_study && entry.case_study.url;
  if (!url || !url.startsWith("https://moamen-altanahy.github.io/")) continue;
  const rel = url.replace("https://moamen-altanahy.github.io/", "");
  const file = path.join(ROOT, rel);
  if (!existsSync(file)) continue; // already reported above
  const html = await readFile(file, "utf8");
  if (!/href="https:\/\/moamen-altanahy\.github\.io\/"/.test(html)) fail(id, "the case study page has no link back to the portfolio");
  if (!/href="mailto:|href="#contact"/.test(html)) fail(id, "the case study page has no contact link");
}

// Every report page must give the visitor a way back to the portfolio and a way to reach him.
// The line is drawn by production.js on any page that carries a project block, so the page has to
// load that script, and the script has to carry both links.
const prodSource = await readFile(path.join(ROOT, "production.js"), "utf8");
const navBlock = prodSource.match(/function nav\(\)[\s\S]*?\n  \}/);
if (!navBlock) fail("production.js", "the back-and-contact line is gone, so a report page has no way back to the portfolio");
else {
  if (!/https:\/\/moamen-altanahy\.github\.io\//.test(navBlock[0])) fail("production.js", "the back-and-contact line carries no link to the portfolio");
  if (!/mailto:/.test(navBlock[0])) fail("production.js", "the back-and-contact line carries no contact link");
}
if (!/querySelector\("\[data-production\]"\)[\s\S]{0,400}?nav\(\)/.test(prodSource)) {
  fail("production.js", "the back-and-contact line is not tied to a page that carries a project block");
}
for (const project of projectsJson.projects || []) {
  const rep = project.links && project.links.report;
  if (!rep) continue;
  const PREFIX = "https://moamen-altanahy.github.io/";
  const rel = rep.startsWith(PREFIX) ? rep.slice(PREFIX.length) : rep.startsWith("/") ? rep.slice(1) : null;
  if (!rel) { fail(project.id, "the report URL is not on this site, so it cannot be checked"); continue; }
  let file = path.join(ROOT, rel);
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!existsSync(file)) { warn(project.id, `the report page is not in the repo clone, so its back-and-contact line is unchecked: ${rel}`); continue; }
  const html = await readFile(file, "utf8");
  if (!/src="\/production\.js/.test(html)) fail(project.id, `the report page does not load production.js, so it draws no back-and-contact line: ${rel}`);
  if (!/data-production/.test(html)) fail(project.id, `the report page carries no project block, so the back-and-contact line never draws: ${rel}`);
}

// Every project page must reach its case study, and the case study must come back to the page.
// Every project page must also carry its walkthrough video. A new page cannot ship without them.
const SITE = "https://moamen-altanahy.github.io/";
function siteRel(url) {
  if (!url) return null;
  if (url.startsWith(SITE)) return url.slice(SITE.length);
  if (url.startsWith("/")) return url.slice(1);
  return null;
}
for (const [id, entry] of Object.entries(doc.projects)) {
  if (entry.verified !== true) continue;
  const repRel = siteRel(entry.report);
  if (!repRel) { fail(id, "the entry has no report page URL, so nothing links the project page to its case study"); continue; }
  const repFile = path.join(ROOT, repRel);
  if (!existsSync(repFile)) { fail(id, `the report page is not in the repo: ${repRel}`); continue; }
  const repHtml = await readFile(repFile, "utf8");
  const cs = entry.case_study && entry.case_study.url;
  if (!cs) fail(id, "no case study URL in the entry, so the page has no case study to link");
  else if (!repHtml.includes(cs)) fail(id, `the report page does not link its case study: ${repRel}`);
  const vid = entry.video && entry.video.url;
  if (!vid) fail(id, "no walkthrough video in the entry, so the page has no video link");
  else if (!repHtml.includes(vid)) fail(id, `the report page does not link its walkthrough video: ${repRel}`);
  const csRel = siteRel(cs);
  if (csRel && existsSync(path.join(ROOT, csRel))) {
    const csHtml = await readFile(path.join(ROOT, csRel), "utf8");
    if (!csHtml.includes(entry.report.startsWith(SITE) ? entry.report : SITE + repRel)) {
      fail(id, "the case study does not link back to its own report page");
    }
  }
}

// Any page that carries a project block must also carry that project's case study link, so a
// visitor who lands on a dashboard or a report never has to go back to the homepage to find it.
const { readdirSync } = await import("node:fs");
const htmlFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const full = path.join(dir, name);
    if (name.endsWith(".html")) htmlFiles.push(full);
    else if (!name.includes(".")) { try { walk(full); } catch { /* not a directory */ } }
  }
})(ROOT);
for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  const m = html.match(/data-project="([^"]+)"/);
  if (!m) continue;
  const entry = doc.projects[m[1]];
  if (!entry) { fail(path.relative(ROOT, file), `carries a block for unknown project ${m[1]}`); continue; }
  const cs = entry.case_study && entry.case_study.url;
  if (!cs) continue; // reported above
  if (!html.includes(cs)) fail(path.relative(ROOT, file), "carries a project block but does not link that project's case study");
}

// The homepage cards are built from projects.json, so the case study link has to be there too:
// a card that waits for production.json to load can otherwise reach nothing.
for (const project of projectsJson.projects || []) {
  if (!project.links || !project.links.caseStudy) fail(project.id, "projects.json carries no links.caseStudy, so its card cannot link the case study");
  if (!project.links || !project.links.report) fail(project.id, "projects.json carries no links.report, so its card cannot reach the report page");
}

// No test count may be written into a card unless the project's verified entry carries it.
const numbersIn = (text) => (String(text).match(/(\d{1,4})\s*(?:tests?|اختبار)/gi) || []);
for (const project of projectsJson.projects || []) {
  const text = [project.summary && project.summary.en, project.summary && project.summary.ar].filter(Boolean).join(" ");
  const found = numbersIn(text);
  if (!found.length) continue;
  const entry = doc.projects[project.id];
  const verifiedTests = entry && entry.verified === true && entry.axes && entry.axes.tests && entry.axes.tests.status === "verified";
  if (!verifiedTests) {
    fail(project.id, `the card states a test count (${found.join(", ")}) but this project has no verified tests entry; read the count from its status page first`);
    continue;
  }
  const value = entry.axes.tests.value || "";
  if (!value) continue; // read at load from the entry's source
  for (const phrase of found) {
    const n = phrase.match(/\d+/)[0];
    if (!value.includes(n)) fail(project.id, `the card says ${n} tests but the verified entry says "${value}"`);
  }
}

await Promise.all(jobs);

for (const w of warnings) console.warn("warn  " + w);
for (const p of problems) console.error("FAIL  " + p);
const verifiedCount = Object.values(doc.projects).filter((e) => e.verified === true).length;
console.log(`\n${verifiedCount} verified of ${Object.keys(doc.projects).length} entries, ${known.size} projects known.`);
if (problems.length) { console.error(`${problems.length} problem(s). Do not commit.`); process.exit(1); }
console.log("production.json passes.");
