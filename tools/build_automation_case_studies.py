"""Build the three case-study pages for the automation projects, in the site's style."""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "case-studies")

TEMPLATE = """<!doctype html>
<html lang="en" dir="ltr">
<head><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230f766e'/%3E%3Ctext x='16' y='22' font-size='17' font-family='Arial' font-weight='700' text-anchor='middle' fill='white'%3EM%3C/text%3E%3C/svg%3E">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | Moamen Altanahy</title>
<meta name="description" content="{description}">
<meta property="og:type" content="article">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="https://moamen-altanahy.github.io/case-studies/{slug}.html">
<meta name="theme-color" content="#0f766e">
<style>
:root{{--ink:#1f2a30;--mut:#52636d;--line:#dbe3e6;--brand:#0f766e;--bg:#f6f8f9}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif;line-height:1.65}}
.wrap{{max-width:820px;margin:0 auto;padding:28px 20px 60px}}
header.top{{background:var(--brand);color:#fff;padding:26px 20px}}
header.top .in{{max-width:820px;margin:0 auto}}
header.top .kick{{margin:0 0 6px;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;opacity:.85}}
header.top h1{{margin:0 0 10px;font-size:1.6rem;line-height:1.25}}
header.top .links{{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}}
header.top .links a{{display:inline-block;padding:7px 12px;border-radius:9px;border:1px solid rgba(255,255,255,.6);color:#fff;text-decoration:none;font-size:.86rem}}
header.top .links a.primary{{background:#fff;color:var(--brand);border-color:#fff}}
article{{background:#fff;border:1px solid var(--line);border-radius:14px;padding:26px 24px;margin-top:22px}}
article h2{{margin:26px 0 8px;font-size:1.15rem}}
article h2:first-of-type{{margin-top:6px}}
article p{{margin:0 0 12px}}
article ul{{margin:0 0 14px;padding-inline-start:22px}}
article li{{margin:0 0 6px}}
article a{{color:var(--brand)}}
article code{{background:#eef4f4;padding:1px 5px;border-radius:5px;font-size:.92em}}
article table{{width:100%;border-collapse:collapse;margin:0 0 16px;font-size:.92rem}}
article th,article td{{border:1px solid var(--line);padding:7px 9px;text-align:start;vertical-align:top}}
article th{{background:#f2f7f7}}
article hr{{border:0;border-top:1px solid var(--line);margin:26px 0}}
.ar-block{{direction:rtl;text-align:right}}
footer.note{{max-width:820px;margin:18px auto 40px;padding:0 20px;color:var(--mut);font-size:.86rem}}
footer.note a{{color:var(--brand)}}
@media (max-width:640px){{article{{padding:20px 16px}}header.top h1{{font-size:1.3rem}}}}
</style>
</head>
<body>
<header class="top">
  <div class="in">
    <p class="kick">Case study</p>
    <h1>{title}</h1>
    <div class="links">
      <a class="primary" href="{app}" rel="noopener">Open the live app</a>
      <a href="{app}/api/status" rel="noopener">Status page</a>
      <a href="{app}/docs" rel="noopener">API docs</a>
      <a href="{repo}" rel="noopener">Code on GitHub</a>
      <a href="../#projects">All projects</a>
      <a href="../#contact">Contact</a>
    </div>
  </div>
</header>
<div class="wrap">
<article>
{body}
</article>
<footer class="note"><p>Built by Moamen Altanahy · <a href="https://moamen-altanahy.github.io/">Portfolio</a> · <a href="{repo}">Code</a> · <a href="../#contact">Contact</a></p></footer>
</div>
</body>
</html>
"""

