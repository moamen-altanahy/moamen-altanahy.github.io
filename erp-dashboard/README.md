# ERP Analysis — لوحة تحليل ERP تفاعلية

**Live demo:** https://moamen-altanahy.github.io/erp-dashboard/ *(placeholder until published)*
**ERP system:** https://erp-accounting-two.vercel.app
**ERP source code:** https://github.com/moamen-altanahy/erp-sales-purchasing-accounting

لوحة تحليل تفاعلية ببيانات حية من نظام ERP كامل (مبيعات ومشتريات ومخزون ومحاسبة وتقارير وتحليل بيانات)، بشكل شجرة تفرّع متحركة: دائرة KPI مركزية، كروت زجاجية متصلة بخطوط، ولوحة تفاصيل فيها رسم اتجاه ورؤى محسوبة من البيانات نفسها. عربي RTL وإنجليزي LTR بزر واحد.

An interactive analytics dashboard fed by live data from a full ERP system (sales, purchasing, inventory, accounting, reports and data analytics), rendered as an animated branching tree: a central KPI circle, glass cards joined by connectors, and a detail panel with a trend chart and insights computed from the data itself. Arabic RTL and English LTR with one toggle.

![Desktop](screenshots/desktop.png)
![Mobile](screenshots/mobile.png)

## الوحدات المغطاة — Modules covered

نفس وحدات قائمة ERP بالضبط، مجمعة في ١٠ تبويبات:

| تبويب التطبيق | وحدات ERP |
|---|---|
| نظرة عامة | لوحة التحكم |
| الربح | قائمة الربح على الفئات والأصناف |
| المبيعات | فواتير المبيعات + مرتجعات المبيعات |
| المشتريات | فواتير الشراء + الموردون |
| المخزون | الأصناف + المخزون والحركات |
| العملاء | العملاء (+ شرائح RFM وحدود الائتمان) |
| التحصيلات | التحصيلات وسندات القبض وأعمار الذمم |
| المحاسبة | دليل الحسابات + القيود اليومية + التقارير المالية (ميزانية، قائمة دخل، تدفق نقدي) |
| تحليل البيانات | ABC + RFM + جودة البيانات + توقع مبيعات وتدفق نقدي + هامش حقيقي |
| حالة النظام | اختبارات وتغطية وأداء ونسخ احتياطي وأمان وصحة حية |

The exact ERP sidebar modules, grouped into 10 tabs: Overview (dashboard), Profit, Sales (sales invoices + sales returns), Purchasing (purchase invoices + suppliers), Inventory (items + stock movements), Customers (with RFM segments and credit limits), Collections (receipts and receivables aging), Accounting (chart of accounts + journal entries + financial reports: balance sheet, income statement, cash flow), Data analytics (ABC, RFM, data quality, sales/cash-flow forecasts, true margin), and System status (tests, coverage, performance, backup restore, security, live health).

## صدق الأرقام — Honest numbers

- كل رقم معروض جاي من ERP API الحي وقت فتح الصفحة، مع وقت الجلب والمصدر في أسفل الصفحة.
- ERP ما فيهوش بيانات أهداف (targets)، فمفيش أهداف مخترعة: كل نسبة معروضة هي هامش أو حصة حقيقية ومكتوب هي حصة من إيه.
- لو وحدة فشل جلبها بتظهر "غير متاحة" بدل أرقام بديلة، ولو وحدة فاضية فعليًا (زي مرتجعات المبيعات حاليًا) بتظهر فاضية بصفر حقيقي.
- التوقعات معروضة كتوقعات إحصائية بنطاق وهامش خطأ، مش أرقام مسجلة.
- الشركة المعروضة شركة تجريبية (شركة النيل للتجارة) ببيانات حية من النظام المنشور.

- Every figure comes from the live ERP API at page-open time, with fetch time and source shown in the footer.
- The ERP has no target data, so no targets are invented: every percentage is a real margin or share, labeled with what it is a share of.
- If a module fails to load it shows as unavailable instead of substitute numbers; if a module is genuinely empty (sales returns today) it shows a real zero.
- Forecasts are shown as statistical forecasts with a range and error margin, not recorded numbers.
- The company shown is the ERP's demo company (Nile Trading Co.) with live data from the deployed system.

## التشغيل محليًا — Run locally

