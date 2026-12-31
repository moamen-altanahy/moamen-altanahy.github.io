import json, os, subprocess, sys, tempfile

CSS = """
@page { size: A4; margin: 13mm 15mm 11mm 15mm; }
* { box-sizing: border-box; }
body { font-family: Arial, "Liberation Sans", Helvetica, sans-serif; font-size: 9.8pt; line-height: 1.24; color: #000; margin: 0; }
h1 { font-size: 21pt; font-weight: 700; margin: 0 0 3pt 0; letter-spacing: -0.2pt; }
.sub { font-size: 11.3pt; margin: 0 0 7pt 0; }
.contact { font-size: 9.3pt; margin: 0; }
.contact + .contact { margin-top: 1.5pt; }
h2 { font-size: 10pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4pt;
     margin: 7pt 0 2.3pt 0; padding-bottom: 1.6pt; border-bottom: 0.9pt solid #000; }
p { margin: 0 0 2.4pt 0; }
p.tight { margin-bottom: 1.2pt; }
.u { white-space: nowrap; }
ul { margin: 0 0 2.4pt 0; padding-left: 14pt; }
li { margin: 0 0 1pt 0; }
"""


TIGHT_CSS = """
body { line-height: 1.22; }
p { margin: 0 0 1.9pt 0; }
h2 { margin: 5.4pt 0 1.9pt 0; }
"""

COMPACT_CSS = """
body { line-height: 1.235; }
h2 { margin: 5.6pt 0 2pt 0; }
li { margin: 0; }
p { margin: 0 0 2pt 0; }
"""

import re as _re
URL_RE = _re.compile(r"(?<![\w/.-])((?:https?://)?(?:[A-Za-z0-9-]+\.)+(?:com|io|app|dev|org|net|ai|co)(?:/[A-Za-z0-9\-._~%!$&'()*+,;=:@/?#\[\]]*)?)")

def linkify(html):
    """Keep every URL on one line: never let the renderer break a link in half."""
    def mark(m):
        return '<span class="u">%s</span>' % m.group(1)
    return URL_RE.sub(mark, html)

def render(cv):
    h = []
    extra = COMPACT_CSS + TIGHT_CSS + (cv.get("extra_css") or "")
    h.append("<!doctype html><html><head><meta charset='utf-8'><title>%s</title><style>%s%s</style></head><body>" % (cv["title"], CSS, extra))
    h.append("<h1>Moamen Altanahy</h1>")
    h.append("<div class='sub'>%s</div>" % cv["subtitle"])
    for c in cv["contact"]:
        h.append("<div class='contact'>%s</div>" % c)
    for sec in cv["sections"]:
        h.append("<h2>%s</h2>" % sec["heading"])
        for block in sec["blocks"]:
            kind = block[0]
            if kind == "p":
                h.append("<p>%s</p>" % block[1])
            elif kind == "pt":
                h.append("<p class='tight'>%s</p>" % block[1])
            elif kind == "ul":
                h.append("<ul>%s</ul>" % "".join("<li>%s</li>" % i for i in block[1]))
    h.append("</body></html>")
    return linkify("".join(h))

EGIG_EXP = [
    ("p", "<b>Freelance Data-Cleaning Project, eGig Client</b> - Remote, Nov 2026"),
    ("ul", [
        "Rebuilt three image-based tables as a clean Excel workbook with formula totals; delivered a PDF and an editable file before the deadline, and flagged one figure that did not match the source instead of changing it.",
    ]),
]

UARC_EXP = [
    ("p", "<b>Research Volunteer, United Animal Rescue of Canada</b> - Remote, Dec 2026"),
    ("ul", [
        "Checked 15 Alberta animal-rescue organisations against the Canada Revenue Agency registry and recorded service area, contacts, funding and a dated source link for each.",
    ]),
]

SHARED_EXP = {
    "heading": "Experience",
    "blocks": EGIG_EXP + UARC_EXP,
}