FATOURA_BODY = """
<p>Every small trading company has this job: supplier invoices arrive as PDFs in an inbox, somebody retypes the important numbers into a spreadsheet, and later somebody retypes the spreadsheet into the accounting program. Two hand-typed copies of the same document, and nothing that notices when they disagree.</p>
<p>Fatoura takes the email itself as the input. One invoice goes in; a checked row in the sheet and one balanced journal entry come out; anything the pipeline could not accept is written down with its reason instead of being quietly skipped.</p>

<h2>What happens to one email</h2>
<table>
<tr><th>Step</th><th>What it does</th></tr>
<tr><td>1. Read</td><td>Splits the <code>.eml</code>, reads the body and every PDF or text attachment.</td></tr>
<tr><td>2. Parse</td><td>Pulls the vendor, tax id, invoice number, date, currency, line items, subtotal, VAT rate and total. A field that is not on the document stays empty; it is never filled with a guess.</td></tr>
<tr><td>3. Check</td><td>Seven checks: fields present, arithmetic, line items against the net, VAT rate, known vendor, duplicate, date not in the future. Each one reports pass or fail with the numbers it used.</td></tr>
<tr><td>4. Write the sheet</td><td>One row per invoice, in the shape a spreadsheet expects, downloadable as CSV for Excel or Google Sheets.</td></tr>
<tr><td>5. Post</td><td>One journal entry, three lines: expense debit, VAT input debit, accounts payable credit. The trial balance must come out level.</td></tr>
</table>

<h2>Four decisions that make it useful rather than a demo</h2>
<p><strong>The duplicate check is a fingerprint, not a comparison.</strong> The first version compared vendor names as they were printed, so a resend with a trailing space in the vendor name passed as a new invoice. Duplicates are now a hash of the normalised vendor and invoice number, unique in the database, so a resend cannot post twice even if two emails arrive at the same moment.</p>
<p><strong>An invoice that does not add up is held, not posted.</strong> Net plus VAT must equal the total. When it does not, the row is written to the sheet with the status held, the arithmetic is shown with both sides, and no journal entry exists. Posting a document whose own numbers disagree is how a ledger stops being trusted.</p>
<p><strong>The VAT rate is checked against 14%, not assumed.</strong> Egyptian standard VAT is 14%; an invoice charging 10% posts, but it is flagged so a person decides whether it is a different supply or a supplier error.</p>
<p><strong>An unknown vendor posts to general purchases and asks.</strong> Refusing the invoice would stop the books for a data problem. Instead it posts to <code>5000</code> with a flag, and the sheet shows which account it landed in.</p>

<h2>What broke while building it</h2>
<ul>
<li><code>1,274.00</code> parsed as one thousand two hundred and seventy four piastres rather than EGP 1,274.00. Money is now an integer of piastres everywhere, and the parser handles both <code>1,274.00</code> and <code>1.274.000</code>.</li>
<li>The ledger produced a zero-value VAT line for invoices with no VAT, which made the trial balance noisy. Zero lines are skipped.</li>
<li>The demo inbox seeded itself twice on the first request of a cold start. The seed now checks a marker row inside the same transaction that writes it.</li>
<li>The database path was read when the module was imported, so tests that switched database files kept writing to the first one. It is read per connection now.</li>
</ul>

<h2>The numbers</h2>
<table>
<tr><th>Measure</th><th>Value</th></tr>
<tr><td>Sample invoices</td><td>8 emails, 8 PDFs, all generated by the repo's own script</td></tr>
<tr><td>Invoices accepted</td><td>7 (one refused as a duplicate of an earlier email)</td></tr>
<tr><td>Held instead of posted</td><td>1, arithmetic that does not add up</td></tr>
<tr><td>Exceptions raised</td><td>5, each with the numbers behind it</td></tr>
<tr><td>Automated tests</td><td>40, on SQLite in CI and on a real PostgreSQL</td></tr>
<tr><td>Trial balance</td><td>Debits = credits after every posting, asserted by the tests</td></tr>
</table>

<h2>What it is not</h2>
<ul>
<li>Not a full accounting system: no period close, no bank reconciliation, no multi-currency, no tax filing.</li>
<li>The inbox side is an adapter: an IMAP poller or any mail provider's webhook posting to <code>/api/ingest/upload</code>. The live demo replays stored <code>.eml</code> files, so no real mailbox is connected.</li>
<li>Text-based PDFs only. A scanned invoice would need OCR, which is not in this version.</li>
<li>The vendors, invoices and amounts are invented. No client data is used anywhere.</li>
</ul>

<hr>
<div class="ar-block">
<h2>بالعربي</h2>
<p>كل شركة صغيرة عندها نفس الشغل: فواتير الموردين بتيجي PDF على الإيميل، حد بيكتب أرقامها في شيت، وبعدين حد تاني بيكتب الشيت في برنامج المحاسبة. نسختين مكتوبين بإيد من نفس المستند، ومفيش حاجة بتلاحظ لو الاتنين مختلفين.</p>
<p>«فاتورة» بتاخد الإيميل نفسه كمدخل. فاتورة واحدة تدخل، ويطلع منها صف مراجَع في الشيت وقيد واحد متوازن في الدفتر، وأي حاجة المسار مش قادر يقبلها بتتكتب بسببها بدل ما تتخطى في صمت.</p>
<p><strong>القرارت الأربعة:</strong> التكرار بيتكشف ببصمة من اسم المورد ورقم الفاتورة مش بمقارنة نص؛ والفاتورة اللي حسابها مش مظبوط بتتوقف ومبتترحّلش؛ ونسبة الضريبة بتتراجع على ١٤٪ ومش بتفترض؛ والمورد غير المسجل بيترحّل على حساب المشتريات العامة ومعاه تنبيه بدل ما الفاتورة تترفض وتوقف الدفاتر.</p>
<p><strong>اللي اتكسر وأنا ببنيها:</strong> الأرقام اللي فيها فاصلة الألف كانت بتتقرأ غلط، فبقى الفلوس كلها أعداد صحيحة بالقروش؛ وسطر ضريبة بقيمة صفر كان بيبوّظ ميزان المراجعة فبقى بيتخطى؛ وصندوق البريد التجريبي كان بيتزرع مرتين في أول طلب فبقى فيه علامة داخل نفس المعاملة؛ ومسار قاعدة البيانات كان بيتقرأ وقت التحميل فبقى بيتقرأ مع كل اتصال.</p>
<p><strong>الحدود:</strong> مش نظام محاسبة كامل (مفيش إقفال فترة ولا مطابقة بنك ولا عملات متعددة)، وجهة الوارد محوّل (IMAP أو ويب هوك) والديمو بيعيد تشغيل ملفات محفوظة، والـPDF لازم يكون نصي مش صورة ممسوحة، والموردين والفواتير والأرقام كلها متخيّلة.</p>
</div>
"""