مفيش خطوة بناء. أي سيرفر ستاتيك يكفي (الملفات ES modules فمحتاجة http مش file://):

No build step. Any static server works (ES modules need http, not file://):

```bash
cd erp-dashboard-live
python3 -m http.server 8000
# open http://localhost:8000
```

أو انشر المجلد زي ما هو على GitHub Pages. Or publish the folder as-is on GitHub Pages.

## البيانات والمصادقة — Data & auth

الصفحة بتجلب البيانات من المتصفح مباشرة من `https://erp-accounting-two.vercel.app` (CORS مفتوح `Access-Control-Allow-Origin: *` واتحقق منه بطلب preflight من أصل github.io).

تسجيل الدخول بيستخدم حساب **demo viewer للقراءة فقط** اللي صفحة دخول ERP نفسها بتعرضه جاهزًا لأي زائر عشان يجرب الشركة التجريبية. الحساب ده ما يقدرش يكتب أي حاجة، ومفيش أي بيانات اعتماد إدارية في المشروع. التوكن بيعيش في ذاكرة الصفحة بس.

The page fetches data directly in the browser from `https://erp-accounting-two.vercel.app` (CORS is open, `Access-Control-Allow-Origin: *`, verified with a preflight from the github.io origin).

Login uses the **read-only demo viewer** account that the ERP login page itself prefills for any visitor to explore the demo company. That account cannot write anything, and there are no admin credentials in this project. The token lives only in page memory.

أرقام تليفونات وإيميلات وعناوين العملاء والموردين بتتشال في طبقة البيانات ومش بتوصل للواجهة أبدًا، وكمان اسم مضيف قاعدة البيانات من فحص الصحة.

Customer/supplier phone, email, address and tax numbers are stripped in the data layer and never reach the UI; so is the database host from the health check.

### Endpoints used

Core (page fails honestly if these fail):
`POST /api/auth/login`, `GET /api/analytics/overview`, `GET /api/analytics/breakdown` (category/product/customer), `GET /api/analytics/collections`, `GET /api/invoices`, `GET /api/products`

Modules (each shows unavailable if it fails):
`GET /api/reports/dashboard`, `/api/reports/sales-summary`, `/api/reports/profit-loss`,
`/api/analytics/purchases`, `/api/purchases`, `/api/suppliers`, `/api/purchases/payments`,
`/api/payments`, `/api/returns`, `/api/customers`,
`/api/analytics/inventory`, `/api/inventory/movements`,
`/api/accounting/accounts`, `/api/accounting/entries`, `/api/accounting/balance-sheet`, `/api/accounting/cash-flow`,
`/api/analytics/abc`, `/api/analytics/rfm`, `/api/analytics/quality`, `/api/analytics/margin`,
`/api/analytics/trends`, `/api/analytics/forecast/sales`, `/api/analytics/forecast/cashflow`,
`/api/status`, `/api/health`

الفترة (٣٠/٩٠/١٨٠ يوم/السنة) بتتبعت كـ`from`/`to` بتوقيت القاهرة للـendpoints اللي بتدعمها؛ وحدات اللقطة (مخزون، ميزانية، حالة نظام) بتعرض حالتها الحالية.

The period selector (30/90/180 days/year) is sent as Cairo-time `from`/`to` to endpoints that support it; snapshot modules (inventory, balance sheet, system status) show their current state.

## المعمارية — Architecture

```
index.html          shell + meta/OG
css/styles.css      deep teal-black stage, gold pills, glass cards, animations
js/api.js           live ERP fetch + normalization (strips PII), no fallback data
js/model.js         profit/customers/collections tree + detail model, formatting
js/modules.js       overview/sales/purchasing/inventory/accounting/analytics/system
js/i18n.js          Arabic -> English dictionary + sentence templates
js/app.js           rendering, state, connectors, search, replay, language toggle
screenshots/        desktop + mobile captures
```

- Vanilla JS ES modules, no framework, no build step, no dependencies (Cairo font from Google Fonts).
- اللغة بتتحفظ في `localStorage` (`erp-dashboard-lang`)؛ العربي الافتراضي RTL والإنجليزي LTR، والأسماء الخاصة (عملاء/أصناف/موردون) بتفضل زي ما هي مسجلة في ERP.
- Language persists in `localStorage` (`erp-dashboard-lang`); Arabic RTL is the default, English is LTR, and proper names (customers/items/suppliers) stay exactly as stored in the ERP.
- الأرقام الدقيقة بتظهر فورًا؛ العد التصاعدي بيشتغل بس مع زر إعادة الحركة.
- Exact figures render immediately; count-up runs only on Replay.

## أرقام متحققة وقت البناء — Verified figures at build time

آخر ٩٠ يوم (٢٠٢٦-١٠-٠٢ ← ٢٠٢٦-١٢-٣٠) من الـAPI الحي: إيراد 84,315 ج.م، ربح 33,660 ج.م، هامش 39.92%، مستحقات متأخرة 54,392.82 ج.م، مشتريات 133,291.36 ج.م (بدون ضريبة)، قيمة مخزون 1,472,241.79 ج.م، إجمالي أصول 1,482,586.16 ج.م والميزانية متوازنة، 88 قيد يومية، 22 حساب، جودة بيانات 97/100، و245/245 اختبار ناجح. الأرقام دي بتتغير مع بيانات ERP الحية.

Last 90 days (2026-10-02 → 2026-12-30) from the live API: revenue EGP 84,315, profit EGP 33,660, margin 39.92%, overdue receivables EGP 54,392.82, purchases EGP 133,291.36 (excl. VAT), stock value EGP 1,472,241.79, total assets EGP 1,482,586.16 with a balanced balance sheet, 88 journal entries, 22 accounts, data quality 97/100, and 245/245 tests passing. These figures move with the live ERP data.

— مؤمن الطناحي · Moamen Altanahy