WEB_EXP = {
    "heading": "Experience",
    "blocks": [
        ("p", "<b>Freelance Backend Developer, client project</b> - Remote, Dec 2026"),
        ("ul", [
            "A Python protocol client for a chat app that runs headless on a Linux server, with no emulator and no phone in the loop: it speaks the app's own TCP/TLS binary framing directly, scans and filters the room list, joins a room, holds it for a set time and then rotates.",
            "Reconnects by itself with exponential backoff and jitter and a heartbeat that raises a failure after repeated missed replies, and takes its settings from the environment so a credential never has to sit in a file. Delivered in two rounds, both covered by tests.",
        ]),
        ("p", "<b>Volunteer Web/UX Reviewer, Lean Impact Alliance</b> - Remote, 2026"),
        ("ul", [
            "Website audit for Community Harvest Project, covering navigation, mobile, accessibility and donation paths, delivered as a prioritized gap report.",
        ]),
    ],
}

EDU = {
    "heading": "Education",
    "blocks": [("p", "<span style=\"font-size:9pt\">Bachelor of Business Information Systems, 2024 - 2028 - Misr Higher Institute for Commerce and Computers, Mansoura, Egypt.</span>")],
}
CERTS = {
    "heading": "Certificates",
    "blocks": [("p", "Certificates completed in 2026 from Saylor Academy, Cognitive Class, HP LIFE, SAP Learning, Kaggle, Cisco, freeCodeCamp and others. Full list with verification links: moamen-altanahy.github.io/certificates")],
}
SELECTED_CERT = {
    "heading": "Certificates",
    "blocks": [("p", "EDWartens: AI for Finance and Accounting Virtual Internship, Certificate of Completion (Dec 2026, 60 hours); Skills Transcript, grade A (Excellent), WL/INT/SKL/2026/00526.")] + CERTS["blocks"],
}
LANGS = {
    "heading": "Languages",
    "blocks": [("p", "Arabic - native | English - Professional working proficiency | French - upper-intermediate")],
}
CONTACT = ["+20 103 473 1274 | moamen2006computer@gmail.com",
           "linkedin.com/in/moamen-altanahy-383903421 | moamen-altanahy.github.io | github.com/moamen-altanahy"]

ACCOUNTING = {
    "compact": True,
    "extra_css": "body { font-size: 9.4pt; line-height: 1.15; } h2 { margin: 4pt 0 1.3pt 0; } p { margin: 0 0 1.3pt 0; }",
    "file": "Moamen_Altanahy_CV_accounting",
    "title": "Moamen Altanahy - Accountant and Bookkeeper CV",
    "subtitle": "Accountant &amp; Bookkeeper | Remote, available immediately",
    "contact": CONTACT,
    "sections": [
        {"heading": "Summary", "blocks": [("p", "Accountant and bookkeeper with about two and a half years of hands-on project work in accounting and bookkeeping, and two years with Excel, QuickBooks, SAP and SQL. Business information systems background, pairing accounting with the systems behind it, plus 30+ accounting, finance and SAP certificates, including 16 SAP Learning courses. Posts double-entry journals, reconciles bank and card accounts, and builds trial balances, financial statements, AP/AR aging and budget-vs-actual reports across 30 projects.")]},
        {"heading": "Skills", "blocks": [
            ("pt", "<b>Accounting:</b> Bookkeeping, General Ledger, Double-Entry, Journal Entries, Trial Balance, Financial Statements (Profit and Loss, Balance Sheet, Cash Flow), Financial Analysis, Variance Reporting, Bank Reconciliation"),
            ("pt", "<b>Reporting and Compliance:</b> Accounts Payable (AP), Accounts Receivable (AR), AP/AR Aging, Month-End Close, VAT, Tax Compliance, Budget vs Actual"),
            ("p", "<b>Tools:</b> Microsoft Excel (Pivot Tables, SUMIFS, Lookups, Dashboards), QuickBooks, SAP ERP (Payables, Receivables, Closing), SQL, Python, JavaScript, Java, Spring Boot"),
        ]},
        SHARED_EXP,
        {"heading": "Projects", "blocks": [
            ("pt", "<b>Accounts Receivable Workbook (Excel)</b> - Cash application, aging buckets and the exception list before month-end: 60 customers, 300 invoices, 243 receipts, all live formulas. moamen-altanahy.github.io/case-studies/accounting-ar-workbook.html"),
            ("pt", "<b>ERP: Sales, Purchasing and Accounting</b> - An interactive analytics dashboard over sales and purchase invoices, moving-average stock, double entry and trial balance, roles and activity log, Arabic RTL and English LTR, with ABC, RFM and drill-down on live data (NestJS, React, PostgreSQL). erp-accounting-two.vercel.app"),
            ("pt", "<b>Odoo Egypt Payroll</b> - Egyptian payroll on Odoo 18 Community: salary tax per Income Tax Law 91/2005 Article 8 as amended by Law 7/2024 (six-column table with the falling-bracket rule, EGP 20,000 personal exemption), social insurance at 11% employee / 18.75% employer with the subscription-wage floor and ceiling, bilingual payslips, balanced salary journal entries and the monthly Form 2 return. github.com/moamen-altanahy/odoo-egypt-payroll"),
            ("pt", "<b>VAT Invoicing and Receivables Aging</b> - 14% VAT on the invoice subtotal, gapless invoice numbers, partial payments, Arabic PDF invoices and aging buckets at any date (React, Node.js, PostgreSQL). vat-invoicing.vercel.app"),
            ("pt", "<b>Hisabati Pro</b> - Arabic accounting app: sales and purchase invoices, 14% VAT, partial payments, overdue alerts, ledger and financial reports. hisabati-pro.vercel.app"),
            ("pt", "<b>Small-Store Accounting System</b> - Double-entry journal with per-entry balance checks, trial balance, income statement and balance sheet for any date (Python, FastAPI, PostgreSQL). daftar-murex-xi.vercel.app"),
            ("pt", "<b>Budget vs Actual</b> - Six months of budget against actuals with materiality flags and the largest adverse variances. nyc-variance.vercel.app"),
            ("pt", "<b>Receivables Aging and Collection Priorities</b> - Aging buckets, outstanding balances, DSO and a ranked list of customers to call first. receivables-aging.vercel.app"),
            ("p", "<b>Dukkan</b> - Arabic grocery-store system: double-entry ledger, checkout with stock validation, returns, reports and CSV export (Python, SQLite). dukkan-tan.vercel.app"),
            ("pt", "<b>Accessibility and UX audit tool</b> - eleven accessibility and UX rules scored out of 100; built first as a Spring Boot service, then ported to TypeScript and proven equal. moamen-altanahy.github.io/reports/ux-audit-tool"),
        ]},
        EDU, SELECTED_CERT, LANGS,
    ],
}

