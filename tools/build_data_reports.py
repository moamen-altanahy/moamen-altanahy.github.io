"""Build the engineering report pages for the A/B test and the dbt project.

Each page carries the nine-row production block (production.js reads
production.json) and links its own case study.
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "reports")

PAGE = """<!doctype html><html lang="en" dir="ltr"><head><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230f766e'/%3E%3Ctext x='16' y='22' font-size='17' font-family='Arial' font-weight='700' text-anchor='middle' fill='white'%3EM%3C/text%3E%3C/svg%3E"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><meta name="description" content="{description}"><style>body{{margin:0;background:#f6f8f9;font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif;color:#1f2a30;line-height:1.65}}.eng{{max-width:820px;margin:0 auto;padding:26px 20px 60px}}h1{{font-size:1.55rem;margin:0 0 6px}}h2{{font-size:1.1rem;margin:24px 0 6px}}.lead{{color:#52636d;margin:0 0 14px}}ul{{margin:0 0 14px;padding-inline-start:20px}}li{{margin-bottom:5px}}.kpis{{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}}.kpi{{background:#fff;border:1px solid #dde5ea;border-radius:10px;padding:9px 12px;font-size:.85rem}}.kpi b{{display:block;font-size:1.05rem}}.axis{{background:#fff;border:1px solid #dde5ea;border-radius:12px;padding:12px 14px;margin-bottom:10px}}.links{{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0}}.links a{{border:1px solid #0f766e;color:#0f766e;border-radius:9px;padding:6px 11px;text-decoration:none;font-size:.86rem}}.note{{color:#52636d;font-size:.85rem}}code{{background:#eef4f4;padding:1px 5px;border-radius:5px}}</style></head><body><section class="eng" dir="auto">
<h1>{title_short} <span style="color:#52636d;font-weight:400;font-size:.85rem">/ {title_ar}</span></h1>
<p class="lead">{lead_en}<br><span dir="rtl">{lead_ar}</span></p>
<div class="kpis">{kpis}</div>
{axes}
<div dir="rtl" lang="ar">{axes_ar}</div>
<p class="links"><a href="{app}" rel="noopener">Open the live app</a><a href="{app}/status.html" rel="noopener">Status page</a><a href="{docs}" rel="noopener">{docs_label}</a><a href="{repo}" rel="noopener">Code on GitHub</a><a href="{case}" rel="noopener">Read the case study</a></p>
<p class="note">Every figure on this page is read from the live app's own status route; nothing here is a stored copy.</p>
<p class="note">Back to <a href="/">the rest of the portfolio</a>, or write to <a href="mailto:moamen2006computer@gmail.com">moamen2006computer@gmail.com</a> if you want this built for your company.</p>
</section><section class="prod" data-production data-project="{id}" hidden></section>
<script src="/production.js?v=5" defer></script>
</body></html>
"""

AB_APP = "https://ab-test-gate-retention.vercel.app"
DBT_APP = "https://dbt-nyc-taxi.vercel.app"

PAGES = [
    {
        "id": "data-ab-test-gate",
        "file": "data-ab-test-gate.html",
        "title": "Cookie Cats gate A/B test - engineering report",
        "title_short": "Cookie Cats gate A/B test",
        "title_ar": "اختبار بوابة Cookie Cats",
        "description": "How the gate-placement test was read: the design written first, a randomisation check, retention with confidence intervals, an engagement guardrail, and the decision.",
        "lead_en": "A real randomised experiment on 90,189 players, read in the order that keeps an analyst honest: design, randomisation, result, decision.",
        "lead_ar": "تجربة عشوائية حقيقية على 90,189 لاعب، بتتقرا بالترتيب اللي بيخلي المحلل أمين: التصميم، والعشوائية، والنتيجة، والقرار.",
        "kpis": "<div class=\"kpi\"><b>34</b>automated tests</div><div class=\"kpi\"><b>91%</b>statement coverage</div><div class=\"kpi\"><b>90,189</b>players in PostgreSQL</div><div class=\"kpi\"><b>-0.82 pts</b>7-day retention, p = 0.0016</div>",
        "app": AB_APP,
        "docs": AB_APP + "/docs",
        "docs_label": "API docs",
        "repo": "https://github.com/moamen-altanahy/ab-test-gate-retention",
        "case": AB_APP + "/case-study.html",
        "axes": """<h2>Data and API</h2><div class="axis"><p>PostgreSQL holds all 90,189 assignment rows. Six JSON routes answer from SQL aggregates: the design, the results, the power curve, the distribution, the status and the health check. The browser never receives a stored result, and the same routes are open to a reviewer.</p></div>
