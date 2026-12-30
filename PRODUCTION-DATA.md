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

## Which numbers win when a deployment lags

The source is the project's own status endpoint: the value on the page is what that endpoint serves.

One exception, for the case where the endpoint itself is behind. When the endpoint's numbers-commit is
older than the commit the deployment was built from, the page may take the numbers from the repository's
committed status file for the newer run, and the block's note must say so in one sentence that names both
commits: the one the numbers came from and the one the deployment was built from. A reader must never see a
failed counter from a build that predates its fix, and must never see numbers with no line saying where
they came from.

If the committed file is older than the deployed build too, the endpoint wins and the page shows the lag.
The verifier enforces the note whenever an axis points at a repository status file.

## The nine items

Every project block shows these nine, always in this order, each as its own row with its real
value and a link to the evidence. They are the nine he fixed on 21 December, in his order:

1. A real database and a real API (a dashboard too, never a data file baked into the page)
2. Unit, integration and end-to-end tests, with a real coverage number
3. Automatic deploy, and a working staging environment with its own database
4. Permissions, rate limits, hardening and an audit log
5. Indexes, cache, measured response times and a load test with a number
6. Structured logs, error tracking, a health check, and a backup whose restore was actually tried
7. Architecture, decisions, API reference and how to run it
8. Realistic data with the error cases and the limits a visitor can try
9. A short walkthrough video and a case study

Rows 2, 3 and 9 are built from more than one thing: row 2 from `tests` and `coverage`, row 3 from
`ci_cd` and `staging`, row 9 from `video.url` and `case_study.url`. A row made of parts is verified
only when every part is verified, so a merged row can never hide a part that is still missing.
`tools/verify-production.mjs` fails the build if the page declares anything other than these nine,
in this order, wired to these parts.

An item that is not done yet shows as **Pending**, in a dashed row. An item that genuinely does
not apply shows as **Not applicable**, with the reason. Neither disappears: a reader can tell the
difference between not done, not applicable and done.

## What one entry looks like

```json
"accounting-hisabati-pro": {
  "verified": true,
  "verified_at": "2026-12-20T09:30:00Z",
  "video": { "url": "https://moamen-altanahy.github.io/videos/hisabati-pro.mp4" },
  "case_study": { "url": "https://moamen-altanahy.github.io/case-studies/accounting-hisabati-pro.html" },
  "axes": {
    "database_api":{ "status": "pending", "note": "the lane has not sent the database and API evidence link yet" },
    "tests":       { "status": "verified", "value": "34 tests passed, 0 failed", "evidence": "<url of the run>" },
    "coverage":    { "status": "verified", "value": "61.2% of statements", "evidence": "<url showing the summary>" },
    "ci_cd":       { "status": "verified", "value": "Last run 20 December, 34 passing", "evidence": "<url of the run>" },
    "staging":     { "status": "pending", "note": "not live yet" },
    "security":    { "status": "verified", "value": "one line of what is in place", "evidence": "<url>" },
    "performance": { "status": "verified", "value": "p95 180 ms at 300 requests", "evidence": "<url of the measured run>" },
    "monitoring":  { "status": "verified", "value": "restore drill: dump restored, row counts compared", "evidence": "<url of the drill>" },
    "docs":        { "status": "verified", "value": "docs/ plus the API reference", "evidence": "<url>" },
    "seed_data":   { "status": "verified", "value": "the edge cases the seed covers", "evidence": "<url>" }
  }
}
```

### Fields

| Field | Required for | Notes |
| --- | --- | --- |
| `verified` | the whole block | `true` only after the build side checked it against the live deployment |
| `verified_at` | the whole block | ISO timestamp; the page prints the date |
| `video.url` | the walkthrough link | a file under `/videos/`; without it the row says pending |
| `case_study.url` | the case study link | a page on this site; without it the row says pending |
| `axes.<item>.status` | every item | `verified`, `pending` or `not_applicable` |
| `axes.<item>.value` | verified items | the line the page prints, with the real number in it |
| `axes.<item>.evidence` | verified items | a URL that shows the thing being claimed |
| `axes.<item>.note` | optional | printed under the value, or as the reason for not applicable |

## What the build side needs to send per project

1. The test command and the count it printed, plus a link to the run that shows it.
2. The staging URL and a health endpoint that returns 200 without signing in.
3. The video file (or its URL) and the case study page.
4. For each of the seven axes: a one-line claim and the URL that proves it.
5. Whether the staging build is safe to hand to a stranger: no real customer data, no
   shared credentials that lead anywhere else.

Nothing goes into `production.json` until all of that is in hand. If one axis is not done,
it stays `pending` and its badge stays off the page; the rest of the block still renders.

## Where the values come from

Each project's own in-app status page is the source: it carries all nine items with their evidence
links on one URL, and anything not done renders there as Pending with the reason. Read that page,
copy the value it states, and keep the link it gives as the evidence.

The verifier stays the gate. If the status page says Pending for an item, the portfolio block says
Pending for that item too, never a tick. When a project's status page reports a new run, refresh the
value and the run link together so the page never shows an older figure than the evidence behind it.

**Backup and restore.** A backup claim needs a run made after the drill's exit status was actually
honoured (a drill piped into tee used to print green even when it failed), and that run's output has
to show the tables and the row counts matching. A drill from an older run does not count, and neither
does a lane's word for it. Where the drill has not been re-run, the monitoring row says health and
logs only, and the note says why.

## Two rules for later entries

**Monitoring.** The monitoring badge may only claim a backup where a restore drill actually ran,
and its evidence is the run URL that shows the drill. Where no drill has run, the badge note says
health and logs only, never backup.

**Database axis.** He has ordered a real database and API on all 23 projects. Where a project's data
is still a JSON file served straight to the page, the database axis stays pending until the lane says
the data comes from the database. Do not mark it verified because a schema file exists.

## Banned wording

The same rules as the rest of the site: no AI tools mentioned, no practice/sample/training/
demo/synthetic wording in English or Arabic, the only site URL is
`https://moamen-altanahy.github.io/`, no fees, no ID, no face photo.