DATA = {
    "compact": True,
    "extra_css": "body { font-size: 9.4pt; line-height: 1.14; } h2 { margin: 4pt 0 1.3pt 0; } p { margin: 0 0 1.3pt 0; }",
    "file": "Moamen_Altanahy_CV_data_analysis",
    "title": "Moamen Altanahy - Data Analyst CV",
    "subtitle": "Data Analyst | Remote, available immediately",
    "contact": CONTACT,
    "sections": [
        {"heading": "Summary", "blocks": [("p", "Data analyst with about two and a half years of hands-on project work in data analysis, and two years with SQL, Python, Excel and Power BI. Business information systems background, plus 50+ certificates in data science, analytics, Python and SQL, including Power BI, Tableau and Cognos. Writes SQL against PostgreSQL and SQLite, and builds dashboards, KPI reports and churn models across 30 projects.")]},
        {"heading": "Technical Skills", "blocks": [
            ("pt", "<b>Data:</b> SQL (joins, CTEs, window functions), Python (pandas, matplotlib, scikit-learn), PostgreSQL, SQLite, Statistics, Data Cleaning, Feature Engineering"),
            ("pt", "<b>Reporting and Visualization:</b> Power BI, Tableau, IBM Cognos Analytics, Business Intelligence, Data Visualization, Data Storytelling, KPI Reporting, RFM Segmentation, Dashboards"),
            ("p", "<b>Tools:</b> Microsoft Excel (Pivot Tables, SUMIFS, Lookups, Dashboards), JavaScript, Java, Spring Boot"),
        ]},
        SHARED_EXP,
        {"heading": "Projects", "blocks": [
            ("pt", "<b>Olist Marketplace Sales Dashboard</b> - Sales dashboard on 97,910 real orders: revenue, states, late deliveries and payments, with filters that recompute every figure (Python, FastAPI). olist-marketplace-sales-dashboard.vercel.app"),
            ("pt", "<b>E-commerce Sales Analysis (Online Retail II)</b> - Cleans two years of public transaction data and answers what sells, where, who comes back and which customers matter most (pandas, FastAPI). online-retail-sales-analysis-nine.vercel.app"),
            ("pt", "<b>Customer Churn Analysis (Telco)</b> - Churn classifier on IBM's public Telco data with a leakage audit, a baseline, model comparison and a cost-based threshold (scikit-learn, FastAPI). telco-churn-prediction-gules.vercel.app"),
            ("pt", "<b>Branch Sales vs Target</b> - One-page monthly review showing which branch is under target and which category drags it down (pandas, FastAPI). branch-sales-vs-target.vercel.app"),
            ("pt", "<b>Coach Analyzer</b> - Premier League manager data scraped from a public source, stored in SQLite, analysed with pandas and served by an API with charts (pandas, SQLite, Node.js). coach-analyzer.vercel.app"),
            ("pt", "<b>Noor Store Sales Analysis</b> - A year of store orders cleaned into KPIs, charts and recommendations, delivered as a report, an Excel workbook and a dashboard (pandas, FastAPI). noor-sales-analysis.vercel.app"),
            ("pt", "<b>Odoo Egypt Payroll</b> - Data models and the accounting integration behind a payroll module on Odoo 18 Community: the salary and tax structures that Egyptian payroll needs, the journal entries the module posts, a documented Python API and 27 automated tests in CI. github.com/moamen-altanahy/odoo-egypt-payroll"),
            ("pt", "<b>Odoo integrations</b> - Odoo module development and integrations: built an Odoo 18 Community module and connected three applications to Odoo through its external API - invoices and double-entry journal entries, sales orders and stock movements, and financial analytics - with tests that run against a real Odoo instance in CI."),
            ("p", "<b>Receivables Aging and Collection Priorities</b> - Aging buckets, outstanding balances, DSO and a ranked list of customers to call first (SQL, PostgreSQL). receivables-aging.vercel.app"),
            ("pt", "<b>Accessibility and UX audit tool</b> - eleven accessibility and UX rules scored out of 100; built first as a Spring Boot service, then ported to TypeScript and proven equal. moamen-altanahy.github.io/reports/ux-audit-tool"),
        ]},
        EDU, SELECTED_CERT, LANGS,
    ],
}