WARED_BODY = """
<p>Freelance enquiries arrive in three places: a Telegram message, a WhatsApp message, and the little chat box on a website. All three are the same job — read the enquiry, decide what it is about, write it down somewhere it will not be lost, and answer it while the person is still paying attention. Done by hand, the third step is the one that slips.</p>

<h2>The shape of it</h2>
<table>
<tr><th>Step</th><th>What happens</th></tr>
<tr><td>1. Normalise</td><td>Three adapters read the documented payload of Telegram, the WhatsApp Cloud API and the web widget, and produce one record: channel, handle, name, text, reference.</td></tr>
<tr><td>2. Identify</td><td>The handle is the identity. A second message from the same handle updates the same lead — the unique index is on the normalised handle.</td></tr>
<tr><td>3. Classify</td><td>Language by script, service (accounting, ERP, web, data), intent (pricing, timeline, spam, general), and a budget only when a number carries a currency.</td></tr>
<tr><td>4. Score and stage</td><td>A named service is worth 30, a pricing question 20, a timeline 15, a budget 20, a second message 5. Service plus pricing or timeline means qualified.</td></tr>
<tr><td>5. Reply</td><td>Built from the real portfolio: the field he works in, two projects that can be opened right now, the portfolio and GitHub links, and one qualifying question.</td></tr>
<tr><td>6. Deliver</td><td>Telegram and WhatsApp send when a token is configured. Without one the reply is stored with the delivery state <code>queued_in_app</code> — never marked as sent.</td></tr>
</table>

<h2>Three decisions worth naming</h2>
<p><strong>Rules, not a model.</strong> Every classification is a keyword list, a ratio or a threshold in <code>app/classify.py</code>, and each one has a test that states the rule. A CRM that cannot explain why a lead scored 80 is a CRM nobody trusts.</p>
<p><strong>Delivery is never faked.</strong> The tempting demo shortcut is to print "sent" and move on. Here the delivery state is a column: <code>sent</code>, <code>send_failed</code> or <code>queued_in_app</code>, and the status page says which channels can actually send.</p>
<p><strong>A manual stage beats the machine.</strong> Once a lead is marked contacted, won or lost, a new incoming message updates the score and the last-seen time but does not drag the stage backwards. The person's judgement is the later information.</p>

<h2>What broke while building it</h2>
<ul>
<li>"I have 500 invoices a month" was read as a budget of 500. A number now counts as money only when it carries a currency or a <code>k</code> suffix, or is four digits or longer.</li>
<li>"I need a sales dashboard in Power BI" was classified as web work, because "dashboard" sat in the web list. Dashboards belong to the data list.</li>
<li>A returning visitor with no session id became three leads. The web adapter now refuses a message without a session.</li>
<li>A WhatsApp status callback (delivered/read receipts) arrived at the same endpoint as a message and crashed the handler. It is now recognised and refused with a clear reason.</li>
</ul>

<h2>The numbers</h2>
<table>
<tr><th>Measure</th><th>Value</th></tr>
<tr><td>Channels</td><td>3 adapters, one normalised record</td></tr>
<tr><td>Sample enquiries</td><td>6, across Telegram, WhatsApp and the web widget</td></tr>
<tr><td>Automated tests</td><td>33, on SQLite in CI and on a real PostgreSQL</td></tr>
<tr><td>Replies composed</td><td>Every lead answered automatically, in its own language</td></tr>
</table>

<h2>What it is not</h2>
<ul>
<li>Not a full CRM: no deals pipeline, no email sequences, no invoicing. Leads, messages, stages and an export.</li>
<li>Telegram and WhatsApp sending need a bot token and a verified WhatsApp Business number. The adapters are built and tested; the tokens are not configured.</li>
<li>Classification is rule-based. A message phrased unusually will land in needs_info rather than being guessed at.</li>
<li>The six sample enquiries are invented. The reply contains no price, no promise of availability and no client name.</li>
</ul>

<hr>
<div class="ar-block">
<h2>بالعربي</h2>
<p>استفسارات الشغل الحر بتوصل من تلات أماكن: رسالة تليجرام، ورسالة واتساب، والصندوق الصغير على الموقع. والتلاتة نفس الشغل: تقرا الاستفسار، وتحدد هو عن إيه، وتكتبه في مكان مش هيضيع، وتردّ عليه والشخص لسه مركز معاك. اللي بيتأخر عادة هو الخطوة التالتة.</p>
<p>«وارد» بياخد الرسالة زي ما هي، ويوحّدها، ويصنّفها، ويعمل أو يحدّث سجل عميل، ويكتب ردّ بنفس اللغة اللي الشخص كتب بيها.</p>
<p><strong>تلات قرارات:</strong> التصنيف قواعد مكتوبة مش موديل لغوي، وكل قاعدة ليها اختبار — عشان السجل يقدر يقول ليه العميل أخد التقييم ده. والتسليم مش بيتزيّف: من غير توكن بوت الحالة بتتسجل «في انتظار الإرسال جوه التطبيق» ومش بيقال إنه اتبعت. والمرحلة اليدوية بتغلب الآلة: لو العميل اتعلّم «تم التواصل» أو «كسبناه»، رسالة جديدة بتحدّث التقييم ومش بترجّع المرحلة لورا.</p>
<p><strong>اللي اتكسر:</strong> «عندي 500 فاتورة في الشهر» كان بيتقرا ميزانية 500، فبقى الرقم مايتحسبش فلوس غير لو معاه عملة أو لاحقة k أو أربع خانات على الأقل؛ و«داشبورد مبيعات في Power BI» كان بيتصنّف شغل ويب فنقلنا «داشبورد» لقائمة البيانات؛ والزائر اللي بيرجع كان بيتحول لتلات عملاء لما الـsession ناقص؛ وويب هوك واتساب كان بيستقبل إشعارات التسليم على نفس المسار فبقى يتعرف عليها ويترفض بسبب واضح.</p>
<p><strong>الحدود:</strong> مش CRM كامل (مفيش بايبلاين ولا حملات بريد ولا فواتير)، وإرسال تليجرام وواتساب محتاج توكن بوت ورقم أعمال موثّق، والاستفسارات الستة متخيّلة، والردّ مفيهوش سعر ولا وعد بمواعيد ولا اسم عميل.</p>
</div>
"""

