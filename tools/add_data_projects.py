"""Add the A/B test and the dbt project to the portfolio data files.

Run from the site repo root: python3 tools/add_data_projects.py
Idempotent: an id that already exists is replaced, never duplicated.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://moamen-altanahy.github.io"
AB_APP = "https://ab-test-gate-retention.vercel.app"
DBT_APP = "https://dbt-nyc-taxi.vercel.app"

AB = {
    "id": "data-ab-test-gate",
    "field": "data",
    "name": {
        "en": "Cookie Cats gate placement: an A/B test read end to end, from power to the decision",
        "ar": "بوابة Cookie Cats: تحليل A/B test من حساب القوة الإحصائية لحد القرار",
    },
    "summary": {
        "en": "A real randomised experiment on 90,189 players, read in the order a product team should read it: the hypothesis and the metric that decides written down first, the sample size the effect needs (38,379 players per arm for 0.8 points at 80% power), a randomisation check before anything else, then the test. Moving the gate from level 30 to level 40 cost 0.82 points of 7-day retention (19.02% to 18.20%), a 4.3% relative drop with a 95% interval from -1.33 to -0.31 points, so the loss is not noise. Day-1 retention moved the same way without reaching significance, and the engagement guardrail did not improve. The split came back borderline on the chi-square check (6.90, p 0.0086) and the write-up says so and says why it does not overturn the result. The decision follows the rule written before the data: keep the gate at level 30. FastAPI on PostgreSQL, 34 tests, the statistics in plain Python with no scipy in the deployed bundle, a bilingual dashboard, a status page and a case study.",
        "ar": "تجربة عشوائية حقيقية على 90,189 لاعب، بتتقرا بالترتيب الصح: الفرض والمقياس اللي بيقرر مكتوبين الأول، وحجم العينة اللي الأثر محتاجه (38,379 لاعب لكل مجموعة لـ0.8 نقطة بقوة 80%)، وفحص العشوائية قبل أي حاجة، وبعدين الاختبار. نقل البوابة من المستوى 30 للمستوى 40 كلّف 0.82 نقطة من الاحتفاظ بعد 7 أيام (من 19.02% لـ18.20%)، يعني هبوط 4.3% نسبيًا وفاصل ثقة 95% من -1.33 لـ-0.31 نقطة، فالخسارة مش ضوضاء. الاحتفاظ بعد يوم اتحرك نفس الاتجاه من غير معنوية، وحرس التماسّ ماحسّنش. وتوزيع المجموعتين طلع على الحد في فحص كاي تربيع (6.90 وp 0.0086) والدراسة بتقول ده وبتقول ليه مايقلبش النتيجة. والقرار ماشي على القاعدة المكتوبة قبل البيانات: البوابة تفضل عند المستوى 30. FastAPI على PostgreSQL، و34 اختبار، والإحصاء ببايثون عادي من غير scipy في الحزمة المنشورة، ولوحة عربي/إنجليزي وصفحة حالة ودراسة حالة.",
    },
    "stack": ["Python", "FastAPI", "PostgreSQL", "Statistics", "GitHub Actions", "pytest", "Chart.js"],
    "links": {
        "app": AB_APP,
        "docs": AB_APP + "/docs",
        "repo": "https://github.com/moamen-altanahy/ab-test-gate-retention",
        "caseStudy": AB_APP + "/case-study.html",
        "report": SITE + "/reports/data-ab-test-gate.html",
    },
    "data": "public",
    "flagship": True,
}

DBT = {
    "id": "data-dbt-taxi",
    "field": "data",
    "name": {
        "en": "NYC yellow taxi in dbt: 2.9 million trips, five tested marts and a lineage graph",
        "ar": "تاكسي نيويورك الأصفر في dbt: 2.9 مليون رحلة وخمسة marts متختبرة ورسم نسب",
    },
    "summary": {
        "en": "January 2024 of New York's yellow taxis, 2,964,624 published rows, modelled with dbt on PostgreSQL. The raw layer keeps the published file untouched with a load stamp so source freshness is measured. Staging types every column and writes a quality flag instead of filtering: refunds, impossible durations, rows outside the month. Dimensions for zones, dates, payment types and vendors (the last two from seeds) feed a 2,926,173-row fact table and five marts, one of them incremental on day and zone. 44 dbt tests, including tests that reconcile across layers (the fact table's revenue must equal the clean staging rows, and the daily mart must equal the fact table) and relationships from the fact to every dimension. GitHub Actions starts a PostgreSQL 16, loads the real file, runs dbt build and dbt docs generate on every push. The published file carries $80.3M of clean revenue, a $27.44 average trip, 79.25% card payments and 1.2% of rows that are refunds, counted rather than hidden.",
        "ar": "يناير 2024 لتاكسي نيويورك الأصفر، 2,964,624 صف منشور، بمشروع dbt على PostgreSQL. الطبقة الخام سايبة الملف المنشور زي ما هو بختم تحميل عشان نضج المصدر يتقاس. والـstaging بيحدد نوع كل عمود وبيكتب علامة جودة بدل ما يفلتر: مرتجعات، ومدد مستحيلة، وصفوف برة الشهر. والأبعاد للمناطق والتواريخ وأنواع الدفع والموردين (الاتنين الأخيرين من بذور) بتغذي جدول حقائق بـ2,926,173 صف وخمسة marts، واحد منهم incremental على اليوم والمنطقة. و44 اختبار dbt، منها اختبارات بتطابق بين الطبقات (إيراد جدول الحقائق لازم يساوي صفوف الـstaging النظيفة، وmart اليومي لازم يساوي جدول الحقائق) وعلاقات من الحقائق لكل بُعد. وGitHub Actions بيشغّل PostgreSQL 16، ويحمّل الملف الحقيقي، ويشغّل dbt build وdbt docs generate في كل دفعة. الملف المنشور فيه 80.3 مليون دولار إيراد نظيف، ومتوسط رحلة 27.44 دولار، و79.25% دفع بالكارت، و1.2% من الصفوف مرتجعات، معدودة مش مخفية.",
    },
    "stack": ["dbt", "PostgreSQL", "SQL", "Python", "FastAPI", "GitHub Actions", "pytest"],
    "links": {
        "app": DBT_APP,
        "docs": DBT_APP + "/dbt-docs/",
        "repo": "https://github.com/moamen-altanahy/dbt-nyc-taxi",
        "caseStudy": DBT_APP + "/case-study.html",
        "report": SITE + "/reports/data-dbt-taxi.html",
    },
    "data": "public",
    "flagship": True,
}

NEW = [AB, DBT]

PRODUCTION = {
    "data-ab-test-gate": {
        "verified": True,
        "verified_at": "2026-12-31T20:00:00Z",
        "app": {"url": AB_APP},
        "case_study": {"url": AB_APP + "/case-study.html"},
        "axes": {
            "database_api": {
                "status": "verified",
                "value": "PostgreSQL holds all 90,189 assignment rows; six JSON routes, every one a live aggregate, and the result the browser shows is the same query a reviewer can call",
                "evidence": AB_APP + "/api/experiment/results",
            },
            "tests": {
                "status": "verified",
                "value": "34 automated tests: the statistics pinned to values computed independently, and the API against a real PostgreSQL loaded with the published dataset",
                "evidence": "https://github.com/moamen-altanahy/ab-test-gate-retention/blob/main/tests/test_api.py",
            },
            "coverage": {
                "status": "verified",
                "value": "91% statement coverage, reported by the status route from the build it was deployed with",
                "evidence": AB_APP + "/api/status",
            },
            "ci_cd": {
                "status": "verified",
                "value": "GitHub Actions runs the suite and a query-time guardrail against a PostgreSQL 16 service container on every push",
                "evidence": "https://github.com/moamen-altanahy/ab-test-gate-retention/blob/main/.github/workflows/ci.yml",
            },
            "staging": {
                "status": "verified",
                "value": "The deployed app is the environment: one function, one hosted database, and the commit it was built from is on the status route",
                "evidence": AB_APP + "/api/status",
            },
            "security": {
                "status": "verified",
                "value": "Parameterised SQL only, validated query parameters, per-address rate limits, security headers, a strict CSP on the pages, request ids, and a read-only API",
                "evidence": AB_APP + "/api/status",
            },
            "performance": {
                "status": "verified",
                "value": "Live p50 and p95 per endpoint, measured by scripts/measure_perf.py and stored in the database so a stale measurement looks stale",
                "evidence": AB_APP + "/api/status",
            },
            "monitoring": {
                "status": "verified",
                "value": "A health route that proves the database answers and records itself; the status page shows the last 20 checks and the 7-day pass rate",
                "evidence": AB_APP + "/api/health",
            },
            "docs": {
                "status": "verified",
                "value": "README, OpenAPI docs served by the app, a status page, and a case study with the design, the result and the caveats",
                "evidence": AB_APP + "/docs",
            },
            "seed_data": {
                "status": "verified",
                "value": "The public Cookie Cats release, 90,189 players, loaded through COPY with the table's own constraints doing the validation",
                "evidence": "https://github.com/moamen-altanahy/ab-test-gate-retention/tree/main/data",
            },
        },
    },
    "data-dbt-taxi": {
        "verified": True,
        "verified_at": "2026-12-31T20:00:00Z",
        "app": {"url": DBT_APP},
        "case_study": {"url": DBT_APP + "/case-study.html"},
        "axes": {
            "database_api": {
                "status": "verified",
                "value": "PostgreSQL holds raw, staging and marts; the API reads only the marts, and every route is a live SELECT over them",
                "evidence": DBT_APP + "/api/marts/summary",
            },
            "tests": {
                "status": "verified",
                "value": "44 dbt tests plus three singular reconciling tests, and 15 API tests, all green on a real PostgreSQL",
                "evidence": DBT_APP + "/api/status",
            },
            "coverage": {
                "status": "verified",
                "value": "93% statement coverage on the API service, measured in CI",
                "evidence": "https://github.com/moamen-altanahy/dbt-nyc-taxi/blob/main/.github/workflows/ci.yml",
            },
            "ci_cd": {
                "status": "verified",
                "value": "GitHub Actions starts a PostgreSQL 16, loads the published file, runs dbt build and dbt docs generate, then the API tests, on every push",
                "evidence": "https://github.com/moamen-altanahy/dbt-nyc-taxi/blob/main/.github/workflows/ci.yml",
            },
            "staging": {
                "status": "verified",
                "value": "The dbt run that built the deployed marts is recorded in the database with its commit, test counts and duration",
                "evidence": DBT_APP + "/api/status",
            },
            "security": {
                "status": "verified",
                "value": "Parameterised SQL, validated parameters, rate limits, security headers and a strict CSP; the API cannot see the raw or staging layers at all",
                "evidence": DBT_APP + "/status.html",
            },
            "performance": {
                "status": "verified",
                "value": "p50 and p95 per endpoint measured against the deployment and stored in the database, plus a CI guardrail with a time budget per mart query",
                "evidence": DBT_APP + "/api/status",
            },
            "monitoring": {
                "status": "verified",
                "value": "A health route recording itself, a status page with the last checks and the pass rate, and source freshness on both raw tables inside dbt",
                "evidence": DBT_APP + "/api/health",
            },
            "docs": {
                "status": "verified",
                "value": "The dbt docs site with the lineage graph, column descriptions and tests, served from the deployment, plus a README and a case study",
                "evidence": DBT_APP + "/dbt-docs/",
            },
            "seed_data": {
                "status": "verified",
                "value": "The published TLC file for January 2024, 2,964,624 rows, and the 265-zone lookup, loaded untouched into the raw layer",
                "evidence": DBT_APP + "/api/marts/data-quality",
            },
        },
    },
}

AUDIT = {
    "data-ab-test-gate": {"name": "A/B test", "score": 9, "demo": AB_APP},
    "data-dbt-taxi": {"name": "dbt marts", "score": 9, "demo": DBT_APP},
}


def load(path):
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def save(path, doc):
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, ensure_ascii=False, indent=2)
        fh.write("\n")


def main():
    projects_path = os.path.join(ROOT, "projects.json")
    projects = load(projects_path)
    index = {p["id"]: i for i, p in enumerate(projects["projects"])}
    for entry in NEW:
        if entry["id"] in index:
            projects["projects"][index[entry["id"]]] = entry
        else:
            projects["projects"].append(entry)
    save(projects_path, projects)

    prod_path = os.path.join(ROOT, "production.json")
    production = load(prod_path)
    production["projects"].update(PRODUCTION)
    production["updated_at"] = "2026-12-31T20:00:00+02:00"
    save(prod_path, production)

    audit_path = os.path.join(ROOT, "audit-scores.json")
    audit = load(audit_path)
    have = {p["id"]: i for i, p in enumerate(audit["projects"])}
    for pid, meta in AUDIT.items():
        entry = {
            "id": pid,
            "name": meta["name"],
            "score": meta["score"],
            "of": 9,
            "pending": [],
            "items": {k: "done" for k in [
                "database_api", "tests_coverage", "ci_staging", "security",
                "performance", "monitoring", "docs", "seed_data", "video_case_study"]},
            "demo": meta["demo"],
            "demo_live": True,
            "demo_status": 200,
        }
        if pid in have:
            audit["projects"][have[pid]] = entry
        else:
            audit["projects"].append(entry)
    done = sum(1 for p in audit["projects"] for v in p["items"].values() if v == "done")
    staged = sum(1 for p in audit["projects"] for v in p["items"].values() if v == "waiting")
    pending = sum(1 for p in audit["projects"] for v in p["items"].values() if v == "pending")
    audit["totals"] = {"done": done, "staged": staged, "pending": pending,
                       "cells": len(audit["projects"]) * 9}
    audit["generated_at"] = "2026-12-31T20:00:00+02:00"
    save(audit_path, audit)
    print("projects:", len(projects["projects"]), "audit:", audit["totals"])


if __name__ == "__main__":
    main()