WEB = {
    "file": "Moamen_Altanahy_CV_web_development",
    "compact": True,
    "extra_css": "body { font-size: 9.4pt; line-height: 1.12; } h2 { margin: 3.8pt 0 1.2pt 0; } p { margin: 0 0 1.2pt 0; }",
    "title": "Moamen Altanahy - Web Developer CV",
    "subtitle": "Web Developer | Remote, available immediately",
    "contact": CONTACT,
    "sections": [
        {"heading": "Summary", "blocks": [("p", "Web developer with about two and a half years of hands-on project work in web development, and two years with HTML, CSS, JavaScript, Python and SQL. Business information systems background, plus 50+ certificates in web development, Python, SQL, containers and Git, including HTML, CSS and JavaScript essentials, and a proctored Saylor CS302 Software Engineering certificate (89%). Builds REST APIs and database-backed systems with Django, FastAPI, Express and NestJS, across 30 projects.")]},
        {"heading": "Technical Skills", "blocks": [
            ("pt", "<b>Languages:</b> Python, JavaScript (ES6+), TypeScript, Java, HTML5, CSS3, SQL"),
            ("pt", "<b>Frontend:</b> React, Next.js, JavaScript (ES6+), TypeScript, HTML5, CSS3"),
            ("pt", "<b>Backend:</b> Node.js, Express, NestJS, Django, Django REST Framework, FastAPI, REST APIs, JWT"),
            ("pt", "<b>Databases:</b> PostgreSQL, SQL"),
            ("p", "<b>Tools and Testing:</b> Git, GitHub, Docker, GitHub Actions, Jest, Playwright, Java, Spring Boot"),
        ]},
        WEB_EXP,
        {"heading": "Projects", "blocks": [
            ("pt", "<b>YoHo Protocol Bot (client project)</b> - Python service on a Linux server that speaks the app's own TCP/TLS protocol with no emulator: room scan and join, backoff reconnect, JSON-driven opcodes, structured logs (Python 3.10+ standard library, JavaScript, asyncio, TLS sockets, binary framing, Frida). moamen-altanahy.github.io/case-studies/yoho-protocol-bot.html - github.com/moamen-altanahy/yoho-protocol-bot"),
            ("pt", "<b>ERP: Sales, Purchasing and Accounting</b> - An interactive analytics dashboard over sales and purchase invoices, moving-average stock, double entry and trial balance, roles and activity log, Arabic RTL and English LTR, with ABC, RFM and drill-down on live data (NestJS, React, PostgreSQL). erp-accounting-two.vercel.app/status"),
            ("pt", "<b>Odoo Egypt Payroll</b> - Odoo 18 Community module: built l10n_eg_payroll for Egyptian companies - data models, QWeb reports, accounting integration, a documented Python API and 27 automated tests in CI. Integrations: connected three applications to Odoo through its external API - invoices and double-entry journal entries, sales orders and stock movements, and financial analytics - with tests that run against a real Odoo instance in CI. github.com/moamen-altanahy/odoo-egypt-payroll"),
            ("pt", "<b>Orders and Bookings API</b> - Django REST API with JWT roles, a fixed order status flow, notifications, per-user rate limits (Django, PostgreSQL, Docker). Live test and coverage figures: django-orders-bookings-api.vercel.app/status"),
            ("pt", "<b>VAT Invoicing</b> - React front end on a Node/Express and PostgreSQL API: 14% VAT, gapless invoice numbers, partial payments and Arabic PDF invoices. vat-invoicing.vercel.app"),
            ("pt", "<b>Bazaar El-Nil Online Store</b> - Full purchase journey: catalog with variants and stock, saved cart, discount codes, shipping zones, checkout and tracking. moamen-altanahy.github.io/bazaar-el-nil"),
            ("pt", "<b>Lamsa Salon Booking</b> - Booking slots generated from working hours and service length, double-booking prevention, edit and cancel. moamen-altanahy.github.io/lamsa-salon"),
            ("pt", "<b>Zaafaran Restaurant Ordering</b> - Restaurant ordering and operations system on Next.js and PostgreSQL: menu management, kitchen tickets, customer order tracking, a staff-gated analytics dashboard and an end-of-day Z report with cash-drawer reconciliation; 93 tests on green CI (50 unit and 43 end-to-end, 33 API and 10 in the browser), and the redesign closed an XSS hole in customer input. moamen-altanahy.github.io/zaafaran-restaurant"),
            ("p", "<b>Sakana Property Search</b> - Listings with combined filters, sorting, favourites and comparison of up to three properties. moamen-altanahy.github.io/sakana-search"),
        ]},
        EDU, SELECTED_CERT, LANGS,
    ],
}