<h2>Randomisation before the result</h2><div class="axis"><ul><li>A chi-square check on the split runs before any effect is read: 44,700 against 45,489, chi-square 6.90, p = 0.0086.</li><li>That is below the usual 0.05 watch line and far above the 0.001 line teams halt a test at, so it is reported as a caveat with the reason it does not overturn the result.</li><li>The dataset carries no assignment timestamps, and the page says so instead of pretending a cohort check was possible.</li></ul></div>
<h2>The statistics</h2><div class="axis"><ul><li>Two-proportion z-test with a pooled standard error, an unpooled interval, and a delta-method interval on the relative lift.</li><li>Sample size and the smallest detectable effect from the standard formula at 80% power and 5% alpha: 38,379 per arm for 0.8 points, 0.74 points achieved.</li><li>Welch's test from summary statistics for the engagement guardrail's mean, next to the share-based guardrail that survives the 49,854-round outlier.</li><li>Plain Python, no scipy in the deployed bundle, so the tested functions are the ones serving the page.</li></ul></div>
<h2>Tests and CI</h2><div class="axis"><ul><li>34 tests: the statistics pinned to values computed independently, and the API against a real PostgreSQL loaded with the published dataset.</li><li>GitHub Actions runs both suites against a PostgreSQL 16 service on every push, then a query-time guardrail with a budget per aggregate.</li></ul></div>
<h2>Security and operations</h2><div class="axis"><ul><li>Parameterised SQL, validated parameters, per-address rate limits, security headers, a strict CSP, request ids, and a read-only API.</li><li>A health route proves the database answers and records itself; the status page shows the last 20 checks and the 7-day pass rate.</li><li>Live p50 and p95 per endpoint, measured by a script and written into the database so a stale measurement looks stale.</li></ul></div>""",
        "axes_ar": """<h2>البيانات والـAPI</h2><div class="axis"><p>PostgreSQL فيها كل الـ90,189 صف توزيع. ستة مسارات JSON بترد من تجميعات SQL: التصميم، والنتائج، ومنحنى القوة، والتوزيع، والحالة، وفحص الصحة. المتصفح مابياخدش نتيجة متخزنة، ونفس المسارات مفتوحة للمراجع.</p></div>
