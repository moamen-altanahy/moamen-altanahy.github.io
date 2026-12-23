#!/usr/bin/env node
/* Checks the numbers a visitor actually sees.
   The site prints its figures at load from each project's own status file, so a stored copy can
   no longer go stale - but a loader can break, a source can move, and a case study can keep a
   hand-written number that nothing rewrites. This script renders the real pages in a browser,
   reads the numbers off them, and compares each one with the status file it claims to come from.
   Run: node tools/verify-freshness.mjs [--only=cards|reports|cases] [--site=URL]
   Exit 1 on any figure that does not match its source, or that the page failed to print.
   Needs puppeteer-core and a Chrome binary:
     PUPPETEER_CORE=/abs/path/to/node_modules/puppeteer-core CHROME_PATH=/usr/bin/google-chrome */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const SITE = arg("site", "https://moamen-altanahy.github.io").replace(/\/$/, "");
const ONLY = arg("only", "all");
const CHROME = process.env.CHROME_PATH || "/usr/bin/google-chrome";

const require = createRequire(import.meta.url);
let puppeteer;
try {
  puppeteer = require(process.env.PUPPETEER_CORE || "puppeteer-core");
} catch {
  console.error("puppeteer-core is not installed. Set PUPPETEER_CORE to an absolute path to it:");
  console.error("  PUPPETEER_CORE=/path/to/node_modules/puppeteer-core node tools/verify-freshness.mjs");
  process.exit(2);
}

const production = JSON.parse(await readFile(path.join(ROOT, "production.json"), "utf8")).projects || {};
const projects = JSON.parse(await readFile(path.join(ROOT, "projects.json"), "utf8")).projects || [];

const problems = [];
const checked = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);

function shape(j) {
  if (j && j.ci) return j.ci;
  if (j && j.data && j.data.ci) return j.data.ci;
  if (j && j.data && (j.data.tests || j.data.load || j.data.coverage)) return j.data;
  return j;
}
async function source(id, entry) {
  const axes = entry.axes || {};
  const url = (axes.tests && axes.tests.source) || entry.status_url || entry.tests_source;
  if (!url) { fail(id, "no status source, so its numbers cannot be read at all"); return null; }
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 20000);
    const res = await fetch(url, { redirect: "follow", signal: ctl.signal, headers: { "user-agent": "Mozilla/5.0" } });
    clearTimeout(timer);
    if (!res.ok) { fail(id, `the status source answered ${res.status}: ${url}`); return null; }
    const d = shape(await res.json());
    return {
      url,
      tests: d.tests && d.tests.total != null ? Number(d.tests.total) : null,
      lines: d.coverage && d.coverage.lines != null ? Number(d.coverage.lines) : null,
      p95: d.load && d.load.p95Ms != null ? Number(d.load.p95Ms) : null
    };
  } catch (e) {
    fail(id, `the status source did not answer: ${url} (${e.name})`);
    return null;
  }
}

const num = (v) => (v == null || Number.isNaN(Number(v)) ? null : Number(v));
const r2 = (n) => Math.round(n * 100) / 100;
const close = (a, b, tol) => a != null && b != null && Math.abs(a - b) <= tol;

function readReport(page) {
  return page.evaluate(() => {
    const pick = (part) => {
      const n = document.querySelector(`.prod-val[data-part="${part}"]`);
      return n ? n.textContent.trim() : null;
    };
    return {
      tests: pick("tests"), coverage: pick("coverage"), performance: pick("performance"),
      back: !!document.querySelector('#report-nav a[href="https://moamen-altanahy.github.io/"]'),
      contact: !!document.querySelector('#report-nav a[href^="mailto:"]')
    };
  });
}
function readCards(page) {
  return page.evaluate(() => [...document.querySelectorAll("article.card")].map((c) => {
    const link = c.querySelector(".acts a");
    const meta = c.querySelector(".pcard-meta");
    return { href: link ? link.getAttribute("href") : "", meta: meta ? meta.textContent : "" };
  }));
}
function readText(page) {
  return page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
}

const mTests = (s) => { const m = String(s).match(/(\d+)\s+tests passing/); return m ? Number(m[1]) : null; };
const mCov = (s) => { const m = String(s).match(/([\d.]+)% line coverage/); return m ? Number(m[1]) : null; };
const mP95 = (s) => {
  const a = String(s).match(/p95\s+([\d.]+)\s*ms/);
  if (a) return Number(a[1]);
  const b = String(s).match(/([\d.]+)\s*ms p95/);
  return b ? Number(b[1]) : null;
};

const browser = await puppeteer.launch({
  executablePath: CHROME,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
  headless: "new"
});

async function visit(url) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
  await page.goto(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(), { waitUntil: "networkidle2", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500));
  return { page, errors };
}

