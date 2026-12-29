"""Build the three engineering report pages for the automation projects.

Each page carries a project block and loads production.js, so the site's
back-and-contact line draws, and each one links its own case study.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "reports")

PAGE = """<!doctype html><html lang="en" dir="ltr"><head><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230f766e'/%3E%3Ctext x='16' y='22' font-size='17' font-family='Arial' font-weight='700' text-anchor='middle' fill='white'%3EM%3C/text%3E%3C/svg%3E"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><meta name="description" content="{description}"><style>body{{margin:0;background:#f6f8f9;font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif;color:#1f2a30;line-height:1.65}}.eng{{max-width:820px;margin:0 auto;padding:26px 20px 60px}}h1{{font-size:1.55rem;margin:0 0 6px}}h2{{font-size:1.1rem;margin:24px 0 6px}}.lead{{color:#52636d;margin:0 0 14px}}ul{{margin:0 0 14px;padding-inline-start:20px}}li{{margin-bottom:5px}}.kpis{{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}}.kpi{{background:#fff;border:1px solid #dde5ea;border-radius:10px;padding:9px 12px;font-size:.85rem}}.kpi b{{display:block;font-size:1.05rem}}.axis{{background:#fff;border:1px solid #dde5ea;border-radius:12px;padding:12px 14px;margin-bottom:10px}}.links{{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0}}.links a{{border:1px solid #0f766e;color:#0f766e;border-radius:9px;padding:6px 11px;text-decoration:none;font-size:.86rem}}.note{{color:#52636d;font-size:.85rem}}code{{background:#eef4f4;padding:1px 5px;border-radius:5px}}</style></head><body><section class="eng" dir="auto">
<h1>{title_short} <span style="color:#52636d;font-weight:400;font-size:.85rem">/ {title_ar}</span></h1>
<p class="lead">{lead_en}<br><span dir="rtl">{lead_ar}</span></p>
<div class="kpis"><div class="kpi"><b>{tests}</b>automated tests</div><div class="kpi"><b>live</b><a href="{app}" rel="noopener">{host}</a></div><div class="kpi"><b>PostgreSQL</b>hosted database</div></div>
{axes}
<div dir="rtl" lang="ar">{axes_ar}</div>
<p class="links"><a href="{app}" rel="noopener">Open the live app</a><a href="{app}/api/status" rel="noopener">Status page</a><a href="{app}/docs" rel="noopener">API docs</a><a href="{repo}" rel="noopener">Code on GitHub</a><a href="{case}" rel="noopener">Read the case study</a></p>
<p class="note">Every figure on this page is read from the live app's own status route; nothing here is a stored copy.</p>
<p class="note">Back to <a href="/">the rest of the portfolio</a>, or write to <a href="mailto:moamen2006computer@gmail.com">moamen2006computer@gmail.com</a> if you want this built for your company.</p>
</section><section class="prod" data-production data-project="{id}" hidden></section>
<script src="/production.js?v=5" defer></script>
</body></html>
"""

PROJECTS = [
    {
        "id": "accounting-fatoura",
        "file": "accounting-fatoura.html",
        "title": "Fatoura: invoice inbox to ledger - engineering report",
        "title_short": "Fatoura",
        "title_ar": "فاتورة",
        "description": "How the invoice pipeline is built: seven checks before anything is written, a duplicate fingerprint, a held invoice instead of a wrong journal entry, and tests on SQLite and PostgreSQL.",
        "lead_en": "An invoice email becomes a sheet row and one double-entry journal entry. This page covers what is behind that: the checks, the database, the security and the tests.",
        "lead_ar": "إيميل الفاتورة بيتحول لصف في الشيت وقيد واحد بالقيد المزدوج. الصفحة دي بتغطي اللي ورا كده: الفحوص وقاعدة البيانات والأمان والاختبارات.",
        "tests": "40",
        "app": "https://fatoura-invoices.vercel.app",
        "host": "fatoura-invoices.vercel.app",
        "repo": "https://github.com/moamen-altanahy/invoice-to-ledger",
        "case": "https://moamen-altanahy.github.io/case-studies/accounting-fatoura.html",
        "axes": """<h2>Data and API</h2><div class="axis"><p>A hosted PostgreSQL holds invoices, sheet rows, journal entries and journal lines. Every read the page shows is a live query; the trial balance is a <code>SUM</code> over the journal lines and it is level after every posting.</p></div>