ECOMMERCE = {
    "file": "Moamen_Altanahy_CV_ecommerce",
    "title": "Moamen Altanahy - E-commerce Developer CV",
    "subtitle": "E-commerce Developer | Remote, available immediately",
    "contact": CONTACT,
    "sections": [
        {"heading": "Summary", "blocks": [("p", "E-commerce developer with about two and a half years of hands-on project work in online stores, and two years with HTML, CSS, JavaScript and SQL. Business information systems background, plus certificates in web development, Python and SQL. Builds the whole purchase journey, from a catalog with variants and stock, a saved cart, discount codes and shipping zones through checkout and order tracking, and puts the books behind the shop, so every order becomes an invoice, moves stock and shows up in the dashboard.")]},
        {"heading": "Skills", "blocks": [
            ("pt", "<b>Storefront:</b> Catalog and variants, Stock checks at checkout, Saved cart, Discount codes, Shipping zones, Checkout, Order tracking, Returns"),
            ("pt", "<b>Store operations:</b> Order lifecycle, Multi-channel orders, Inventory ledger, ABC classification, Weekly reports, Product pricing and break-even, KPI dashboards"),
            ("p", "<b>Tools:</b> HTML, CSS, JavaScript, Python, Flask, FastAPI, Node.js, PostgreSQL, SQLite, Microsoft Excel"),
        ]},
        SHARED_EXP,
        {"heading": "Projects", "blocks": [
            ("pt", "<b>Bazaar El-Nil: Mini Online Store</b> - The full purchase journey: catalog with variants and stock, a saved cart, discount codes, shipping zones, checkout and order tracking. 31 products, 5 categories and 5 delivery zones come from Postgres, and stock is checked at checkout. moamen-altanahy.github.io/bazaar-el-nil"),
            ("pt", "<b>Noor Store: Online Store with Live Accounting</b> - An Arabic store with cart and checkout where every order becomes an invoice and a revenue entry and moves stock, plus a KPI dashboard built from those entries (Python, Flask, SQLite). moamenaltanahy.pythonanywhere.com"),
            ("pt", "<b>Dukkan: Small-Store Management System</b> - An Arabic right-to-left store app with a double-entry ledger behind the shop: checkout checks stock before it sells, returns go back through the books, and reports and CSV export come out of the same entries (Python, SQLite). dukkan-tan.vercel.app"),
            ("pt", "<b>Multi-channel Orders and Inventory</b> - Order lifecycle from creation to return, with protection against posting the same stock movement twice, weekly reports and ABC classification, on 60 orders from a public retail dataset in Postgres (Node.js, PostgreSQL). multi-channel-orders-inventory.vercel.app"),
            ("p", "<b>Product Pricing and Feasibility Study</b> - Contribution per unit and break-even at different prices, from listed seller prices and stated cost assumptions, computed from a 1,920-row price series across 16 commodities (Python, FastAPI). pricing-feasibility.vercel.app"),
            ("pt", "<b>Accessibility and UX audit tool</b> - eleven accessibility and UX rules scored out of 100; built first as a Spring Boot service, then ported to TypeScript and proven equal. moamen-altanahy.github.io/reports/ux-audit-tool"),
        ]},
        EDU, CERTS, LANGS,
    ],
}