SABAH_BODY = """
<p>A shop owner does not want a dashboard at nine in the evening. They want one message in the morning that says: this is what came in yesterday, this is what went out, and this is the thing you should look at before you open.</p>

<h2>What one report contains</h2>
<table>
<tr><th>Line</th><th>Where it comes from</th></tr>
<tr><td>Sales and invoice count</td><td>sum of the day's sales rows, in piastres</td></tr>
<tr><td>Expenses</td><td>sum of the day's expense rows</td></tr>
<tr><td>Net</td><td>sales minus expenses, not a stored figure</td></tr>
<tr><td>Deposited at the bank</td><td>the day's deposit rows</td></tr>
<tr><td>By channel, by branch</td><td>grouped from the same sales rows</td></tr>
<tr><td>Needs a look</td><td>the discrepancy rules below</td></tr>
</table>

<h2>The discrepancy rules</h2>
<ul>
<li><strong>Expense without a receipt.</strong> An expense row with no receipt attached. The message names the vendor and the amount, because "some expenses lack receipts" is not something anybody can act on.</li>
<li><strong>Duplicate expense.</strong> The same receipt number entered more than once, with how many times and for how much each time.</li>
<li><strong>Zero-value invoice.</strong> An invoice that reached the till at zero — either a refund recorded wrongly or a till mistake, and both need a person.</li>
<li><strong>Deposit short.</strong> The bank deposit for the day against the till total, with the gap. This is the one that matters most in a cash business.</li>
<li><strong>No sales at all.</strong> A trading day with no rows is reported as such rather than printed as a cheerful zero.</li>
</ul>

<h2>Three decisions</h2>
<p><strong>One row per date.</strong> Generating the report twice replaces the stored copy instead of adding a second one, so the archive cannot fill with two versions of the same morning. The unique index is on the date, and a test generates the same day twice to prove it.</p>
<p><strong>The delivery state is stored, not assumed.</strong> Every report carries <code>telegram</code>, <code>telegram_failed</code> or <code>archive</code>. Without a bot token the honest state is <code>archive</code>, and the page says exactly that.</p>
<p><strong>Both languages in one row.</strong> The Arabic and English versions are rendered at generation time and stored together, so what the archive shows is what was delivered — not a re-render that could drift from the message people received.</p>

<h2>What broke while building it</h2>
<ul>
<li>The first version computed the bank gap only when a deposit existed, so a missing deposit on a busy day looked like a clean day.</li>
<li>Duplicate detection keyed on vendor and amount caught two legitimate deliveries on the same day. It keys on the receipt number now.</li>
<li>A closed day (no rows) rendered as a cheerful "0.00" with no explanation. It is now an explicit no_sales finding.</li>
<li>The report date defaulted to the server's date, which is UTC; in Cairo that meant the morning message could describe the wrong day. The job takes the previous day explicitly.</li>
</ul>

<h2>The numbers</h2>
<table>
<tr><th>Measure</th><th>Value</th></tr>
<tr><td>Trading data</td><td>1,109 invoices over 29 trading days, 2 branches, 3 channels</td></tr>
<tr><td>Planted problems</td><td>4, all found by the rules</td></tr>
<tr><td>Reports in the archive</td><td>7, each with its delivery state</td></tr>
<tr><td>Automated tests</td><td>19, on SQLite in CI and on a real PostgreSQL</td></tr>
</table>

<h2>What it is not</h2>
<ul>
<li>Not a bookkeeping system: it reads sales, expense and deposit rows, and does not post journals. Fatoura, its sibling project, does the posting.</li>
<li>Telegram delivery needs a bot token and a chat id. Until then the report lands in the archive, and the state says so.</li>
<li>The trading data is generated from a fixed seed for one invented company; no client books are involved.</li>
</ul>

<hr>
<div class="ar-block">
<h2>بالعربي</h2>
<p>صاحب محل مش عايز داشبورد الساعة تسعة بالليل. عايز رسالة واحدة الصبح بتقول: ده اللي دخل إمبارح، وده اللي خرج، وده الحاجة اللي تستاهل تبص عليها قبل ما تفتح.</p>
<p>«صباح» بيبني الرسالة دي من صفوف التداول نفسها، وبيخزنها بحالة التسليم، وبيحتفظ بأرشيف عشان أي صباح يتقرا تاني.</p>
<p><strong>قواعد الفروق:</strong> مصروف من غير إيصال (بالاسم والمبلغ)، ونفس الإيصال متسجل أكتر من مرة، وفاتورة وصلت الخزنة بقيمة صفر، وإيداع البنك ناقص عن الخزنة والفرق مكتوب، ويوم مفيهوش مبيعات بيتقال عليه كده بدل ما يتطبع صفر مبسوط.</p>
<p><strong>تلات قرارات:</strong> صف واحد لكل تاريخ — لو ولّدت التقرير مرتين بيتستبدل مش بيتضاف، وفيه فهرس فريد على التاريخ واختبار بيثبت ده. وحالة التسليم متخزنة مش مفترضة: telegram أو telegram_failed أو archive. والنسختين العربي والإنجليزي بيتولّدوا ويتخزنوا مع بعض، فاللي في الأرشيف هو اللي اتسلّم فعلًا.</p>
<p><strong>اللي اتكسر:</strong> الفرق البنكي كان بيتحسب بس لو فيه إيداع؛ وكشف التكرار كان بالمورد والمبلغ فكان بيمسك تسليمين حقيقيين فبقى بالإيصال؛ واليوم المقفول كان بيتطبع صفر من غير تفسير؛ والتاريخ كان بياخد تاريخ السيرفر UTC فبقى الوظيفة تاخد «إمبارح» صراحة.</p>
<p><strong>الحدود:</strong> مش نظام محاسبة (بيقرا صفوف مبيعات ومصروفات وإيداعات ومش بيرحّل قيود)، وتسليم تليجرام محتاج توكن بوت ومعرّف محادثة، والبيانات مولّدة لبذرة ثابتة لشركة متخيّلة.</p>
</div>
"""