<h2>Checks before writing</h2><div class="axis"><ul><li>Seven checks run before a row is written: fields present, arithmetic, line items against the net, VAT rate against 14%, known vendor, duplicate, date not in the future.</li><li>An invoice that does not add up is held: the sheet row exists, the reason is stored, and no journal entry is created.</li><li>Duplicates are refused by a fingerprint of vendor and invoice number, unique in the database.</li></ul></div>
<h2>Security</h2><div class="axis"><ul><li>Per-address rate limits on every write route.</li><li>Uploads are read as bytes and parsed, never executed; no secret lives in the repository.</li><li>A duplicate fingerprint makes a double post impossible even under two simultaneous requests.</li></ul></div>
<h2>Tests</h2><div class="axis"><ul><li>Money, parsing, checks, ingest, the HTTP surface, and the same posting code against a real PostgreSQL.</li><li>GitHub Actions runs the suite on SQLite and again against a PostgreSQL 16 service container on every push.</li></ul></div>""",
        "axes_ar": """<h2>البيانات والـAPI</h2><div class="axis"><p>PostgreSQL مستضافة فيها الفواتير وصفوف الشيت والقيود وسطور القيود. كل حاجة الصفحة بتعرضها استعلام حي، وميزان المراجعة <code>SUM</code> على سطور القيود وبيطلع متوازن بعد كل ترحيل.</p></div>
<h2>فحوص قبل الكتابة</h2><div class="axis"><ul><li>سبع فحوص قبل كتابة أي صف: الحقول موجودة، والحساب مظبوط، والبنود تساوي الصافي، ونسبة الضريبة ١٤٪، والمورد مسجل، ومش مكررة، والتاريخ مش في المستقبل.</li><li>الفاتورة اللي حسابها مش مظبوط بتتوقف: الصف موجود في الشيت والسبب متخزن ومفيش قيد.</li><li>التكرار بيترفض ببصمة من المورد ورقم الفاتورة، وفيه فهرس فريد عليها في قاعدة البيانات.</li></ul></div>
<h2>الأمان</h2><div class="axis"><ul><li>حدود معدل الطلبات لكل عنوان على كل مسار كتابة.</li><li>الملفات بتتقرا كبايتات وتتفك، ومفيش أي مفتاح في الريبو.</li><li>البصمة الفريدة بتخلي الترحيل المزدوج مستحيل حتى لو وصل طلبين في نفس اللحظة.</li></ul></div>
<h2>الاختبارات</h2><div class="axis"><ul><li>الفلوس، والتحليل، والفحوص، والاستقبال، وواجهة HTTP، ونفس كود الترحيل على PostgreSQL حقيقي.</li><li>GitHub Actions بيشغّل المجموعة على SQLite وتاني على PostgreSQL 16 كخدمة في كل دفعة.</li></ul></div>""",
    },
    {
        "id": "app-wared-crm",
        "file": "app-wared-crm.html",
        "title": "Wared: chat enquiries to CRM - engineering report",
        "title_short": "Wared",
        "title_ar": "وارد",
        "description": "How three channel adapters, one normalised lead, written classification rules and a never-faked delivery state fit together.",
        "lead_en": "A Telegram, WhatsApp or web enquiry becomes one lead, scored and staged by rules that are written down, and answered in its own language. This page covers what is behind that.",
        "lead_ar": "استفسار من تليجرام أو واتساب أو الموقع بيتحول لعميل واحد، بيتقيّم وبيتحدد مرحلته بقواعد مكتوبة، وبيترد عليه بنفس لغته. الصفحة دي بتغطي اللي ورا كده.",
        "tests": "33",
        "app": "https://wared-crm.vercel.app",
        "host": "wared-crm.vercel.app",
        "repo": "https://github.com/moamen-altanahy/wared-chat-crm",
        "case": "https://moamen-altanahy.github.io/case-studies/app-wared-crm.html",
        "axes": """<h2>Data and API</h2><div class="axis"><p>A hosted PostgreSQL holds leads, messages and events. The handle is the identity: a unique index on the normalised handle means a returning visitor updates their lead instead of creating a second one.</p></div>
