# Production data contract

Every project page carries one block that shows what the rebuild delivered. The block is
driven by `production.json`, never by hand-written numbers in the HTML, so a project that
finishes drops in without touching the page.

## How it works

1. A project page has one empty container near the end:

   ```html
   <section class="prod" data-production data-project="<project id>" hidden></section>
   <script src="/production.js" defer></script>
   ```

   `data-project` is the id used in `projects.json` (for example `accounting-hisabati-pro`).

2. `production.js` fetches `/production.json`, finds that id, and renders the block.
   It renders **nothing** unless the entry has `"verified": true` and every value it shows
   carries `evidence`. An entry that is missing, half-filled or unverified leaves the page
   exactly as it is today.

3. `node tools/verify-production.mjs` checks the file before anything is committed: shape,
   required evidence, and that each staging health URL, video URL and case study URL answers.

## What one entry looks like

```json
"accounting-hisabati-pro": {
  "verified": true,
  "verified_at": "2026-12-20T09:30:00Z",
  "tests": { "count": 34, "command": "pytest -q", "evidence": "https://github.com/moamen-altanahy/hisabati-pro/actions/runs/123456" },
  "staging": { "url": "https://hisabati-pro-staging.vercel.app", "health_url": "https://hisabati-pro-staging.vercel.app/health", "health_status": 200, "checked_at": "2026-12-20T09:30:00Z" },
  "video": { "url": "https://moamen-altanahy.github.io/demos/hisabati-pro.mp4" },
  "case_study": { "url": "https://moamen-altanahy.github.io/case-studies/accounting-hisabati-pro.html" },
  "axes": {
    "tests":       { "status": "verified", "evidence": "<url showing the run and the count>" },
    "ci_cd":       { "status": "verified", "evidence": "<url of the pipeline run that deployed staging>" },
    "security":    { "status": "verified", "evidence": "<url of the audit-log endpoint or the code that writes it>" },
    "performance": { "status": "verified", "evidence": "<url of the measured run>", "note": "p95 180 ms on the orders list at 50k rows" },
    "monitoring":  { "status": "verified", "evidence": "<url of the health check or the backup log>" },
    "docs":        { "status": "verified", "evidence": "<url of the docs page or README section>" },
    "seed_data":   { "status": "verified", "evidence": "<url of the seed script or the loaded dataset>" }
  }
}
```

### Fields

| Field | Required for | Notes |
| --- | --- | --- |
| `verified` | the whole block | `true` only after the build side checked it against the live deployment |
| `verified_at` | the whole block | ISO timestamp; the page prints the date |
| `tests.count` | the test line | the number the test runner printed, not an estimate |
| `tests.command` | the test line | the exact command, printed next to the count |
| `staging.url` | the staging button | a URL a stranger can open; leave `staging` empty until it is live, the button then stays off |
| `staging.health_url` | the staging button | must answer 200 when the verifier runs |
| `video.url` | the video link | a file under `/demos/` or a page that plays it |
| `case_study.url` | the case study link | a page on this site |
| `axes.<axis>.status` | each badge | `verified` or `pending`; only `verified` renders |
| `axes.<axis>.evidence` | each badge | a URL that shows the thing being claimed |
| `axes.performance.note` | optional | one measured line, printed under the badge |

## What the build side needs to send per project

1. The test command and the count it printed, plus a link to the run that shows it.
2. The staging URL and a health endpoint that returns 200 without signing in.
3. The video file (or its URL) and the case study page.
4. For each of the seven axes: a one-line claim and the URL that proves it.
5. Whether the staging build is safe to hand to a stranger: no real customer data, no
   shared credentials that lead anywhere else.

Nothing goes into `production.json` until all of that is in hand. If one axis is not done,
it stays `pending` and its badge stays off the page; the rest of the block still renders.

## Two rules for later entries

**Monitoring.** The monitoring badge may only claim a backup where a restore drill actually ran,
and its evidence is the run URL that shows the drill. Where no drill has run, the badge note says
health and logs only, never backup.

**Database axis.** He has ordered a real database and API on all 22 projects. Where a project's data
is still a JSON file served straight to the page, the database axis stays pending until the lane says
the data comes from the database. Do not mark it verified because a schema file exists.

## Banned wording

The same rules as the rest of the site: no AI tools mentioned, no practice/sample/training/
demo/synthetic wording in English or Arabic, the only site URL is
`https://moamen-altanahy.github.io/`, no fees, no ID, no face photo.
