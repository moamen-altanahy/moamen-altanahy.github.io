import json, os, subprocess, sys, tempfile

CSS = """
@page { size: A4; margin: 14.5mm 15mm 12mm 15mm; }
* { box-sizing: border-box; }
body { font-family: Arial, "Liberation Sans", Helvetica, sans-serif; font-size: 10pt; line-height: 1.28; color: #000; margin: 0; }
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


import re as _re
URL_RE = _re.compile(r"(?<![\w/.-])((?:https?://)?(?:[A-Za-z0-9-]+\.)+(?:com|io|app|dev|org|net|ai|co)(?:/[A-Za-z0-9\-._~%!$&'()*+,;=:@/?#\[\]]*)?)")

def linkify(html):
    """Keep every URL on one line: never let the renderer break a link in half."""
    def mark(m):
        return '<span class="u">%s</span>' % m.group(1)
    return URL_RE.sub(mark, html)

def render(cv):
    h = []
    h.append("<!doctype html><html><head><meta charset='utf-8'><title>%s</title><style>%s</style></head><body>" % (cv["title"], CSS))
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

SHARED_EXP = {
    "heading": "Experience",
    "blocks": [
        ("p", "<b>Freelance Data-Cleaning Project, eGig Client</b> - Remote, Nov 2026"),
        ("ul", [
            "Rebuilt three image-based tables as a clean Excel workbook with formula totals; delivered a PDF and an editable file before the deadline.",
            "Flagged one figure that did not match the source instead of changing it.",
        ]),
        ("p", "<b>Research Volunteer, United Animal Rescue of Canada</b> - Remote, Dec 2026"),
        ("ul", [
            "Checked 15 Alberta animal-rescue organisations against the Canada Revenue Agency registry and recorded service area, contacts, funding and a dated source link for each.",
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
LANGS = {
    "heading": "Languages",
    "blocks": [("p", "Arabic - native | English - Professional working proficiency | French - upper-intermediate")],
}
CONTACT = ["+20 103 473 1274 | moamen2006computer@gmail.com",
           "linkedin.com/in/moamen-altanahy-383903421 | moamen-altanahy.github.io | github.com/moamen-altanahy"]

ACCOUNTING = {
    "file": "Moamen_Altanahy_CV_accounting",
    "title": "Moamen Altanahy - Accountant and Bookkeeper CV",
    "subtitle": "Accountant &amp; Bookkeeper | Remote, available immediately",
    "contact": CONTACT,
    "sections": [
        {"heading": "Summary", "blocks": [("p", "Accountant and bookkeeper with about two and a half years of hands-on project work in accounting and bookkeeping, and two years with Excel, QuickBooks, SAP and SQL. Business information systems background, pairing accounting with the systems behind it, plus 30+ accounting, finance and SAP certificates, including 16 SAP Learning courses. Posts double-entry journals, reconciles bank and card accounts, and builds trial balances, financial statements, AP/AR aging and budget-vs-actual reports across 22 live projects.")]},
        {"heading": "Skills", "blocks": [
            ("pt", "<b>Accounting:</b> Bookkeeping, General Ledger, Double-Entry, Journal Entries, Trial Balance, Financial Statements (Profit and Loss, Balance Sheet, Cash Flow), Financial Analysis, Variance Reporting, Bank Reconciliation"),
            ("pt", "<b>Reporting and Compliance:</b> Accounts Payable (AP), Accounts Receivable (AR), AP/AR Aging, Month-End Close, VAT, Tax Compliance, Budget vs Actual"),
            ("p", "<b>Tools:</b> Microsoft Excel (Pivot Tables, SUMIFS, Lookups, Dashboards), QuickBooks, SAP ERP (Payables, Receivables, Closing), SQL, Python"),
        ]},
        SHARED_EXP,
        {"heading": "Projects", "blocks": [
            ("pt", "<b>ERP: Sales, Purchasing and Accounting</b> - Multi-company ERP with sales and purchase invoices, returns, stock at moving-average cost, payments, double-entry journals with trial balance, balance sheet and cash flow, and role permissions (NestJS, PostgreSQL, React). erp-accounting-two.vercel.app"),
            ("pt", "<b>VAT Invoicing and Receivables Aging</b> - 14% VAT on the invoice subtotal, gapless invoice numbers, partial payments, Arabic PDF invoices and aging buckets at any date (React, Node.js, PostgreSQL). vat-invoicing.vercel.app"),
            ("pt", "<b>Hisabati Pro</b> - Arabic accounting app: sales and purchase invoices, 14% VAT, partial payments, overdue alerts, ledger and financial reports. hisabati-pro.vercel.app"),
            ("pt", "<b>Small-Store Accounting System</b> - Double-entry journal with per-entry balance checks, trial balance, income statement and balance sheet for any date (Python, FastAPI, PostgreSQL). daftar-murex-xi.vercel.app"),
            ("pt", "<b>Budget vs Actual</b> - Six months of budget against actuals with materiality flags and the largest adverse variances. nyc-variance.vercel.app"),
            ("pt", "<b>Receivables Aging and Collection Priorities</b> - Aging buckets, outstanding balances, DSO and a ranked list of customers to call first. receivables-aging.vercel.app"),
            ("p", "<b>Dukkan</b> - Arabic grocery-store system: double-entry ledger, checkout with stock validation, returns, reports and CSV export (Python, SQLite). dukkan-tan.vercel.app"),
        ]},
        EDU, CERTS, LANGS,
    ],
}

DATA = {
    "file": "Moamen_Altanahy_CV_data_analysis",
    "title": "Moamen Altanahy - Data Analyst CV",
    "subtitle": "Data Analyst | Remote, available immediately",
    "contact": CONTACT,
    "sections": [
        {"heading": "Summary", "blocks": [("p", "Data analyst with about two and a half years of hands-on project work in data analysis, and two years with SQL, Python, Excel and Power BI. Business information systems background, plus 50+ certificates in data science, analytics, Python and SQL, including Power BI, Tableau and Cognos. Writes SQL against PostgreSQL and SQLite, and builds dashboards, KPI reports and churn models across 22 live projects.")]},
        {"heading": "Technical Skills", "blocks": [
            ("pt", "<b>Data:</b> SQL (joins, CTEs, window functions), Python (pandas, matplotlib, scikit-learn), PostgreSQL, SQLite, Statistics, Data Cleaning, Feature Engineering"),
            ("pt", "<b>Reporting and Visualization:</b> Power BI, Tableau, IBM Cognos Analytics, Business Intelligence, Data Visualization, Data Storytelling, KPI Reporting, RFM Segmentation, Dashboards"),
            ("p", "<b>Tools:</b> Microsoft Excel (Pivot Tables, SUMIFS, Lookups, Dashboards)"),
        ]},
        SHARED_EXP,
        {"heading": "Projects", "blocks": [
            ("pt", "<b>Olist Marketplace Sales Dashboard</b> - Sales dashboard on 97,910 real orders: revenue, states, late deliveries and payments, with filters that recompute every figure (Python, FastAPI). olist-marketplace-sales-dashboard.vercel.app"),
            ("pt", "<b>E-commerce Sales Analysis (Online Retail II)</b> - Cleans two years of public transaction data and answers what sells, where, who comes back and which customers matter most (pandas, FastAPI). online-retail-sales-analysis-nine.vercel.app"),
            ("pt", "<b>Customer Churn Analysis (Telco)</b> - Churn classifier on IBM's public Telco data with a leakage audit, a baseline, model comparison and a cost-based threshold (scikit-learn, FastAPI). telco-churn-prediction-gules.vercel.app"),
            ("pt", "<b>Branch Sales vs Target</b> - One-page monthly review showing which branch is under target and which category drags it down (pandas, FastAPI). branch-sales-vs-target.vercel.app"),
            ("pt", "<b>Coach Analyzer</b> - Premier League manager data scraped from a public source, stored in SQLite, analysed with pandas and served by an API with charts (pandas, SQLite, Node.js). coach-analyzer.vercel.app"),
            ("pt", "<b>Noor Store Sales Analysis</b> - A year of store orders cleaned into KPIs, charts and recommendations, delivered as a report, an Excel workbook and a dashboard (pandas, FastAPI). noor-sales-analysis.vercel.app"),
            ("p", "<b>Receivables Aging and Collection Priorities</b> - Aging buckets, outstanding balances, DSO and a ranked list of customers to call first (SQL, PostgreSQL). receivables-aging.vercel.app"),
        ]},
        EDU, CERTS, LANGS,
    ],
}

WEB = {
    "file": "Moamen_Altanahy_CV_web_development",
    "title": "Moamen Altanahy - Web Developer CV",
    "subtitle": "Web Developer | Remote, available immediately",
    "contact": CONTACT,
    "sections": [
        {"heading": "Summary", "blocks": [("p", "Web developer with about two and a half years of hands-on project work in web development, and two years with HTML, CSS, JavaScript, Python and SQL. Business information systems background, plus 50+ certificates in web development, Python, SQL, containers and Git, including HTML, CSS and JavaScript essentials, and a proctored Saylor CS302 Software Engineering certificate (89%). Builds REST APIs and database-backed systems with Django, FastAPI, Express and NestJS.")]},
        {"heading": "Technical Skills", "blocks": [
            ("pt", "<b>Languages:</b> Python, JavaScript (ES6+), TypeScript, HTML5, CSS3, SQL"),
            ("pt", "<b>Frontend:</b> React, Next.js, JavaScript (ES6+), TypeScript, HTML5, CSS3"),
            ("pt", "<b>Backend:</b> Node.js, Express, NestJS, Django, Django REST Framework, FastAPI, REST APIs, JWT"),
            ("pt", "<b>Databases:</b> PostgreSQL, SQL"),
            ("p", "<b>Tools and Testing:</b> Git, GitHub, Docker, Automated Testing"),
        ]},
        SHARED_EXP,
        {"heading": "Projects", "blocks": [
            ("pt", "<b>ERP: Sales, Purchasing and Accounting</b> - Multi-company ERP with sales and purchase invoices, returns, stock at moving-average cost, double-entry journals with trial balance, balance sheet and cash flow, and role permissions (NestJS, React, PostgreSQL). Live test and coverage figures: erp-accounting-two.vercel.app/status"),
            ("pt", "<b>Orders and Bookings API</b> - Django REST API with JWT roles, a fixed order status flow, notifications, per-user rate limits (Django, PostgreSQL, Docker). Live test and coverage figures: django-orders-bookings-api.vercel.app/status"),
            ("pt", "<b>VAT Invoicing</b> - React front end on a Node/Express and PostgreSQL API: 14% VAT, gapless invoice numbers, partial payments and Arabic PDF invoices. vat-invoicing.vercel.app"),
            ("pt", "<b>Bazaar El-Nil Online Store</b> - Full purchase journey: catalog with variants and stock, saved cart, discount codes, shipping zones, checkout and tracking. moamen-altanahy.github.io/bazaar-el-nil"),
            ("pt", "<b>Lamsa Salon Booking</b> - Booking slots generated from working hours and service length, double-booking prevention, edit and cancel. moamen-altanahy.github.io/lamsa-salon"),
            ("pt", "<b>Zaafaran Restaurant Ordering</b> - Arabic menu with a cart that totals automatically, opening hours that block ordering when closed, and a copy-ready order message. moamen-altanahy.github.io/zaafaran-restaurant"),
            ("p", "<b>Sakana Property Search</b> - Listings with combined filters, sorting, favourites and side-by-side comparison of up to three properties. moamen-altanahy.github.io/sakana-search"),
        ]},
        EDU, CERTS, LANGS,
    ],
}

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "cv")
TMP = tempfile.mkdtemp(prefix="cvbuild-")
os.makedirs(OUT, exist_ok=True)
for cv in (ACCOUNTING, DATA, WEB):
    html_path = os.path.join(TMP, cv["file"] + ".html")
    pdf_path = os.path.join(OUT, cv["file"] + ".pdf")
    open(html_path, "w", encoding="utf-8").write(render(cv))
    subprocess.run(["google-chrome", "--headless", "--no-sandbox", "--disable-gpu",
                    "--no-pdf-header-footer", "--print-to-pdf=" + pdf_path,
                    "file://" + html_path], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(pdf_path, os.path.getsize(pdf_path))