<h2>Three adapters, one record</h2><div class="axis"><ul><li>Telegram, the WhatsApp Cloud API and the web widget each have an adapter that reads the documented payload and refuses anything that is not an enquiry.</li><li>A WhatsApp status callback (a read receipt) is recognised and refused with a reason instead of crashing the handler.</li><li>Classification is rules, not a model: keywords, language by script, a score and a stage, each with a test that states the rule.</li></ul></div>
<h2>Security and honesty</h2><div class="axis"><ul><li>Rate limits on every write route, and a web adapter that refuses a message without a session so two visitors cannot become one lead.</li><li>Delivery is a stored state: <code>telegram</code>, <code>send_failed</code> or <code>queued_in_app</code>. Nothing is ever reported as sent when it was not.</li></ul></div>
<h2>Tests</h2><div class="axis"><ul><li>The three adapters, the classification rules, the reply, the lead lifecycle and the HTTP surface.</li><li>GitHub Actions runs the suite on SQLite and again against a PostgreSQL 16 service container on every push.</li></ul></div>""",
        "axes_ar": """<h2>البيانات والـAPI</h2><div class="axis"><p>PostgreSQL مستضافة فيها العملاء والرسائل والأحداث. معرّف المحادثة هو الهوية: فهرس فريد عليه بيخلي الزائر اللي بيرجع يحدّث سجله بدل ما يعمل سجل تاني.</p></div>
<h2>تلات مُهايئات وسجل واحد</h2><div class="axis"><ul><li>تليجرام وواتساب كلاود وصندوق الموقع، كل واحد ليه مُهايئ بيقرا شكل البيانات الرسمي ويرفض أي حاجة مش استفسار.</li><li>إشعار تسليم واتساب بيتعرف عليه ويترفض بسبب واضح بدل ما يوقّع المعالج.</li><li>التصنيف قواعد مش موديل: كلمات مفتاحية، ولغة بالسكربت، وتقييم، ومرحلة، وكل قاعدة ليها اختبار.</li></ul></div>
<h2>الأمان والصدق</h2><div class="axis"><ul><li>حدود معدل على كل مسار كتابة، ومحوّل الويب بيرفض رسالة من غير session عشان زائرين مايتحولوش لعميل واحد.</li><li>التسليم حالة متخزنة: <code>telegram</code> أو <code>send_failed</code> أو <code>queued_in_app</code>، ومفيش ادعاء إرسال.</li></ul></div>
<h2>الاختبارات</h2><div class="axis"><ul><li>التلات مُهايئات، وقواعد التصنيف، والردّ، ودورة حياة العميل، وواجهة HTTP.</li><li>GitHub Actions بيشغّل المجموعة على SQLite وتاني على PostgreSQL 16 كخدمة في كل دفعة.</li></ul></div>""",
    },
    {
        "id": "accounting-sabah",
        "file": "accounting-sabah.html",
        "title": "Sabah: the morning report - engineering report",
        "title_short": "Sabah",
        "title_ar": "صباح",
        "description": "How the daily report is computed from the trading rows, why one date is one row, and how delivery state is stored instead of assumed.",
        "lead_en": "Every morning at seven: sales, expenses, net, the bank deposit, and the day's discrepancies, computed from the trading rows. This page covers what is behind that.",
        "lead_ar": "كل صباح الساعة سبعة: المبيعات والمصروفات والصافي وإيداع البنك وفروق اليوم، محسوبة من صفوف التداول. الصفحة دي بتغطي اللي ورا كده.",
        "tests": "19",
        "app": "https://sabah-daily-report.vercel.app",
        "host": "sabah-daily-report.vercel.app",
        "repo": "https://github.com/moamen-altanahy/sabah-daily-report",
        "case": "https://moamen-altanahy.github.io/case-studies/accounting-sabah.html",
        "axes": """<h2>Data and API</h2><div class="axis"><p>A hosted PostgreSQL holds sales, expenses, deposits and the stored reports. Every figure a report prints is a <code>SUM</code> over those rows; net is computed, never stored.</p></div>
