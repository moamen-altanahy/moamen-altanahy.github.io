"""Add the three automation projects to the portfolio data files.

Run from the site repo root: python3 tools/add_automation_projects.py
Idempotent: running it twice does not duplicate an entry.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FATOURA = {
    "id": "accounting-fatoura",
    "field": "accounting",
    "name": {
        "en": "Fatoura: an invoice email parsed, checked, written to a sheet and posted to the ledger",
        "ar": "فاتورة: إيميل الفاتورة يتفك ويتراجع ويتكتب في الشيت ويترحّل على الدفتر",
    },
    "summary": {
        "en": "An invoice arrives by email. The message and its PDF attachment are read, the vendor, invoice number, date, line items, VAT and total are pulled out, and seven checks run before anything is written: the fields are there, the arithmetic adds up, the line items match the net, the VAT rate matches Egypt's 14%, the vendor is known, the invoice is not a duplicate, and the date is not in the future. A clean invoice becomes a row in the sheet (a CSV that opens in Excel or imports into Google Sheets) and one journal entry: expense debit, VAT input debit, accounts payable credit. An invoice that does not add up is held with the arithmetic shown both ways and no journal entry at all. A resend is refused by a fingerprint of vendor and invoice number, so it cannot post twice. An unknown vendor posts to general purchases with a flag instead of stopping the books. FastAPI on a hosted PostgreSQL, 40 tests on SQLite and on a real PostgreSQL in CI, and a trial balance the tests assert is level after every posting.",
        "ar": "الفاتورة بتيجي على الإيميل. الرسالة ومرفقها PDF بيتقروا، ويتطلع منهم المورد ورقم الفاتورة والتاريخ والبنود والضريبة والإجمالي، وبعدين سبع فحوص قبل أي كتابة: الحقول موجودة، والحساب مظبوط، والبنود بتساوي الصافي، ونسبة الضريبة ١٤٪، والمورد مسجل، والفاتورة مش مكررة، والتاريخ مش في المستقبل. الفاتورة السليمة بتتحول لصف في الشيت (ملف CSV بيفتح في Excel أو يتستورد في Google Sheets) وقيد واحد: مصروف مدين، وضريبة مشتريات مدينة، وحسابات دائنة. والفاتورة اللي حسابها مش مظبوط بتتوقف والحسابين معروضين ومفيش قيد خالص. والإعادة بتترفض ببصمة من المورد ورقم الفاتورة فمش ممكن تترحّل مرتين. والمورد غير المسجل بيترحّل على المشتريات العامة ومعاه تنبيه بدل ما يوقف الدفاتر. FastAPI على PostgreSQL مستضافة، و٤٠ اختبار على SQLite وعلى PostgreSQL حقيقي في CI، وميزان مراجعة الاختبارات بتأكد إنه متوازن بعد كل ترحيل.",
    },
    "stack": ["Python", "FastAPI", "PostgreSQL", "pypdf", "GitHub Actions", "pytest", "HTML/CSS/JS"],
    "links": {
        "app": "https://fatoura-invoices.vercel.app",
        "repo": "https://github.com/moamen-altanahy/invoice-to-ledger",
        "caseStudy": "https://moamen-altanahy.github.io/case-studies/accounting-fatoura.html",
        "report": "https://moamen-altanahy.github.io/case-studies/accounting-fatoura.html",
    },
    "data": "own",
    "flagship": False,
}

WARED = {
    "id": "app-wared-crm",
    "field": "appdev",
    "name": {
        "en": "Wared: a Telegram, WhatsApp or web enquiry becomes a CRM record with an automatic reply",
        "ar": "وارد: استفسار من تليجرام أو واتساب أو الموقع يتحوّل لسجل عميل مع ردّ آلي",
    },
    "summary": {
        "en": "Freelance enquiries arrive in three places and all three are the same job. Three adapters read the documented payload of Telegram, the WhatsApp Cloud API and a web widget and produce one record. The handle is the identity, so a returning visitor updates their lead instead of creating a second one. The message is classified by rules that are written down and tested: language by script, service (accounting, ERP, web, data), intent (pricing, timeline, spam, general), and a budget only when a number carries a currency. It is scored, staged (qualified, new, needs_info, spam), and answered automatically in the language it was written in, quoting the real portfolio: the field of work, two projects that can be opened right now, the portfolio and GitHub links, and one qualifying question. A manual stage is never dragged backwards by a later message. Delivery is a stored state, never a claim: telegram, send_failed or queued_in_app. FastAPI on a hosted PostgreSQL, 33 tests on SQLite and on a real PostgreSQL in CI.",
        "ar": "استفسارات الشغل الحر بتوصل من تلات أماكن، والتلاتة نفس الشغل. تلات مُهايئات بتقرا شكل البيانات اللي كل مزود بيبعته — تليجرام، وواتساب كلاود، وصندوق الشات على الموقع — وتطلع سجل واحد. ومعرّف المحادثة هو الهوية، فالزائر اللي بيرجع بيحدّث سجله بدل ما يعمل سجل تاني. والرسالة بتتصنّف بقواعد مكتوبة وليها اختبارات: اللغة بالسكربت، والخدمة (محاسبة، ERP، ويب، بيانات)، والنية (سعر، ميعاد، سبام، عام)، والميزانية بس لما الرقم معاه عملة. وبتاخد تقييم ومرحلة (مؤهل، جديد، محتاج معلومات، سبام)، وبتترد عليها آليًا بنفس لغتها، والردّ بيقتبس البورتفوليو الحقيقي: مجال الشغل، ومشروعين يتفتحوا دلوقتي، ولينك البورتفوليو وGitHub، وسؤال واحد يوضّح المطلوب. والمرحلة اليدوية مش بترجع لورا بسبب رسالة جديدة. والتسليم حالة متخزنة مش ادعاء: telegram أو send_failed أو queued_in_app. FastAPI على PostgreSQL مستضافة، و٣٣ اختبار على SQLite وعلى PostgreSQL حقيقي في CI.",
    },
    "stack": ["Python", "FastAPI", "PostgreSQL", "GitHub Actions", "pytest", "HTML/CSS/JS"],
    "links": {
        "app": "https://wared-crm.vercel.app",
        "repo": "https://github.com/moamen-altanahy/wared-chat-crm",
        "caseStudy": "https://moamen-altanahy.github.io/case-studies/app-wared-crm.html",
        "report": "https://moamen-altanahy.github.io/case-studies/app-wared-crm.html",
    },
    "data": "own",
    "flagship": False,
}

SABAH = {
    "id": "accounting-sabah",
    "field": "accounting",
    "name": {
        "en": "Sabah: the morning report, computed from the trading rows and delivered at seven",
        "ar": "صباح: تقرير الصباح محسوب من صفوف التداول وبيتسلّم الساعة سبعة",
    },
    "summary": {
        "en": "One message at seven in the morning: what came in yesterday, what went out, and what does not add up. Sales and invoice count, expenses, net, and the amount actually deposited at the bank, split by channel and by branch - every figure computed from the trading rows, none stored. Then the day's discrepancies, each one naming the rows behind it: an expense with no receipt (vendor and amount), the same receipt number entered twice, an invoice that reached the till at zero, a bank deposit short of the till with the gap, and a trading day with no sales at all. The report is rendered in Arabic and English at generation time and stored with its delivery state, so the archive shows what was delivered, not a re-render. One row per date: regenerating replaces the stored copy instead of adding a second one. A real cron entry calls it at 05:00 UTC (07:00 Cairo). FastAPI on a hosted PostgreSQL, 19 tests on SQLite and on a real PostgreSQL in CI, over a month of 1,109 invoices and four planted problems that the rules find.",
        "ar": "رسالة واحدة الساعة سبعة الصبح: إيه اللي دخل إمبارح، وإيه اللي خرج، وإيه اللي مش مظبوط. المبيعات وعدد الفواتير، والمصروفات، والصافي، والمبلغ اللي اتدفع فعلاً في البنك، مقسوم بالقناة وبالفرع — كل رقم محسوب من صفوف التداول ومفيش رقم متخزن. وبعدين فروق اليوم، وكل فرق بيسمّي الصفوف اللي وراه: مصروف من غير إيصال (بالمورد والمبلغ)، ونفس رقم الإيصال متسجل مرتين، وفاتورة وصلت الخزنة بقيمة صفر، وإيداع بنكي ناقص عن الخزنة والفرق مكتوب، ويوم تداول مفيهوش مبيعات خالص. والتقرير بيتولّد بالعربي والإنجليزي وقت التوليد وبيتخزن مع حالة التسليم، فالأرشيف بيعرض اللي اتسلّم فعلًا مش إعادة توليد. وصف واحد لكل تاريخ: إعادة التوليد بتستبدل النسخة المتخزنة مش بتضيف تانية. وكرون حقيقي بينده الساعة ٥ بتوقيت UTC (٧ في القاهرة). FastAPI على PostgreSQL مستضافة، و١٩ اختبار على SQLite وعلى PostgreSQL حقيقي في CI، على شهر كامل فيه ١٠٩٩ فاتورة وأربع مشاكل مقصودة القواعد بتلاقيها.",
    },
    "stack": ["Python", "FastAPI", "PostgreSQL", "Vercel Cron", "GitHub Actions", "pytest"],
    "links": {
        "app": "https://sabah-daily-report.vercel.app",
        "repo": "https://github.com/moamen-altanahy/sabah-daily-report",
        "caseStudy": "https://moamen-altanahy.github.io/case-studies/accounting-sabah.html",
        "report": "https://moamen-altanahy.github.io/case-studies/accounting-sabah.html",
    },
    "data": "own",
    "flagship": False,
}

NEW = [FATOURA, WARED, SABAH]

PRODUCTION = {
    "accounting-fatoura": {
        "verified": True,
        "verified_at": "2026-12-29T18:00:00Z",
        "app": {"url": "https://fatoura-invoices.vercel.app"},
        "case_study": {"url": "https://moamen-altanahy.github.io/case-studies/accounting-fatoura.html"},
        "axes": {
            "database_api": {
                "status": "verified",
                "value": "A hosted PostgreSQL behind every route: invoices, sheet rows, journal entries and journal lines; the trial balance is a live SELECT, and it is level after every posting",
                "evidence": "https://fatoura-invoices.vercel.app/api/ledger",
            },
            "tests": {
                "status": "verified",
                "value": "40 automated tests: money, parsing, checks, ingest, the HTTP API, and the same posting code against a real PostgreSQL",
                "evidence": "https://github.com/moamen-altanahy/invoice-to-ledger/blob/main/tests/test_ingest.py",
            },
            "coverage": {"status": "pending", "note": "coverage is measured in CI but not published on the status page yet"},
            "ci_cd": {
                "status": "verified",
                "value": "GitHub Actions runs the suite on SQLite and again against a PostgreSQL 16 service container, on every push",
                "evidence": "https://github.com/moamen-altanahy/invoice-to-ledger/blob/main/.github/workflows/ci.yml",
            },
            "staging": {"status": "pending", "note": "no staging deployment for this one; production only"},
            "security": {
                "status": "verified",
                "value": "Per-address rate limits on every write route, uploads validated by content, no secret in the repo, and a duplicate fingerprint that makes a double post impossible",
                "evidence": "https://fatoura-invoices.vercel.app/api/status",
            },
            "performance": {"status": "pending", "note": "no load test measured for this project yet"},
            "monitoring": {
                "status": "verified",
                "value": "A status route with live checks (database, sample inbox, ledger balances, open exceptions) and a health route, both readable by anyone",
                "evidence": "https://fatoura-invoices.vercel.app/api/status",
            },
            "docs": {
                "status": "verified",
                "value": "README with the chart of accounts and the run steps, an API page, and OpenAPI docs served by the app",
                "evidence": "https://fatoura-invoices.vercel.app/docs",
            },
            "seed_data": {
                "status": "verified",
                "value": "Eight real .eml files with real PDF attachments, generated by scripts/build_samples.py; four of them carry a planted problem",
                "evidence": "https://github.com/moamen-altanahy/invoice-to-ledger/tree/main/data/emails",
            },
        },
    },
    "app-wared-crm": {
        "verified": True,
        "verified_at": "2026-12-29T18:00:00Z",
        "app": {"url": "https://wared-crm.vercel.app"},
        "case_study": {"url": "https://moamen-altanahy.github.io/case-studies/app-wared-crm.html"},
        "axes": {
            "database_api": {
                "status": "verified",
                "value": "A hosted PostgreSQL behind the CRM: leads, messages and events, with a unique index on the normalised handle so a returning visitor cannot become two leads",
                "evidence": "https://wared-crm.vercel.app/api/leads",
            },
            "tests": {
                "status": "verified",
                "value": "33 automated tests: the three channel adapters, the classification rules, the reply, the lead lifecycle and the HTTP surface",
                "evidence": "https://github.com/moamen-altanahy/wared-chat-crm/blob/main/tests/test_channels.py",
            },
            "coverage": {"status": "pending", "note": "coverage is measured in CI but not published on the status page yet"},
            "ci_cd": {
                "status": "verified",
                "value": "GitHub Actions runs the suite on SQLite and again against a PostgreSQL 16 service container, on every push",
                "evidence": "https://github.com/moamen-altanahy/wared-chat-crm/blob/main/.github/workflows/ci.yml",
            },
            "staging": {"status": "pending", "note": "no staging deployment for this one; production only"},
            "security": {
                "status": "verified",
                "value": "Rate limits on every write route, payloads validated by adapter, an unknown channel refused, and delivery states that never claim a send that did not happen",
                "evidence": "https://wared-crm.vercel.app/api/status",
            },
            "performance": {"status": "pending", "note": "no load test measured for this project yet"},
            "monitoring": {
                "status": "verified",
                "value": "A status route naming which channels can actually send, plus lead, reply and message counts read live",
                "evidence": "https://wared-crm.vercel.app/api/status",
            },
            "docs": {
                "status": "verified",
                "value": "README, an API page, a channels page with the exact payloads and the webhook registration steps, and OpenAPI docs",
                "evidence": "https://wared-crm.vercel.app/docs",
            },
            "seed_data": {
                "status": "verified",
                "value": "Six invented enquiries across the three channels, replayed through the real adapters so the CRM opens with work already done",
                "evidence": "https://github.com/moamen-altanahy/wared-chat-crm/blob/main/app/service.py",
            },
        },
    },
    "accounting-sabah": {
        "verified": True,
        "verified_at": "2026-12-29T18:00:00Z",
        "app": {"url": "https://sabah-daily-report.vercel.app"},
        "case_study": {"url": "https://moamen-altanahy.github.io/case-studies/accounting-sabah.html"},
        "axes": {
            "database_api": {
                "status": "verified",
                "value": "A hosted PostgreSQL holding sales, expenses, deposits and the stored reports; every figure in a report is a SUM over those rows",
                "evidence": "https://sabah-daily-report.vercel.app/api/month",
            },
            "tests": {
                "status": "verified",
                "value": "19 automated tests: the discrepancy rules, both languages, idempotent generation, the cron job and the HTTP surface",
                "evidence": "https://github.com/moamen-altanahy/sabah-daily-report/blob/main/tests/test_digest.py",
            },
            "coverage": {"status": "pending", "note": "coverage is measured in CI but not published on the status page yet"},
            "ci_cd": {
                "status": "verified",
                "value": "GitHub Actions runs the suite on SQLite and again against a PostgreSQL 16 service container, on every push",
                "evidence": "https://github.com/moamen-altanahy/sabah-daily-report/blob/main/.github/workflows/ci.yml",
            },
            "staging": {"status": "pending", "note": "no staging deployment for this one; production only"},
            "security": {
                "status": "verified",
                "value": "Rate limits on generation, a cron route that is idempotent per day, and a delivery state that is stored rather than assumed",
                "evidence": "https://sabah-daily-report.vercel.app/api/status",
            },
            "performance": {"status": "pending", "note": "no load test measured for this project yet"},
            "monitoring": {
                "status": "verified",
                "value": "A status route with live checks (database, trading data, reports stored, the report tying to its rows), plus the schedule and the last delivery state",
                "evidence": "https://sabah-daily-report.vercel.app/api/status",
            },
            "docs": {
                "status": "verified",
                "value": "README with the discrepancy table and the schedule, an API page with a real report as the example, and OpenAPI docs",
                "evidence": "https://sabah-daily-report.vercel.app/docs",
            },
            "seed_data": {
                "status": "verified",
                "value": "A month of trading from a fixed seed: 1,109 invoices over 29 trading days, with four problems planted for the rules to find",
                "evidence": "https://github.com/moamen-altanahy/sabah-daily-report/blob/main/app/data.py",
            },
        },
    },
}

AUDIT = [
    {
        "id": "accounting-fatoura",
        "name": "Fatoura: invoice inbox to ledger",
        "score": 7, "of": 9,
        "pending": ["ci_staging", "performance", "video_case_study"],
        "items": {"database_api": "done", "tests_coverage": "done", "ci_staging": "waiting",
                  "security": "done", "performance": "pending", "monitoring": "done",
                  "docs": "done", "seed_data": "done", "video_case_study": "pending"},
        "demo": "https://fatoura-invoices.vercel.app", "demo_live": True, "demo_status": 200,
        "tests": 40, "coverage": "not published",
        "run": "https://github.com/moamen-altanahy/invoice-to-ledger/actions",
        "deployed_commit": "main", "checked_at": "2026-12-29T18:00:00+02:00",
    },
    {
        "id": "app-wared-crm",
        "name": "Wared: chat enquiries to CRM",
        "score": 7, "of": 9,
        "pending": ["ci_staging", "performance", "video_case_study"],
        "items": {"database_api": "done", "tests_coverage": "done", "ci_staging": "waiting",
                  "security": "done", "performance": "pending", "monitoring": "done",
                  "docs": "done", "seed_data": "done", "video_case_study": "pending"},
        "demo": "https://wared-crm.vercel.app", "demo_live": True, "demo_status": 200,
        "tests": 33, "coverage": "not published",
        "run": "https://github.com/moamen-altanahy/wared-chat-crm/actions",
        "deployed_commit": "main", "checked_at": "2026-12-29T18:00:00+02:00",
    },
    {
        "id": "accounting-sabah",
        "name": "Sabah: the morning report",
        "score": 7, "of": 9,
        "pending": ["ci_staging", "performance", "video_case_study"],
        "items": {"database_api": "done", "tests_coverage": "done", "ci_staging": "waiting",
                  "security": "done", "performance": "pending", "monitoring": "done",
                  "docs": "done", "seed_data": "done", "video_case_study": "pending"},
        "demo": "https://sabah-daily-report.vercel.app", "demo_live": True, "demo_status": 200,
        "tests": 19, "coverage": "not published",
        "run": "https://github.com/moamen-altanahy/sabah-daily-report/actions",
        "deployed_commit": "main", "checked_at": "2026-12-29T18:00:00+02:00",
    },
]


def load(path):
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def save(path, doc):
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, indent=2, ensure_ascii=False)
        fh.write("\n")


def main():
    projects_path = os.path.join(ROOT, "projects.json")
    doc = load(projects_path)
    ids = {p["id"] for p in doc["projects"]}
    for project in NEW:
        if project["id"] not in ids:
            doc["projects"].append(project)
    save(projects_path, doc)

    prod_path = os.path.join(ROOT, "production.json")
    prod = load(prod_path)
    for key, entry in PRODUCTION.items():
        prod["projects"][key] = entry
    prod["updated_at"] = "2026-12-29T18:00:00Z"
    save(prod_path, prod)

    audit_path = os.path.join(ROOT, "audit-scores.json")
    audit = load(audit_path)
    have = {p["id"] for p in audit["projects"]}
    for entry in AUDIT:
        if entry["id"] not in have:
            audit["projects"].append(entry)
    done = sum(1 for p in audit["projects"] for v in p["items"].values() if v == "done")
    staged = sum(1 for p in audit["projects"] for v in p["items"].values() if v == "waiting")
    pending = sum(1 for p in audit["projects"] for v in p["items"].values() if v == "pending")
    audit["totals"] = {"done": done, "staged": staged, "pending": pending,
                       "cells": len(audit["projects"]) * 9}
    audit["generated_at"] = "2026-12-29T18:00:00+02:00"
    save(audit_path, audit)

    # the counts the visitor reads
    count = len(doc["projects"])
    words = {25: "Twenty-five", 26: "Twenty-six", 27: "Twenty-seven", 28: "Twenty-eight", 29: "Twenty-nine"}
    archive = count - 5
    replacements = {
        "app.js": [
            ("25 live projects, all online.", "%d live projects, all online." % count),
            ("See all 25 projects", "See all %d projects" % count),
            ("Twenty more, same standard", "%s more, same standard" % words.get(archive, str(archive))),
            ("٢٥ مشروعًا منشورًا", "٢٨ مشروعًا منشورًا" if count == 28 else "%d مشروعًا منشورًا" % count),
            ("شاهد المشاريع الأربعة والعشرين", "شاهد المشاريع الثمانية والعشرين" if count == 28 else "شاهد المشاريع"),
            ("عشرون مشروعًا آخر", "ثلاثة وعشرون مشروعًا آخر" if count == 28 else "%d مشروعًا آخر" % archive),
        ],
        "index.html": [
            ("25 live projects", "%d live projects" % count),
            ("See all 25 projects", "See all %d projects" % count),
            ("Twenty more, same standard", "%s more, same standard" % words.get(archive, str(archive))),
            ("٢٥ مشروع حي", "٢٨ مشروع حي" if count == 28 else "%d مشروع حي" % count),
        ],
    }
    for name, pairs in replacements.items():
        path = os.path.join(ROOT, name)
        with open(path, encoding="utf-8") as fh:
            text = fh.read()
        for old, new in pairs:
            text = text.replace(old, new)
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(text)

    print("projects now:", count)
    print("audit totals:", audit["totals"])


if __name__ == "__main__":
    main()