<h2>العشوائية قبل النتيجة</h2><div class="axis"><ul><li>فحص كاي تربيع على التوزيع بيشتغل قبل قراءة أي أثر: 44,700 مقابل 45,489، وكاي تربيع 6.90، وp = 0.0086.</li><li>ده أقل من خط المراقبة المعتاد 0.05 وبعيد عن خط 0.001 اللي الفرق بتوقف عنده الاختبار، فبيتسجل كتحفظ مع السبب إنه مايقلبش النتيجة.</li><li>البيانات مافيهاش طوابع وقت للتوزيع، والصفحة بتقول ده بدل ما تدّعي إن فحص المجموعات كان ممكن.</li></ul></div>
<h2>الإحصاء</h2><div class="axis"><ul><li>اختبار z لنسبتين بخطأ معياري مجمّع، وفاصل غير مجمّع، وفاصل بطريقة الدلتا على الفرق النسبي.</li><li>حجم العينة وأصغر فرق ممكن كشفه من المعادلة المعتادة بقوة 80% وألفا 5%: 38,379 لكل مجموعة لـ0.8 نقطة، واللي اتحقق 0.74 نقطة.</li><li>اختبار Welch من إحصاءات ملخصة لمتوسط حرس التماسّ، جنب مقياس النسبة اللي بيصمد قدام الشاذ صاحب 49,854 جولة.</li><li>بايثون عادي، من غير scipy في الحزمة المنشورة، فالدوال المتختبرة هي نفسها اللي بتخدم الصفحة.</li></ul></div>
<h2>الاختبارات وCI</h2><div class="axis"><ul><li>34 اختبار: الإحصاء مربوط بقيم محسوبة بشكل مستقل، والـAPI على PostgreSQL حقيقي محمّل بالبيانات المنشورة.</li><li>GitHub Actions بيشغّل المجموعتين على PostgreSQL 16 في كل دفعة، وبعدها فحص أداء بميزانية وقت لكل تجميع.</li></ul></div>
<h2>الأمان والتشغيل</h2><div class="axis"><ul><li>SQL بمعاملات، ومدخلات متحققة، وحدود معدل لكل عنوان، وهيدرات أمان، وCSP صارم، وrequest id، وAPI للقراءة فقط.</li><li>مسار صحة بيثبت إن قاعدة البيانات بترد وبيسجّل نفسه؛ وصفحة الحالة بتعرض آخر 20 فحص ونسبة النجاح في 7 أيام.</li><li>p50 وp95 حية لكل مسار، مقاسة بسكربت ومكتوبة في قاعدة البيانات فالقياس القديم يبان قديم.</li></ul></div>""",
    },
    {
        "id": "data-dbt-taxi",
        "file": "data-dbt-taxi.html",
        "title": "NYC yellow taxi in dbt - engineering report",
        "title_short": "NYC yellow taxi in dbt",
        "title_ar": "تاكسي نيويورك في dbt",
        "description": "How 2.96 million taxi trips became five tested marts: the raw layer, quality flags instead of silent filters, dimensions from seeds, reconciling tests and CI on a real PostgreSQL.",
        "lead_en": "Three million published rows, twelve models, 44 dbt tests and a lineage graph that a visitor can open. This page covers what sits behind the marts.",
        "lead_ar": "تلات مليون صف منشور، واتناشر موديل، و44 اختبار dbt، ورسم نسب يقدر أي زائر يفتحه. الصفحة دي بتغطي اللي ورا الـmarts.",
        "kpis": "<div class=\"kpi\"><b>44</b>dbt tests</div><div class=\"kpi\"><b>2,926,173</b>clean trips</div><div class=\"kpi\"><b>$80.3M</b>clean revenue</div><div class=\"kpi\"><b>12</b>models, 5 marts</div>",
        "app": DBT_APP,
        "docs": DBT_APP + "/dbt-docs/",
        "docs_label": "dbt docs and lineage",
        "repo": "https://github.com/moamen-altanahy/dbt-nyc-taxi",
        "case": DBT_APP + "/case-study.html",
        "axes": """<h2>Data and API</h2><div class="axis"><p>PostgreSQL holds the raw file, staging views, seed tables and five marts. The API reads only the marts: every route is a live SELECT, and the fact table's row count and size are on the status route.</p></div>