PAGES = [
    {
        "slug": "accounting-fatoura",
        "title": "Fatoura: an invoice inbox that posts itself",
        "description": "How an invoice email becomes a sheet row and a double-entry journal: the duplicate fingerprint, why an invoice that does not add up is held, the VAT check, and the four bugs found while building it.",
        "app": "https://fatoura-invoices.vercel.app",
        "repo": "https://github.com/moamen-altanahy/invoice-to-ledger",
        "body": FATOURA_BODY,
    },
    {
        "slug": "app-wared-crm",
        "title": "Wared: a chat enquiry becomes a CRM record",
        "description": "Three channel adapters, one normalised lead, rules that classify and score it, an automatic reply built from the real portfolio, and a delivery state that is never faked.",
        "app": "https://wared-crm.vercel.app",
        "repo": "https://github.com/moamen-altanahy/wared-chat-crm",
        "body": WARED_BODY,
    },
    {
        "slug": "accounting-sabah",
        "title": "Sabah: the morning report that writes itself",
        "description": "How a daily report is built from the trading rows: sales, expenses, net, the bank deposit, and the four kinds of discrepancy named before anyone asks.",
        "app": "https://sabah-daily-report.vercel.app",
        "repo": "https://github.com/moamen-altanahy/sabah-daily-report",
        "body": SABAH_BODY,
    },
]


def main():
    os.makedirs(OUT, exist_ok=True)
    for page in PAGES:
        html = TEMPLATE.format(**page)
        path = os.path.join(OUT, page["slug"] + ".html")
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(html)
        print("wrote", path, len(html))


if __name__ == "__main__":
    main()
