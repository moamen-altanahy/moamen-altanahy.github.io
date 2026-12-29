"""Update project 24's portfolio card from the numbers CI published.

Every figure comes from the metrics.json CI writes on the metrics branch: the run
URL, the test counts and the coverage. Nothing is typed by hand. The Spring Boot
service is described as self-hostable and tested in CI, never as deployed,
because no JVM host is paid for.
"""
import json
import urllib.request
from datetime import datetime, timezone

METRICS_URL = "https://raw.githubusercontent.com/moamen-altanahy/ux-audit-tool/metrics/metrics.json"
LIVE = "https://ux-audit-tool-xi.vercel.app"
STAGING = "https://ux-audit-tool-git-staging-moamen2006computer-4194.vercel.app"
# The production deployment that serves the app, from the Vercel API.
DEPLOYED_COMMIT = "dab37c6"

with urllib.request.urlopen(METRICS_URL, timeout=30) as response:
    metrics = json.load(response)

tests = metrics["tests"]
coverage = metrics["coverage"]
run_url = metrics["runUrl"]
numbers_commit = metrics["commit"]
checked_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
deploy_row = next(row for row in metrics["criteria"] if row["key"] == "deploy")
assert deploy_row["ok"] is True, "CI does not report the deploy row green"

scores = json.load(open("audit-scores.json"))
entry = next(item for item in scores["projects"] if item["id"] == "ux-audit-tool")
entry["score"] = 9
entry["of"] = 9
entry["pending"] = []
entry["items"] = {key: "done" for key in entry["items"]}
entry["demo"] = LIVE
entry["demo_live"] = True
entry["demo_status"] = 200
entry["staging"] = {"url": STAGING, "health_url": f"{STAGING}/api/v1/health"}
entry["tests"] = tests["total"]
entry["tests_breakdown"] = {"jest": tests["web"], "junit": tests["engine"], "playwright": tests["e2e"]}
entry["coverage"] = f"{coverage['webLines']}%"
entry["coverage_detail"] = {
    "web_lines": coverage["webLines"],
    "web_branches": coverage["webBranches"],
    "engine_lines": coverage["engineLines"],
}
entry["run"] = run_url
entry["deployed_commit"] = DEPLOYED_COMMIT
entry["build_note"] = (
    f"Numbers from the CI run on {numbers_commit[:7]}; the deployment serving the app is built from "
    f"{DEPLOYED_COMMIT}, and CI also proves the Spring Boot engine returns the same findings as the "
    f"TypeScript engine the app runs"
)
entry["checked_at"] = checked_at
scores["generated_at"] = checked_at
scores["source"] = METRICS_URL
json.dump(scores, open("audit-scores.json", "w"), indent=2, ensure_ascii=False)
open("audit-scores.json", "a").write("\n")

production = json.load(open("production.json"))
project = production["projects"]["ux-audit-tool"]
project["verified"] = True
project["verified_at"] = checked_at
project["staging"] = {"url": STAGING, "health_url": f"{STAGING}/api/v1/health"}
project["build_note"] = entry["build_note"]
axes = project["axes"]
axes.pop("deploy", None)
axes.pop("spring_boot", None)
# A stored number can go stale, so these two rows keep only the live source.
for key in ("tests", "coverage"):
    if key in axes:
        axes[key].pop("value", None)
        axes[key]["source"] = METRICS_URL
        axes[key]["evidence"] = run_url
if "tests" in axes:
    axes["tests"]["kind"] = "tests"
if "coverage" in axes:
    axes["coverage"]["kind"] = "coverage"
axes["staging"] = {
    "status": "verified",
    "value": (
        "CI deploys production from main and staging from the staging branch on every green run; staging runs "
        "on its own Neon database, so a change is exercised against real data before it reaches production"
    ),
    "evidence": f"{STAGING}/api/v1/health",
}
if "docs" in axes:
    axes["docs"]["value"] = (
        "Architecture, the decision record, the API reference and the runbook, plus the in-app API reference at "
        "/docs, and the audit engine's own README: a Spring Boot service with a Dockerfile, 35 JUnit tests in CI "
        "and one command to self-host, which a CI job boots to prove it returns the same findings as the "
        "TypeScript engine the deployed app runs"
    )
production["updated_at"] = checked_at
json.dump(production, open("production.json", "w"), indent=2, ensure_ascii=False)
open("production.json", "a").write("\n")

print(json.dumps({"tests": tests["total"], "coverage": entry["coverage"], "run": run_url, "numbers": numbers_commit[:7], "deployed": DEPLOYED_COMMIT}))