// 1. the homepage cards
if (ONLY === "all" || ONLY === "cards") {
  const { page, errors } = await visit(`${SITE}/?lang=en`);
  const cards = await readCards(page);
  await page.close();
  if (errors.length) fail("homepage", `page errors: ${errors[0]}`);
  for (const project of projects) {
    const entry = production[project.id] || {};
    const src = await source(project.id, entry);
    if (!src) continue;
    const app = ((project.links && project.links.app) || "").replace(/\/$/, "");
    const card = cards.find((c) => app && c.href.replace(/\/$/, "") === app);
    if (!card) { fail(project.id, "no card found on the homepage for this project"); continue; }
    const meta = card.meta;
    if (/not read/.test(meta)) { fail(project.id, `the card says its numbers were not read: "${meta.slice(0, 90)}"`); continue; }
    const t = num((meta.match(/(\d+)\s*tests/) || [])[1]);
    const c = num((meta.match(/([\d.]+)% lines/) || [])[1]);
    const p = num((meta.match(/p95\s+([\d.]+)\s*ms/) || [])[1]);
    if (src.tests != null && t !== src.tests) fail(project.id, `card prints ${t} tests, the status file says ${src.tests}`);
    if (src.lines != null && !close(c, r2(src.lines), 0.006)) fail(project.id, `card prints ${c}% lines, the status file says ${r2(src.lines)}%`);
    if (src.p95 != null && !close(p, r2(src.p95), 0.006)) fail(project.id, `card prints p95 ${p} ms, the status file says ${r2(src.p95)} ms`);
    checked.push(`card ${project.id}`);
  }
}

// 2. the report pages: their figures and their way back
if (ONLY === "all" || ONLY === "reports") {
  for (const project of projects) {
    const entry = production[project.id] || {};
    const url = project.links && project.links.report;
    if (!url) { fail(project.id, "no report page in projects.json"); continue; }
    const src = await source(project.id, entry);
    const { page, errors } = await visit(url);
    const shown = await readReport(page);
    await page.close();
    if (errors.length) fail(project.id, `report page errors: ${errors[0]}`);
    if (!shown.back) fail(project.id, `the report page has no link back to the portfolio: ${url}`);
    if (!shown.contact) fail(project.id, `the report page has no contact link: ${url}`);
    if (!src) continue;
    const t = shown.tests ? num((shown.tests.match(/(\d+)/) || [])[1]) : null;
    if (!shown.tests || /not read/.test(shown.tests)) fail(project.id, `the report page printed no test count (${shown.tests || "missing"})`);
    else if (src.tests != null && t !== src.tests) fail(project.id, `report prints "${shown.tests}", the status file says ${src.tests} tests`);
    if (shown.coverage && !/not read/.test(shown.coverage) && src.lines != null) {
      const c = num((shown.coverage.match(/([\d.]+)%/) || [])[1]);
      if (!close(c, r2(src.lines), 0.006)) fail(project.id, `report prints ${c}% coverage, the status file says ${r2(src.lines)}%`);
    }
    if (shown.performance && !/not read/.test(shown.performance) && src.p95 != null) {
      const p = num((shown.performance.match(/p95\s+([\d.]+)/) || [])[1]);
      if (!close(p, r2(src.p95), 0.006)) fail(project.id, `report prints p95 ${p} ms, the status file says ${r2(src.p95)} ms`);
    }
    checked.push(`report ${project.id}`);
  }
}

// 3. the case studies, whose prose quotes the same figures
if (ONLY === "all" || ONLY === "cases") {
  for (const project of projects) {
    const entry = production[project.id] || {};
    const url = project.links && project.links.caseStudy;
    if (!url) continue;
    const src = await source(project.id, entry);
    const { page, errors } = await visit(url);
    const text = await readText(page);
    await page.close();
    if (errors.length) fail(project.id, `case study errors: ${errors[0]}`);
    if (!src) continue;
    if (/not read/.test(text)) { fail(project.id, "the case study prints a figure it says was not read"); continue; }
    const t = mTests(text), c = mCov(text), p = mP95(text);
    if (src.tests != null && t != null && t !== src.tests) fail(project.id, `case study prints ${t} tests passing, the status file says ${src.tests}`);
    if (src.lines != null && c != null && !close(c, r2(src.lines), 0.006)) fail(project.id, `case study prints ${c}% line coverage, the status file says ${r2(src.lines)}%`);
    if (src.p95 != null && p != null && !close(p, r2(src.p95), 0.006)) fail(project.id, `case study prints p95 ${p} ms, the status file says ${r2(src.p95)} ms`);
    checked.push(`case study ${project.id}`);
  }
}

await browser.close();

for (const p of problems) console.error("FAIL  " + p);
console.log(`${checked.length} surface(s) rendered and compared against their status files.`);
if (problems.length) {
  console.error(`${problems.length} figure(s) do not match their source. Fix the page, not the number.`);
  process.exit(1);
}
console.log("Every rendered figure matches the status file it cites.");