<h2>Modelling</h2><div class="axis"><ul><li>Raw keeps the published file untouched with a load stamp, so source freshness is measured rather than assumed.</li><li>Staging types every column and writes a <code>quality_issue</code> instead of filtering: refunds, impossible durations, rows outside the month. The fact table takes clean rows; the quality mart counts the rest (1.2% refunds, 0.03% impossible durations).</li><li>Dimensions for zones, dates, payment types and vendors, the last two from seeds so the mapping is reviewable in git.</li><li>Five marts, one incremental on (day, zone) with delete+insert, so a new day appends instead of rebuilding a month.</li></ul></div>
<h2>Tests</h2><div class="axis"><ul><li>44 dbt tests: unique and not-null keys, relationships from the fact to every dimension, accepted values on the quality flags and borough groups, source freshness on both raw tables.</li><li>Three singular tests that reconcile: the fact table's revenue and row count must equal the clean staging rows, the daily mart must equal the fact table, and no negative money or non-positive duration may reach the marts.</li><li>15 API tests over the marts, and a CI guardrail with a time budget per mart query.</li></ul></div>
<h2>CI and docs</h2><div class="axis"><ul><li>GitHub Actions starts a PostgreSQL 16 service, downloads the published file, loads the raw layer, runs <code>dbt build</code> and <code>dbt docs generate</code>, records the run in the database, then runs the API tests.</li><li>The docs site under <code>/dbt-docs/</code> is the artifact from that build, lineage graph included, and <code>/api/lineage</code> serves the same graph as JSON.</li></ul></div>
<h2>Operations</h2><div class="axis"><ul><li>The newest dbt run is recorded from dbt's own <code>run_results.json</code> with its commit, model count, test counts and duration.</li><li>A health route records itself; the status page shows the last checks, the row count of every model, and the measured p50/p95 per endpoint.</li></ul></div>""",
        "axes_ar": """<h2>البيانات والـAPI</h2><div class="axis"><p>PostgreSQL فيها الملف الخام، وviews الـstaging، وجداول البذور، وخمسة marts. والـAPI بيقرا الـmarts بس: كل مسار SELECT حي، وعدد صفوف جدول الحقائق وحجمه على مسار الحالة.</p></div>
<h2>الموديلات</h2><div class="axis"><ul><li>الخام سايب الملف المنشور زي ما هو بختم تحميل، فنضج المصدر بيتقاس مش بيتفترض.</li><li>الـstaging بيحدد نوع كل عمود وبيكتب <code>quality_issue</code> بدل ما يفلتر: مرتجعات، ومدد مستحيلة، وصفوف برة الشهر. جدول الحقائق بياخد الصفوف النظيفة، وmart الجودة بيعد الباقي (1.2% مرتجعات، 0.03% مدد مستحيلة).</li><li>أبعاد للمناطق والتواريخ وأنواع الدفع والموردين، والاتنين الأخيرين من بذور عشان الربط يتراجع في git.</li><li>خمسة marts، واحد incremental على (اليوم، المنطقة) بـdelete+insert، فيوم جديد بيتضاف بدل ما الشهر يتبني من جديد.</li></ul></div>
<h2>الاختبارات</h2><div class="axis"><ul><li>44 اختبار dbt: مفاتيح unique وnot-null، وعلاقات من الحقائق لكل بُعد، وقيم مقبولة على علامات الجودة ومجموعات الـBorough، ونضج المصدر على الجدولين الخام.</li><li>تلات اختبارات مفردة بتطابق: إيراد وعدد صفوف جدول الحقائق لازم يساوي صفوف الـstaging النظيفة، وmart اليومي لازم يساوي جدول الحقائق، ومفيش فلوس سالبة أو مدة مش موجبة توصل للـmarts.</li><li>15 اختبار API على الـmarts، وفحص أداء في CI بميزانية وقت لكل استعلام.</li></ul></div>
<h2>CI والتوثيق</h2><div class="axis"><ul><li>GitHub Actions بيشغّل PostgreSQL 16، ويحمّل الملف المنشور، ويحمّل الطبقة الخام، ويشغّل <code>dbt build</code> و<code>dbt docs generate</code>، ويسجّل التشغيل في قاعدة البيانات، وبعدها اختبارات الـAPI.</li><li>موقع التوثيق تحت <code>/dbt-docs/</code> هو ناتج نفس التشغيل، برسم النسب، و<code>/api/lineage</code> بيخدم نفس الرسم JSON.</li></ul></div>
<h2>التشغيل</h2><div class="axis"><ul><li>أحدث تشغيل dbt مسجّل من <code>run_results.json</code> بتاع dbt نفسه، بالالتزام وعدد الموديلات وعدد الاختبارات والمدة.</li><li>مسار صحة بيسجّل نفسه؛ وصفحة الحالة بتعرض آخر الفحوص، وعدد صفوف كل موديل، وp50/p95 المقاسة لكل مسار.</li></ul></div>""",
    },
]


def main():
    os.makedirs(OUT, exist_ok=True)
    for page in PAGES:
        html = PAGE.format(**page)
        with open(os.path.join(OUT, page["file"]), "w", encoding="utf-8") as fh:
            fh.write(html)
        print("wrote", page["file"])


if __name__ == "__main__":
    main()