APPS = {
    "file": "Moamen_Altanahy_CV_app_development",
    "title": "Moamen Altanahy - App Developer CV",
    "subtitle": "App Developer | Remote, available immediately",
    "contact": CONTACT,
    "sections": [
        {"heading": "Summary", "blocks": [("p", "App developer with about two and a half years of hands-on project work, and two years with JavaScript, Python and SQL. Business information systems background, plus certificates in web development, Python and SQL. Builds phone apps as installable web apps: they open from the home screen, keep working with no signal and sync in the background, capture a photo and a location at the counter, and never record the same payment twice when a request is re-sent.")]},
        {"heading": "Skills", "blocks": [
            ("pt", "<b>App:</b> Installable web app (PWA), Home-screen install, Service worker, Offline-first caching, Background sync, App shell, Responsive phone layout"),
            ("pt", "<b>Device and data:</b> Camera photo capture, GPS location, Offline queue, Idempotent requests, Audit trail, Role permissions"),
            ("p", "<b>Tools:</b> JavaScript, HTML, CSS, Python, FastAPI, uvicorn, PostgreSQL, SQLite, Git"),
        ]},
        SHARED_EXP,
        {"heading": "Project", "blocks": [
            ("pt", "<b>Tahsil: field collections for receivables, offline on a phone</b> - A collector's app for receivables with a summary screen for the manager, on one Postgres database. The day's route is ordered by how late the money is and how much of it there is; the payment is recorded at the counter with a photo of the receipt and the GPS point, and the receipt can be shared before the rep leaves the shop. It opens from the home screen, keeps working with no signal and syncs in the background (Python, FastAPI, PostgreSQL, PWA). tahsil-nine.vercel.app"),
            ("ul", [
                "A retry cannot collect twice: every payment carries an id the phone generates once, the database has a unique index on it, and a repeated request is answered with the existing row.",
                "The route is a rule, not a habit: the aging bucket decides the order, the amount orders inside the bucket, and a test pins it.",
                "The money moves in one transaction: the payment row and the invoice's new paid balance are written together, so the balance can never disagree with the receipts.",
            ]),
            ("p", "<span style=\"font-size:9pt\">Scope: an installable web app, not a native iOS or Android build. No SMS to customers, no accounting-package integration, one wholesaler's book per deployment. Test count, coverage and measured latency: tahsil-nine.vercel.app/status</span>"),
        ]},
        EDU, CERTS, LANGS,
    ],
}

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "cv")
TMP = tempfile.mkdtemp(prefix="cvbuild-")
os.makedirs(OUT, exist_ok=True)
for cv in (ACCOUNTING, DATA, WEB, ECOMMERCE, APPS):
    html_path = os.path.join(TMP, cv["file"] + ".html")
    pdf_path = os.path.join(OUT, cv["file"] + ".pdf")
    open(html_path, "w", encoding="utf-8").write(render(cv))
    subprocess.run(["google-chrome", "--headless", "--no-sandbox", "--disable-gpu",
                    "--no-pdf-header-footer", "--print-to-pdf=" + pdf_path,
                    "file://" + html_path], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(pdf_path, os.path.getsize(pdf_path))