<h2>The discrepancy rules</h2><div class="axis"><ul><li>Expense without a receipt, duplicate receipt number, zero-value invoice, deposit short of the till with the gap, and a trading day with no sales.</li><li>Each finding names the rows behind it, because "some expenses lack receipts" is not something anybody can act on.</li></ul></div>
<h2>Schedule and delivery</h2><div class="axis"><ul><li>A real cron entry calls <code>/api/cron/daily</code> at 05:00 UTC (07:00 Cairo); the job is idempotent per day.</li><li>One row per date: regenerating replaces the stored copy instead of adding a second one.</li><li>Delivery is stored as <code>telegram</code>, <code>telegram_failed</code> or <code>archive</code>.</li></ul></div>
<h2>Tests</h2><div class="axis"><ul><li>The discrepancy rules, both languages, idempotent generation, the cron job and the HTTP surface.</li><li>GitHub Actions runs the suite on SQLite and again against a PostgreSQL 16 service container on every push.</li></ul></div>""",
        "axes_ar": """<h2>البيانات والـAPI</h2><div class="axis"><p>PostgreSQL مستضافة فيها المبيعات والمصروفات والإيداعات والتقارير المتخزنة. كل رقم في التقرير <code>SUM</code> على الصفوف دي، والصافي محسوب مش متخزن.</p></div>
<h2>قواعد الفروق</h2><div class="axis"><ul><li>مصروف من غير إيصال، ورقم إيصال متكرر، وفاتورة بقيمة صفر، وإيداع ناقص عن الخزنة والفرق مكتوب، ويوم تداول مفيهوش مبيعات.</li><li>كل ملاحظة بتسمّي الصفوف اللي وراها، لأن «فيه مصروفات من غير إيصالات» مش حاجة حد يقدر يتصرف عليها.</li></ul></div>
<h2>الجدولة والتسليم</h2><div class="axis"><ul><li>كرون حقيقي بينده <code>/api/cron/daily</code> الساعة ٥ UTC (٧ في القاهرة)، والوظيفة آمنة التكرار في نفس اليوم.</li><li>صف واحد لكل تاريخ: إعادة التوليد بتستبدل النسخة المتخزنة.</li><li>التسليم متخزن كـ <code>telegram</code> أو <code>telegram_failed</code> أو <code>archive</code>.</li></ul></div>
<h2>الاختبارات</h2><div class="axis"><ul><li>قواعد الفروق، واللغتين، والتوليد الآمن للتكرار، ووظيفة الكرون، وواجهة HTTP.</li><li>GitHub Actions بيشغّل المجموعة على SQLite وتاني على PostgreSQL 16 كخدمة في كل دفعة.</li></ul></div>""",
    },
]


def main():
    os.makedirs(OUT, exist_ok=True)
    for project in PROJECTS:
        html = PAGE.format(**project)
        path = os.path.join(OUT, project["file"])
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(html)
        print("wrote", path, len(html))

    # point the cards at these pages
    projects_path = os.path.join(ROOT, "projects.json")
    with open(projects_path, encoding="utf-8") as fh:
        doc = json.load(fh)
    by_id = {p["file"].replace(".html", ""): p for p in PROJECTS}
    for proj in doc["projects"]:
        page = by_id.get(proj["id"])
        if page:
            proj["links"]["report"] = "https://moamen-altanahy.github.io/reports/" + page["file"]
    with open(projects_path, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    print("projects.json report links set")


if __name__ == "__main__":
    main()
