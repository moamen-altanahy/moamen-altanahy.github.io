// Expanded ERP modules for the portfolio dashboard.
//
// Coverage checklist = the exact ERP sidebar: لوحة التحكم، العملاء،
// الموردون، الأصناف، فواتير المبيعات، فواتير الشراء، مرتجعات
// المبيعات، التحصيلات، المخزون والحركات، دليل الحسابات، القيود
// اليومية، التقارير المالية، تحليل البيانات، حالة النظام.
//
// Every node/detail below is built only from live API payloads
// (js/api.js). A module whose endpoint failed arrives as null and is
// shown as honestly unavailable; an empty module (e.g. sales returns)
// is shown empty. Source strings are Arabic; js/i18n.js translates
// the known vocabulary for English mode. Proper names (customers,
// products, suppliers) stay exactly as stored in the ERP.

import {
  fmt, money, pct, fmtDate, level1Nodes, buildDetail,
} from "./model.js";

const STATUS_AR = {
  posted: "مرحّلة",
  partially_paid: "مدفوعة جزئيًا",
  paid: "مدفوعة",
  draft: "مسودة",
  cancelled: "ملغاة",
};

const SOURCE_AR = {
  invoice_cogs: "تكلفة مبيعات",
  sales_invoice: "فاتورة مبيعات",
  payment: "تحصيل من عميل",
  purchase_invoice: "فاتورة شراء",
  supplier_payment: "سداد لمورد",
  journal_reversal: "عكس قيد",
  opening_stock: "رصيد افتتاحي للمخزون",
  manual: "قيد يدوي",
};

const METHOD_AR = { cash: "نقدي", bank: "بنكي", card: "بطاقة", transfer: "تحويل" };

function detail(partial) {
  return {
    title: "", subtitle: "", stats: [], sharePct: null, shareLabel: "",
    trendTitle: "", trendNote: "", trend: [], trendKind: "line",
    insights: [], listTitle: "", list: [], links: [],
    ...partial,
  };
}

function unavailableNode(id, label) {
  return {
    id, kind: "unavailable", label,
    sub: "البيانات غير متاحة حاليًا من ERP",
    value: 0, valueText: "—", pctValue: null, pctLabel: "",
    tone: "dim", drillable: false,
    detail: detail({
      title: label,
      subtitle: "وحدة من وحدات ERP",
      insights: ["تعذر جلب بيانات الوحدة دي من ERP دلوقتي، فمش هنعرض أرقام بديلة. جرّب زر التحديث."],
    }),
  };
}

function weeklyFromDaily(byDay, key = "sales") {
  const buckets = new Map();
  for (const d of byDay ?? []) {
    const date = new Date(`${String(d.date).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(date.getTime())) continue;
    const monday = new Date(date);
    monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    const k = monday.toISOString().slice(0, 10);
    buckets.set(k, (buckets.get(k) ?? 0) + (d[key] ?? 0));
  }
  return [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([k, value]) => {
      const d = new Date(`${k}T00:00:00`);
      return { label: `${d.getDate()}/${d.getMonth() + 1}`, value };
    });
}

function revenueTrend(data) {
  return weeklyFromDaily(data.series.map((p) => ({ date: p.date, sales: p.revenue })));
}

/* ================= نظرة عامة — لوحة التحكم ================= */

function overviewNodes(data) {
  const t = data.totals;
  const coll = data.collections;
  const nodes = [];

  nodes.push({
    id: "ov-profit", kind: "module", label: "المبيعات والربح",
    sub: `${t.invoiceCount} فاتورة · ${t.customerCount} عميل نشط في الفترة`,
    value: t.revenue, pctValue: t.marginPct, pctLabel: "هامش الربح",
    tone: "teal", drillable: true,
    children: level1Nodes(data, "profit"),
    detail: buildDetail(data, "profit", null),
  });

  if (data.purchases) {
    const top = data.purchases.bySupplier[0];
    nodes.push({
      id: "ov-purchasing", kind: "module", label: "المشتريات والموردون",
      sub: `${data.purchases.totals.invoices} فاتورة شراء · ${data.purchases.totals.suppliers} مورد`,
      value: data.purchases.totals.purchases,
      pctValue: top?.sharePct ?? null, pctLabel: "حصة أكبر مورد",
      tone: "orange", drillable: true,
      children: supplierNodes(data),
      detail: purchasingRootDetail(data),
    });
  } else nodes.push(unavailableNode("ov-purchasing", "المشتريات والموردون"));

  if (data.inventory) {
    const s = data.inventory.summary;
    nodes.push({
      id: "ov-inventory", kind: "module", label: "المخزون والأصناف",
      sub: `${s.items} صنف · ${s.belowReorder} تحت حد إعادة الطلب`,
      value: s.stockValue,
      pctValue: s.stockValue > 0 ? (s.slowValue / s.stockValue) * 100 : null,
      pctLabel: "حصة المخزون الراكد",
      tone: "teal", drillable: true,
      children: inventoryCategoryNodes(data),
      detail: inventoryRootDetail(data),
    });
  } else nodes.push(unavailableNode("ov-inventory", "المخزون والأصناف"));

  nodes.push({
    id: "ov-collections", kind: "module", label: "التحصيلات والذمم",
    sub: `${coll.overdueCount} فاتورة متأخرة · DSO ${fmt(coll.dso)} يوم`,
    value: coll.overdue,
    pctValue: coll.open > 0 ? (coll.overdue / coll.open) * 100 : null,
    pctLabel: "من المستحقات متأخر",
    tone: "orange", drillable: true,
    children: level1Nodes(data, "collections"),
    detail: collectionsRootDetail(data),
  });

  if (data.balanceSheet) {
    const bs = data.balanceSheet;
    const denom = bs.totalLiabilities + bs.totalEquity;
    nodes.push({
      id: "ov-accounting", kind: "module", label: "المحاسبة والقوائم",
      sub: bs.balanced ? "الميزانية متوازنة" : "الميزانية غير متوازنة",
      value: bs.totalAssets,
      pctValue: denom > 0 ? (bs.totalAssets / denom) * 100 : null,
      pctLabel: "توازن الميزانية",
      tone: "teal", drillable: true,
      children: accountingNodes(data),
      detail: accountingRootDetail(data),
    });
  } else nodes.push(unavailableNode("ov-accounting", "المحاسبة والقوائم"));

  if (data.quality) {
    nodes.push({
      id: "ov-analytics", kind: "module", label: "تحليل البيانات",
      sub: `${fmt(data.quality.summary.checkedRecords)} سجل تم فحصه · ${data.quality.summary.issues} مشكلة`,
      value: data.quality.summary.score,
      valueText: `${fmt(data.quality.summary.score)}/100`,
      pctValue: data.quality.summary.score, pctLabel: "درجة جودة البيانات",
      tone: "gold", drillable: true,
      children: analyticsNodes(data),
      detail: analyticsRootDetail(data),
    });
  } else nodes.push(unavailableNode("ov-analytics", "تحليل البيانات"));

  return nodes;
}

function overviewRootDetail(data) {
  const t = data.totals;
  const coll = data.collections;
  const rep = data.report;
  return detail({
    title: "نظرة عامة تنفيذية",
    subtitle: `${fmtDate(data.from)} ← ${fmtDate(data.to)} · شركة النيل للتجارة (بيانات تجريبية حية)`,
    sharePct: t.marginPct,
    shareLabel: "هامش الربح من الإيراد",
    stats: [
      { label: "الإيراد", value: money(t.revenue) },
      { label: "الربح", value: money(t.profit) },
      { label: "مستحقات متأخرة", value: money(coll.overdue) },
      { label: "المشتريات", value: data.purchases ? money(data.purchases.totals.purchases) : "—" },
      { label: "قيمة المخزون", value: data.inventory ? money(data.inventory.summary.stockValue) : "—" },
      { label: "إجمالي الأصول", value: data.balanceSheet ? money(data.balanceSheet.totalAssets) : "—" },
      { label: "مبيعات الشهر", value: rep ? money(rep.monthlySales) : "—" },
      { label: "عملاء نشطون (الشهر)", value: rep ? fmt(rep.activeCustomers) : "—" },
    ],
    trendTitle: "الإيراد أسبوع بأسبوع",
    trendNote: "الخط الذهبي هو المتوسط",
    trend: revenueTrend(data),
    insights: [
      `الربح ${money(t.profit)} بهامش ${pct(t.marginPct)} من إيراد ${money(t.revenue)} على ${t.invoiceCount} فاتورة.`,
      coll.overdue > 0
        ? `أكبر تنبيه: ${money(coll.overdue)} مستحقات متأخرة على ${coll.overdueCount} فاتورة، وDSO ${fmt(coll.dso)} يوم.`
        : "لا مستحقات متأخرة حاليًا.",
      data.inventory
        ? `المخزون ${money(data.inventory.summary.stockValue)} بالتكلفة، منه راكد ${money(data.inventory.summary.slowValue)}، و${data.inventory.summary.belowReorder} صنف تحت حد إعادة الطلب.`
        : "",
      data.balanceSheet
        ? `الميزانية ${data.balanceSheet.balanced ? "متوازنة" : "غير متوازنة"}: أصول ${money(data.balanceSheet.totalAssets)} مقابل خصوم ${money(data.balanceSheet.totalLiabilities)} وحقوق ملكية ${money(data.balanceSheet.totalEquity)}.`
        : "",
      data.quality
        ? `جودة البيانات ${fmt(data.quality.summary.score)}/100 على ${fmt(data.quality.summary.checkedRecords)} سجل، مع ${data.quality.summary.issues} مشكلة مسجلة.`
        : "",
    ].filter(Boolean),
    listTitle: "وحدات ERP المغطاة هنا",
    list: [
      { label: "لوحة التحكم", value: money(t.revenue) },
      { label: "العملاء", value: data.customersList ? `${data.customersList.length} عميل` : "—" },
      { label: "الموردون", value: data.suppliers ? `${data.suppliers.length} مورد` : "—" },
      { label: "الأصناف", value: `${data.stock.length} صنف` },
      { label: "فواتير المبيعات", value: `${data.invoices.length} فاتورة` },
      { label: "فواتير الشراء", value: data.purchaseInvoices ? `${data.purchaseInvoices.length} فاتورة` : "—" },
      { label: "مرتجعات المبيعات", value: data.returnsList ? `${data.returnsList.length} مرتجع` : "—" },
      { label: "التحصيلات", value: data.payments ? `${data.payments.length} سند قبض` : "—" },
      { label: "المخزون والحركات", value: data.movements ? `${data.movements.length}+ حركة` : "—" },
      { label: "دليل الحسابات", value: data.accounts ? `${data.accounts.length} حساب` : "—" },
      { label: "القيود اليومية", value: data.entries ? `${data.entries.length} قيد` : "—" },
      { label: "التقارير المالية", value: data.profitLoss ? money(data.profitLoss.netProfit) : "—" },
      { label: "تحليل البيانات", value: data.quality ? `${fmt(data.quality.summary.score)}/100` : "—" },
      { label: "حالة النظام", value: data.system?.ci ? `${data.system.ci.tests.passed}/${data.system.ci.tests.total} اختبار` : "—" },
    ],
  });
}

/* ================= المبيعات والفواتير والمرتجعات ================= */

function invoiceNode(data, inv) {
  return {
    id: `inv-${inv.id}`, kind: "invoice", label: inv.number,
    sub: `${inv.customerName} · ${fmtDate(inv.date)} · ${STATUS_AR[inv.status] ?? inv.status}`,
    value: inv.total,
    pctValue: inv.total > 0 ? (inv.paidAmount / inv.total) * 100 : null,
    pctLabel: "نسبة المسدد",
    tone: inv.paidAmount >= inv.total && inv.total > 0 ? "teal" : "orange",
    drillable: false, invoice: inv,
    detail: detail({
      title: inv.number,
      subtitle: `${inv.customerName} · ${STATUS_AR[inv.status] ?? inv.status}`,
      sharePct: inv.total > 0 ? (inv.paidAmount / inv.total) * 100 : null,
      shareLabel: "نسبة المسدد من الفاتورة",
      stats: [
        { label: "الإجمالي شامل الضريبة", value: money(inv.total) },
        { label: "قبل الضريبة", value: money(inv.subtotal) },
        { label: "الخصم", value: money(inv.discount) },
        { label: "ضريبة القيمة المضافة", value: money(inv.taxTotal) },
        { label: "المدفوع", value: money(inv.paidAmount) },
        { label: "المتبقي", value: money(Math.max(0, inv.total - inv.paidAmount)) },
        { label: "تاريخ الإصدار", value: fmtDate(inv.date) },
        { label: "تاريخ الاستحقاق", value: fmtDate(inv.dueDate) },
      ],
      trendTitle: "إيراد الفترة أسبوع بأسبوع",
      trendNote: "الخط الذهبي هو المتوسط",
      trend: revenueTrend(data),
      insights: [
        inv.total - inv.paidAmount > 0
          ? `لسه متبقي ${money(inv.total - inv.paidAmount)} على الفاتورة دي.`
          : "الفاتورة مسددة بالكامل.",
        inv.returnedAmount > 0 ? `فيه مرتجع مسجل على الفاتورة بقيمة ${money(inv.returnedAmount)}.` : "لا مرتجع مسجل على الفاتورة دي.",
      ],
    }),
  };
}

function salesNodes(data) {
  const order = ["posted", "partially_paid", "paid", "draft", "cancelled"];
  const grand = data.invoices.reduce((s, i) => s + i.total, 0);
  const nodes = [];
  for (const status of order) {
    const group = data.invoices.filter((i) => i.status === status);
    if (group.length === 0) continue;
    const total = group.reduce((s, i) => s + i.total, 0);
    const paid = group.reduce((s, i) => s + i.paidAmount, 0);
    nodes.push({
      id: `sales-${status}`, kind: "invoice-status", label: STATUS_AR[status] ?? status,
      sub: `${group.length} فاتورة · محصّل ${money(paid)}`,
      value: total,
      pctValue: grand > 0 ? (total / grand) * 100 : null,
      pctLabel: "حصة من إجمالي الفواتير",
      tone: status === "paid" ? "teal" : status === "cancelled" || status === "draft" ? "dim" : "orange",
      drillable: true,
      children: [...group]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 6)
        .map((inv) => invoiceNode(data, inv)),
      detail: detail({
        title: `فواتير ${STATUS_AR[status] ?? status}`,
        subtitle: `${group.length} فاتورة في النظام`,
        sharePct: total > 0 ? (paid / total) * 100 : null,
        shareLabel: "نسبة المحصّل من الحالة دي",
        stats: [
          { label: "إجمالي الحالة", value: money(total) },
          { label: "المحصّل", value: money(paid) },
          { label: "المتبقي", value: money(Math.max(0, total - paid)) },
          { label: "عدد الفواتير", value: fmt(group.length) },
          { label: "متوسط الفاتورة", value: money(group.length ? total / group.length : 0) },
          { label: "ضريبة القيمة المضافة", value: money(group.reduce((s, i) => s + i.taxTotal, 0)) },
        ],
        trendTitle: "إيراد الفترة أسبوع بأسبوع",
        trendNote: "الخط الذهبي هو المتوسط",
        trend: revenueTrend(data),
        insights: [
          status === "draft"
            ? "المسودات لسه ما اترحّلتش، فمش داخلة في الإيراد ولا المستحقات."
            : status === "cancelled"
              ? "الفواتير الملغاة مستبعدة من الإيراد والمستحقات."
              : `الحالة دي ${pct(grand > 0 ? (total / grand) * 100 : 0)} من إجمالي قيمة كل الفواتير المسجلة.`,
        ],
        listTitle: "أكبر فواتير الحالة",
        list: [...group].sort((a, b) => b.total - a.total).slice(0, 4)
          .map((i) => ({ label: `${i.number} · ${i.customerName}`, value: money(i.total) })),
      }),
    });
  }

  // مرتجعات المبيعات — honest empty/unavailable state
  if (data.returnsList == null) {
    nodes.push(unavailableNode("sales-returns", "مرتجعات المبيعات"));
  } else {
    const returnedOnInvoices = data.invoices.reduce((s, i) => s + i.returnedAmount, 0);
    const returnsTotal = data.returnsList.reduce((s, r) => s + r.total, 0);
    nodes.push({
      id: "sales-returns", kind: "returns", label: "مرتجعات المبيعات",
      sub: data.returnsList.length === 0
        ? "لا مرتجعات مسجلة في ERP"
        : `${data.returnsList.length} مرتجع مسجل`,
      value: returnsTotal,
      pctValue: grand > 0 ? (returnsTotal / grand) * 100 : 0,
      pctLabel: "حصة من إجمالي الفواتير",
      tone: data.returnsList.length === 0 ? "dim" : "orange",
      drillable: data.returnsList.length > 0,
      children: data.returnsList.slice(0, 6).map((r) => ({
        id: `ret-${r.id}`, kind: "return", label: r.number || "مرتجع",
        sub: `${r.customerName} · ${fmtDate(r.date)} · ${STATUS_AR[r.status] ?? r.status}`,
        value: r.total, pctValue: null, pctLabel: "",
        tone: "orange", drillable: false,
      })),
      detail: detail({
        title: "مرتجعات المبيعات",
        subtitle: "من وحدة مرتجعات المبيعات في ERP",
        sharePct: grand > 0 ? (returnsTotal / grand) * 100 : 0,
        shareLabel: "حصة المرتجعات من إجمالي الفواتير",
        stats: [
          { label: "عدد المرتجعات", value: fmt(data.returnsList.length) },
          { label: "إجمالي المرتجعات", value: money(returnsTotal) },
          { label: "مرتجع مسجل على فواتير", value: money(returnedOnInvoices) },
          { label: "مرتجعات الفترة (تحليل)", value: money(data.totals.returns) },
        ],
        trendTitle: "إيراد الفترة أسبوع بأسبوع",
        trendNote: "الخط الذهبي هو المتوسط",
        trend: revenueTrend(data),
        insights: [
          data.returnsList.length === 0
            ? "وحدة المرتجعات موجودة في ERP لكن مفيش ولا مرتجع مسجل في الشركة التجريبية لحد دلوقتي، فالقيمة صفر حقيقية مش بيانات ناقصة."
            : `${data.returnsList.length} مرتجع مسجل بإجمالي ${money(returnsTotal)}.`,
        ],
      }),
    });
  }
  return nodes;
}

function salesRootDetail(data) {
  const s = data.salesSummary?.summary;
  const posted = data.invoices.filter((i) => !["draft", "cancelled"].includes(i.status));
  const paidSum = posted.reduce((a, i) => a + i.paidAmount, 0);
  const totalSum = posted.reduce((a, i) => a + i.total, 0);
  return detail({
    title: "فواتير المبيعات",
    subtitle: `${fmtDate(data.from)} ← ${fmtDate(data.to)} · شامل الضريبة ما لم يُذكر غير كده`,
    sharePct: totalSum > 0 ? (paidSum / totalSum) * 100 : null,
    shareLabel: "نسبة المحصّل من الفواتير المرحّلة",
    stats: s
      ? [
          { label: "فواتير الفترة", value: fmt(s.invoiceCount) },
          { label: "الإجمالي شامل الضريبة", value: money(s.total) },
          { label: "قبل الضريبة", value: money(s.subtotal) },
          { label: "الخصومات", value: money(s.discount) },
          { label: "ضريبة القيمة المضافة", value: money(s.tax) },
          { label: "المحصّل", value: money(s.paid) },
          { label: "المتبقي", value: money(s.outstanding) },
          { label: "متوسط الفاتورة", value: money(s.averageInvoice) },
        ]
      : [
          { label: "كل الفواتير المسجلة", value: fmt(data.invoices.length) },
          { label: "إجمالي المرحّلة", value: money(totalSum) },
          { label: "المحصّل", value: money(paidSum) },
          { label: "المتبقي", value: money(Math.max(0, totalSum - paidSum)) },
        ],
    trendTitle: "المبيعات أسبوع بأسبوع (شامل الضريبة)",
    trendNote: "الخط الذهبي هو المتوسط",
    trend: data.salesSummary
      ? weeklyFromDaily(data.salesSummary.byDay)
      : revenueTrend(data),
    insights: [
      `من ${data.invoices.length} فاتورة مسجلة: ${data.invoices.filter((i) => i.status === "paid").length} مدفوعة، ${data.invoices.filter((i) => i.status === "partially_paid").length} مدفوعة جزئيًا، ${data.invoices.filter((i) => i.status === "posted").length} مرحّلة غير مسددة، ${data.invoices.filter((i) => i.status === "draft").length} مسودة، ${data.invoices.filter((i) => i.status === "cancelled").length} ملغاة.`,
      data.returnsList != null && data.returnsList.length === 0
        ? "لا مرتجعات مبيعات مسجلة لحد دلوقتي."
        : "",
      s ? `ضريبة القيمة المضافة على مبيعات الفترة ${money(s.tax)}، والخصومات ${money(s.discount)}.` : "",
    ].filter(Boolean),
    listTitle: "أحدث الفواتير",
    list: [...data.invoices].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
      .map((i) => ({ label: `${i.number} · ${i.customerName}`, value: money(i.total) })),
  });
}

/* ================= المشتريات والموردون ================= */

function purchaseInvoiceNode(data, p) {
  const nameById = new Map(data.stock.map((x) => [x.id, x.name]));
  return {
    id: `pinv-${p.id}`, kind: "purchase-invoice", label: p.number,
    sub: `${p.supplierName} · ${fmtDate(p.date)} · ${STATUS_AR[p.status] ?? p.status}`,
    value: p.total,
    pctValue: p.total > 0 ? (p.paidAmount / p.total) * 100 : null,
    pctLabel: "نسبة المسدد",
    tone: p.paidAmount >= p.total && p.total > 0 ? "teal" : "orange",
    drillable: false,
    detail: detail({
      title: p.number,
      subtitle: `${p.supplierName} · ${STATUS_AR[p.status] ?? p.status}`,
      sharePct: p.total > 0 ? (p.paidAmount / p.total) * 100 : null,
      shareLabel: "نسبة المسدد من فاتورة الشراء",
      stats: [
        { label: "الإجمالي شامل الضريبة", value: money(p.total) },
        { label: "قبل الضريبة", value: money(p.subtotal) },
        { label: "ضريبة القيمة المضافة (مدخلات)", value: money(p.taxTotal) },
        { label: "المسدد", value: money(p.paidAmount) },
        { label: "المتبقي للمورد", value: money(Math.max(0, p.total - p.paidAmount)) },
        { label: "بنود الفاتورة", value: fmt(p.items.length) },
        { label: "تاريخ الفاتورة", value: fmtDate(p.date) },
        { label: "تاريخ الاستحقاق", value: fmtDate(p.dueDate) },
      ],
      trendTitle: "المشتريات أسبوع بأسبوع (بدون ضريبة)",
      trendNote: "الخط الذهبي هو المتوسط",
      trend: (data.purchases?.series ?? []).map((x) => ({
        label: x.key.slice(5).replace("-", "/"), value: x.purchases,
      })),
      insights: [
        p.total - p.paidAmount > 0
          ? `لسه متبقي ${money(p.total - p.paidAmount)} للمورد على الفاتورة دي.`
          : "فاتورة الشراء مسددة بالكامل.",
      ],
      listTitle: "بنود الفاتورة",
      list: p.items.slice(0, 4).map((i) => ({
        label: `${nameById.get(i.productId) ?? "صنف"} × ${fmt(i.quantity)}`,
        value: money(i.lineTotal),
      })),
    }),
  };
}

function supplierNodes(data) {
  if (!data.purchases && !data.suppliers) return [unavailableNode("suppliers", "الموردون")];
  const rows = data.purchases?.bySupplier?.length
    ? data.purchases.bySupplier
    : (data.suppliers ?? []).map((s) => ({
        supplierId: s.id, name: s.name, purchases: 0, invoices: 0, sharePct: 0,
      }));
  return rows.slice(0, 6).map((s) => {
    const invoices = (data.purchaseInvoices ?? [])
      .filter((p) => p.supplierId === s.supplierId)
      .sort((a, b) => b.date.localeCompare(a.date));
    const paidToSupplier = (data.supplierPayments ?? [])
      .filter((p) => p.supplierId === s.supplierId && !p.isCancelled)
      .reduce((a, p) => a + p.amount, 0);
    const outstanding = invoices.reduce((a, p) => a + Math.max(0, p.total - p.paidAmount), 0);
    const code = data.suppliers?.find((x) => x.id === s.supplierId)?.code ?? "";
    return {
      id: `sup-${s.supplierId}`, kind: "supplier", label: s.name,
      sub: `${code} · ${s.invoices} فاتورة شراء في الفترة`,
      value: s.purchases, pctValue: s.sharePct, pctLabel: "حصة من مشتريات الفترة",
      tone: "orange", drillable: invoices.length > 0,
      children: invoices.slice(0, 6).map((p) => purchaseInvoiceNode(data, p)),
      detail: detail({
        title: s.name,
        subtitle: `${code} · مورد`,
        sharePct: s.sharePct,
        shareLabel: "الحصة من مشتريات الفترة (بدون ضريبة)",
        stats: [
          { label: "مشتريات الفترة (بدون ضريبة)", value: money(s.purchases) },
          { label: "فواتير شراء الفترة", value: fmt(s.invoices) },
          { label: "كل فواتير الشراء المسجلة", value: fmt(invoices.length) },
          { label: "مسدد للمورد (سندات صرف)", value: money(paidToSupplier) },
          { label: "متبقي للمورد", value: money(outstanding) },
        ],
        trendTitle: "المشتريات أسبوع بأسبوع (بدون ضريبة)",
        trendNote: "الخط الذهبي هو المتوسط",
        trend: (data.purchases?.series ?? []).map((x) => ({
          label: x.key.slice(5).replace("-", "/"), value: x.purchases,
        })),
        insights: [
          outstanding > 0
            ? `المتبقي للمورد ده ${money(outstanding)} على فواتير شراء غير مسددة بالكامل.`
            : "لا متبقيات مسجلة للمورد ده على فواتير الشراء.",
          data.purchases?.note ?? "",
        ].filter(Boolean),
        listTitle: "فواتير شراء المورد",
        list: invoices.slice(0, 4).map((p) => ({ label: p.number, value: money(p.total) })),
      }),
    };
  });
}

function purchasingRootDetail(data) {
  if (!data.purchases) {
    return detail({
      title: "المشتريات والموردون",
      insights: ["تعذر جلب تحليل المشتريات من ERP دلوقتي، فمش هنعرض أرقام بديلة."],
    });
  }
  const p = data.purchases;
  const paidTotal = (data.supplierPayments ?? [])
    .filter((x) => !x.isCancelled)
    .reduce((a, x) => a + x.amount, 0);
  const outstanding = (data.purchaseInvoices ?? [])
    .reduce((a, x) => a + Math.max(0, x.total - x.paidAmount), 0);
  const topSupplier = p.bySupplier[0];
  const topCategory = p.byCategory[0];
  return detail({
    title: "فواتير الشراء والموردون",
    subtitle: `${fmtDate(data.from)} ← ${fmtDate(data.to)} · المشتريات بدون ضريبة`,
    sharePct: topSupplier?.sharePct ?? null,
    shareLabel: "حصة أكبر مورد من المشتريات",
    stats: [
      { label: "مشتريات الفترة (بدون ضريبة)", value: money(p.totals.purchases) },
      { label: "ضريبة مدخلات", value: money(p.totals.tax) },
      { label: "فواتير شراء", value: fmt(p.totals.invoices) },
      { label: "موردون نشطون", value: fmt(p.totals.suppliers) },
      { label: "متوسط فاتورة الشراء", value: money(p.totals.averageInvoice) },
      { label: "مسدد للموردين (سندات صرف)", value: money(paidTotal) },
      { label: "متبقي للموردين", value: money(outstanding) },
      { label: "أصناف مشتراة", value: fmt(p.totals.items) },
    ],
    trendTitle: "المشتريات أسبوع بأسبوع (بدون ضريبة)",
    trendNote: "الخط الذهبي هو المتوسط",
    trend: p.series.map((x) => ({ label: x.key.slice(5).replace("-", "/"), value: x.purchases })),
    insights: [
      topSupplier
        ? `أكبر مورد ${topSupplier.name} بحصة ${pct(topSupplier.sharePct)} من مشتريات الفترة.`
        : "",
      topCategory
        ? `أكبر تصنيف مشتريات ${topCategory.category} بقيمة ${money(topCategory.purchases)} (${pct(topCategory.sharePct)}).`
        : "",
      outstanding > 0 ? `المتبقي للموردين ${money(outstanding)}.` : "لا متبقيات للموردين.",
      p.note ?? "",
    ].filter(Boolean),
    listTitle: "المشتريات بالتصنيف",
    list: p.byCategory.slice(0, 4).map((c) => ({ label: c.category, value: money(c.purchases) })),
  });
}

/* ================= المخزون والأصناف والحركات ================= */

function inventoryProductNode(data, row) {
  const master = data.stock.find((x) => x.id === row.productId);
  const moves = (data.movements ?? []).filter((m) => m.productId === row.productId);
  return {
    id: `stock-${row.productId}`, kind: "stock-item", label: row.name,
    sub: `${row.sku} · مخزون ${fmt(row.stock)} · ${row.status}`,
    value: row.value,
    pctValue: data.inventory && data.inventory.summary.stockValue > 0
      ? (row.value / data.inventory.summary.stockValue) * 100
      : null,
    pctLabel: "حصة من قيمة المخزون",
    tone: row.status === "نفد" ? "orange" : row.status === "راكد" ? "gold" : "teal",
    drillable: false,
    detail: detail({
      title: row.name,
      subtitle: `${row.sku} · ${row.category} · حالة المخزون: ${row.status}`,
      sharePct: data.inventory && data.inventory.summary.stockValue > 0
        ? (row.value / data.inventory.summary.stockValue) * 100
        : null,
      shareLabel: "الحصة من قيمة المخزون بالتكلفة",
      stats: [
        { label: "المخزون الحالي", value: `${fmt(row.stock)} ${master?.unit ?? ""}` },
        { label: "حد إعادة الطلب", value: fmt(row.reorderLevel) },
        { label: "قيمة المخزون بالتكلفة", value: money(row.value) },
        { label: "تكلفة الوحدة", value: money(row.cost) },
        { label: "سعر البيع", value: master ? money(master.price) : "—" },
        { label: "آخر بيع", value: row.lastSaleDate ? fmtDate(row.lastSaleDate) : "لا بيع مسجل" },
        { label: "أيام من آخر بيع", value: row.daysSinceSale != null ? fmt(row.daysSinceSale) : "—" },
        { label: "حركات مسجلة (آخر ١٠٠)", value: fmt(moves.length) },
      ],
      trendTitle: "حركات واردة أسبوعيًا (كل الأصناف)",
      trendNote: "من حركات المخزون المسجلة",
      trend: (data.inventory?.movements ?? []).map((m) => ({
        label: m.key.slice(5).replace("-", "/"), value: m.inbound,
      })),
      trendKind: "bars",
      insights: [
        row.stock <= 0
          ? "الصنف نفد من المخزون."
          : row.stock <= row.reorderLevel
            ? `المخزون ${fmt(row.stock)} عند أو تحت حد إعادة الطلب (${fmt(row.reorderLevel)}).`
            : `المخزون ${fmt(row.stock)} فوق حد إعادة الطلب (${fmt(row.reorderLevel)}).`,
        row.status === "راكد"
          ? `الصنف راكد: قيمته ${money(row.value)} محبوسة في المخزون${row.daysSinceSale != null ? ` وآخر بيع من ${fmt(row.daysSinceSale)} يوم` : " ومالوش بيع مسجل"}.`
          : "",
      ].filter(Boolean),
      listTitle: "أحدث حركات الصنف",
      list: moves.slice(0, 4).map((m) => ({
        label: `${fmtDate(m.date)} · ${m.type} · ${m.note}`,
        value: `${fmt(m.quantity)} ← رصيد ${fmt(m.balanceAfter)}`,
      })),
    }),
  };
}

function inventoryCategoryNodes(data) {
  if (!data.inventory) return [unavailableNode("inventory", "المخزون والأصناف")];
  const total = data.inventory.summary.stockValue;
  return data.inventory.byCategory.map((c) => {
    const rows = data.inventory.rows
      .filter((r) => r.category === c.category)
      .sort((a, b) => b.value - a.value);
    return {
      id: `invcat-${c.category}`, kind: "stock-category", label: c.category,
      sub: `${c.items} صنف · ${c.slow} راكد`,
      value: c.value,
      pctValue: total > 0 ? (c.value / total) * 100 : null,
      pctLabel: "حصة من قيمة المخزون",
      tone: "teal", drillable: rows.length > 0,
      children: rows.slice(0, 6).map((r) => inventoryProductNode(data, r)),
      detail: detail({
        title: c.category,
        subtitle: "فئة أصناف — قيمة المخزون بالتكلفة",
        sharePct: total > 0 ? (c.value / total) * 100 : null,
        shareLabel: "الحصة من قيمة المخزون",
        stats: [
          { label: "قيمة مخزون الفئة", value: money(c.value) },
          { label: "عدد الأصناف", value: fmt(c.items) },
          { label: "أصناف راكدة", value: fmt(c.slow) },
          { label: "أصناف تحت حد إعادة الطلب", value: fmt(rows.filter((r) => r.stock <= r.reorderLevel).length) },
        ],
        trendTitle: "حركات واردة أسبوعيًا (كل الأصناف)",
        trendNote: "من حركات المخزون المسجلة",
        trend: data.inventory.movements.map((m) => ({
          label: m.key.slice(5).replace("-", "/"), value: m.inbound,
        })),
        trendKind: "bars",
        insights: [
          rows[0] ? `أعلى صنف قيمة في الفئة ${rows[0].name} بقيمة ${money(rows[0].value)} ومخزون ${fmt(rows[0].stock)}.` : "",
          c.slow > 0 ? `فيه ${c.slow} صنف راكد في الفئة دي.` : "لا أصناف راكدة في الفئة دي.",
        ].filter(Boolean),
        listTitle: "أعلى أصناف الفئة قيمة",
        list: rows.slice(0, 4).map((r) => ({ label: r.name, value: money(r.value) })),
      }),
    };
  });
}

function inventoryRootDetail(data) {
  if (!data.inventory) {
    return detail({
      title: "المخزون والأصناف",
      insights: ["تعذر جلب تحليل المخزون من ERP دلوقتي، فمش هنعرض أرقام بديلة."],
    });
  }
  const s = data.inventory.summary;
  const inbound = data.inventory.movements.reduce((a, m) => a + m.inbound, 0);
  const outbound = data.inventory.movements.reduce((a, m) => a + m.outbound, 0);
  const slow = [...data.inventory.rows]
    .filter((r) => r.status === "راكد")
    .sort((a, b) => b.value - a.value);
  return detail({
    title: "المخزون والحركات",
    subtitle: "قيمة المخزون محسوبة بالتكلفة",
    sharePct: s.stockValue > 0 ? (s.slowValue / s.stockValue) * 100 : null,
    shareLabel: "حصة المخزون الراكد من القيمة",
    stats: [
      { label: "قيمة المخزون بالتكلفة", value: money(s.stockValue) },
      { label: "عدد الأصناف", value: fmt(s.items) },
      { label: "أصناف راكدة", value: fmt(s.slowMoving) },
      { label: "قيمة الراكد", value: money(s.slowValue) },
      { label: "تحت حد إعادة الطلب", value: fmt(s.belowReorder) },
      { label: "نفد من المخزون", value: fmt(s.outOfStock) },
      { label: "حركات واردة بالفترة (وحدة)", value: fmt(inbound) },
      { label: "حركات خارجة بالفترة (وحدة)", value: fmt(outbound) },
    ],
    trendTitle: "حركات واردة أسبوعيًا",
    trendNote: "من حركات المخزون المسجلة",
    trend: data.inventory.movements.map((m) => ({
      label: m.key.slice(5).replace("-", "/"), value: m.inbound,
    })),
    trendKind: "bars",
    insights: [
      s.belowReorder > 0
        ? `${s.belowReorder} صنف تحت حد إعادة الطلب و${s.outOfStock} صنف نفد.`
        : "لا أصناف تحت حد إعادة الطلب.",
      slow[0]
        ? `أكبر مخزون راكد ${slow[0].name} بقيمة ${money(slow[0].value)}.`
        : "لا مخزون راكد مسجل.",
      data.inventory.movementsNote ?? "",
    ].filter(Boolean),
    listTitle: "أكبر مخزون راكد",
    list: slow.slice(0, 4).map((r) => ({ label: r.name, value: money(r.value) })),
  });
}

/* ================= العملاء والتحصيلات (تفاصيل موسعة) ================= */

export function collectionsRootDetail(data) {
  const base = buildDetail(data, "collections", null);
  const payments = (data.payments ?? []).filter((p) => !p.isCancelled);
  if (!data.payments) return base;
  const byMethod = new Map();
  for (const p of payments) {
    byMethod.set(p.paymentMethod, (byMethod.get(p.paymentMethod) ?? 0) + p.amount);
  }
  const totalReceipts = payments.reduce((a, p) => a + p.amount, 0);
  return {
    ...base,
    stats: [
      ...base.stats,
      { label: "سندات قبض مسجلة", value: fmt(payments.length) },
      { label: "إجمالي سندات القبض", value: money(totalReceipts) },
    ],
    insights: [
      ...base.insights,
      `التحصيلات المسجلة ${money(totalReceipts)} على ${payments.length} سند قبض: ${[...byMethod.entries()].map(([m, v]) => `${METHOD_AR[m] ?? m} ${money(v)}`).join("، ")}.`,
    ],
    listTitle: "أحدث سندات القبض",
    list: [...payments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
      .map((p) => ({ label: `${p.number} · ${p.customerName}`, value: money(p.amount) })),
  };
}

export function customersRootDetail(data) {
  const base = buildDetail(data, "customers", null);
  const list = data.customersList;
  const segments = data.rfm?.summary ?? {};
  return {
    ...base,
    title: "العملاء",
    stats: [
      ...base.stats.slice(0, 6),
      { label: "عملاء مسجلون", value: list ? fmt(list.length) : "—" },
      { label: "عملاء نشطون (الشهر)", value: data.report ? fmt(data.report.activeCustomers) : "—" },
    ],
    insights: [
      Object.keys(segments).length
        ? `شرائح RFM: ${Object.entries(segments).map(([k, v]) => `${k} ${v}`).join("، ")}.`
        : "",
      list
        ? `${list.length} عميل مسجل في دليل العملاء، منهم ${list.filter((c) => c.isActive).length} نشط، وإجمالي حدود الائتمان ${money(list.reduce((a, c) => a + c.creditLimit, 0))}.`
        : "",
      ...base.insights,
    ].filter(Boolean),
  };
}

/* ================= المحاسبة ================= */

const ACCOUNT_TYPE_AR = {
  asset: "الأصول", liability: "الخصوم", equity: "حقوق الملكية",
  revenue: "الإيرادات", expense: "المصروفات",
};

function accountingNodes(data) {
  const nodes = [];
  const bs = data.balanceSheet;
  const pl = data.profitLoss;
  const accountsOf = (type) => (data.accounts ?? []).filter((a) => a.type === type);
  const cashTrend = (data.cashFlow?.lines ?? []).map((l) => ({
    label: l.label, value: Math.abs(l.net),
  }));

  const groupNode = ({ id, label, type, lines, total, pctLabel, subtitle }) => ({
    id, kind: "account-group", label,
    sub: subtitle,
    value: total,
    pctValue: bs && bs.totalAssets > 0 ? (Math.abs(total) / bs.totalAssets) * 100 : null,
    pctLabel,
    tone: type === "liability" || type === "expense" ? "orange" : "teal",
    drillable: lines.length > 0,
    children: lines.slice(0, 6).map((l) => ({
      id: `${id}-${l.code}`, kind: "account-line", label: l.name,
      sub: `حساب ${l.code}`,
      value: l.amount,
      pctValue: total !== 0 ? (l.amount / total) * 100 : null,
      pctLabel: "حصة من المجموعة",
      tone: l.amount < 0 ? "orange" : "teal",
      drillable: false,
      detail: detail({
        title: l.name,
        subtitle: `حساب ${l.code} · ${label}`,
        sharePct: total !== 0 ? (l.amount / total) * 100 : null,
        shareLabel: "الحصة من مجموعة الحسابات",
        stats: [
          { label: "رصيد الحساب", value: money(l.amount) },
          { label: "إجمالي المجموعة", value: money(total) },
          { label: "كود الحساب", value: l.code },
        ],
        trendTitle: "التدفق النقدي بالفترة",
        trendNote: "صافي كل مصدر",
        trend: cashTrend,
        trendKind: "bars",
        insights: [
          l.amount < 0
            ? "رصيد الحساب سالب في الميزانية الحالية، وده ظاهر زي ما هو مسجل في ERP."
            : `الحساب ده ${pct(total !== 0 ? (l.amount / total) * 100 : 0)} من مجموعة ${label}.`,
        ],
      }),
    })),
    detail: detail({
      title: label,
      subtitle: bs ? `من الميزانية حتى ${fmtDate(bs.asOf)}` : "من التقارير المالية",
      sharePct: bs && bs.totalAssets > 0 ? (Math.abs(total) / bs.totalAssets) * 100 : null,
      shareLabel: pctLabel,
      stats: [
        { label: "إجمالي المجموعة", value: money(total) },
        { label: "حسابات في الدليل", value: fmt(accountsOf(type).length) },
        ...(bs
          ? [
              { label: "إجمالي الأصول", value: money(bs.totalAssets) },
              { label: "إجمالي الخصوم", value: money(bs.totalLiabilities) },
              { label: "إجمالي حقوق الملكية", value: money(bs.totalEquity) },
            ]
          : []),
      ],
      trendTitle: "التدفق النقدي بالفترة",
      trendNote: "صافي كل مصدر",
      trend: cashTrend,
      trendKind: "bars",
      insights: [
        accountsOf(type).length
          ? `دليل الحسابات فيه ${accountsOf(type).length} حساب تحت ${label}: ${accountsOf(type).map((a) => `${a.code} ${a.name}`).join("، ")}.`
          : "",
      ].filter(Boolean),
      listTitle: "بنود المجموعة",
      list: lines.slice(0, 5).map((l) => ({ label: `${l.code} · ${l.name}`, value: money(l.amount) })),
    }),
  });

  if (bs) {
    nodes.push(groupNode({
      id: "acc-assets", label: "الأصول", type: "asset", lines: bs.assets,
      total: bs.totalAssets, pctLabel: "من إجمالي الأصول",
      subtitle: `${bs.assets.length} بند في الميزانية`,
    }));
    nodes.push(groupNode({
      id: "acc-liabilities", label: "الخصوم", type: "liability", lines: bs.liabilities,
      total: bs.totalLiabilities, pctLabel: "من إجمالي الأصول",
      subtitle: `${bs.liabilities.length} بند في الميزانية`,
    }));
    nodes.push(groupNode({
      id: "acc-equity", label: "حقوق الملكية", type: "equity", lines: bs.equity,
      total: bs.totalEquity, pctLabel: "من إجمالي الأصول",
      subtitle: `${bs.equity.length} بند في الميزانية`,
    }));
  } else {
    nodes.push(unavailableNode("acc-balance", "الميزانية العمومية"));
  }

  if (pl) {
    nodes.push(groupNode({
      id: "acc-revenue", label: "الإيرادات", type: "revenue",
      lines: pl.rows.filter((r) => r.type === "revenue"),
      total: pl.revenue, pctLabel: "من إجمالي الأصول",
      subtitle: "قائمة الدخل بالفترة",
    }));
    nodes.push(groupNode({
      id: "acc-expense", label: "المصروفات", type: "expense",
      lines: pl.rows.filter((r) => r.type === "expense"),
      total: pl.expenses, pctLabel: "من إجمالي الأصول",
      subtitle: "قائمة الدخل بالفترة",
    }));
  }

  if (data.entries) {
    const balanced = data.entries.filter((e) => Math.abs(e.totalDebit - e.totalCredit) < 0.01).length;
    const accountName = new Map((data.accounts ?? []).map((a) => [a.id, `${a.code} ${a.name}`]));
    nodes.push({
      id: "acc-journal", kind: "journal", label: "القيود اليومية",
      sub: `${data.entries.length} قيد · ${balanced} متوازن`,
      value: data.entries.length,
      valueText: `${fmt(data.entries.length)} قيد`,
      pctValue: data.entries.length ? (balanced / data.entries.length) * 100 : null,
      pctLabel: "قيود متوازنة (مدين = دائن)",
      tone: "gold", drillable: data.entries.length > 0,
      children: [...data.entries]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 6)
        .map((e) => ({
          id: `jv-${e.id}`, kind: "journal-entry", label: e.number,
          sub: `${fmtDate(e.date)} · ${SOURCE_AR[e.sourceType] ?? e.sourceType}`,
          value: e.totalDebit,
          pctValue: null, pctLabel: "",
          tone: "teal", drillable: false,
          detail: detail({
            title: e.number,
            subtitle: e.description,
            sharePct: e.totalDebit > 0 ? (e.totalCredit / e.totalDebit) * 100 : null,
            shareLabel: "الدائن كنسبة من المدين",
            stats: [
              { label: "إجمالي المدين", value: money(e.totalDebit) },
              { label: "إجمالي الدائن", value: money(e.totalCredit) },
              { label: "الحالة", value: STATUS_AR[e.status] ?? e.status },
              { label: "المصدر", value: SOURCE_AR[e.sourceType] ?? e.sourceType },
              { label: "التاريخ", value: fmtDate(e.date) },
              { label: "عدد السطور", value: fmt(e.lines.length) },
            ],
            trendTitle: "التدفق النقدي بالفترة",
            trendNote: "صافي كل مصدر",
            trend: cashTrend,
            trendKind: "bars",
            insights: [
              Math.abs(e.totalDebit - e.totalCredit) < 0.01
                ? "القيد متوازن: المدين يساوي الدائن."
                : "القيد غير متوازن في البيانات المسجلة.",
            ],
            listTitle: "سطور القيد",
            list: e.lines.map((l) => ({
              label: `${accountName.get(l.accountId) ?? "حساب"} · ${l.description}`,
              value: l.debit > 0 ? `مدين ${money(l.debit)}` : `دائن ${money(l.credit)}`,
            })),
          }),
        })),
      detail: accountingJournalDetail(data),
    });
  } else {
    nodes.push(unavailableNode("acc-journal", "القيود اليومية"));
  }

  return nodes;
}

function accountingJournalDetail(data) {
  const entries = data.entries ?? [];
  const bySource = new Map();
  for (const e of entries) bySource.set(e.sourceType, (bySource.get(e.sourceType) ?? 0) + 1);
  const balanced = entries.filter((e) => Math.abs(e.totalDebit - e.totalCredit) < 0.01).length;
  return detail({
    title: "القيود اليومية",
    subtitle: "قيود مرحّلة من المبيعات والمشتريات والتحصيلات والسداد",
    sharePct: entries.length ? (balanced / entries.length) * 100 : null,
    shareLabel: "قيود متوازنة (مدين = دائن)",
    stats: [
      { label: "عدد القيود", value: fmt(entries.length) },
      { label: "قيود متوازنة", value: fmt(balanced) },
      { label: "حسابات في الدليل", value: data.accounts ? fmt(data.accounts.length) : "—" },
      { label: "إجمالي المدين", value: money(entries.reduce((a, e) => a + e.totalDebit, 0)) },
    ],
    trendTitle: "التدفق النقدي بالفترة",
    trendNote: "صافي كل مصدر",
    trend: (data.cashFlow?.lines ?? []).map((l) => ({ label: l.label, value: Math.abs(l.net) })),
    trendKind: "bars",
    insights: [
      `القيود جاية من: ${[...bySource.entries()].map(([k, v]) => `${SOURCE_AR[k] ?? k} ${v}`).join("، ")}.`,
    ],
    listTitle: "أحدث القيود",
    list: [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
      .map((e) => ({ label: `${e.number} · ${e.description}`, value: money(e.totalDebit) })),
  });
}

function accountingRootDetail(data) {
  const bs = data.balanceSheet;
  const pl = data.profitLoss;
  const cf = data.cashFlow;
  if (!bs && !pl) {
    return detail({
      title: "المحاسبة والتقارير المالية",
      insights: ["تعذر جلب القوائم المالية من ERP دلوقتي، فمش هنعرض أرقام بديلة."],
    });
  }
  const denom = bs ? bs.totalLiabilities + bs.totalEquity : 0;
  const vatIn = bs?.assets.find((a) => a.code === "1400")?.amount;
  const vatOut = bs?.liabilities.find((a) => a.code === "2200")?.amount;
  return detail({
    title: "المحاسبة والتقارير المالية",
    subtitle: bs ? `ميزانية حتى ${fmtDate(bs.asOf)} · قائمة دخل الفترة` : "قائمة دخل الفترة",
    sharePct: bs && denom > 0 ? (bs.totalAssets / denom) * 100 : null,
    shareLabel: "توازن الميزانية (أصول ÷ خصوم وحقوق ملكية)",
    stats: [
      { label: "إجمالي الأصول", value: bs ? money(bs.totalAssets) : "—" },
      { label: "إجمالي الخصوم", value: bs ? money(bs.totalLiabilities) : "—" },
      { label: "إجمالي حقوق الملكية", value: bs ? money(bs.totalEquity) : "—" },
      { label: "إيرادات الفترة", value: pl ? money(pl.revenue) : "—" },
      { label: "مصروفات الفترة", value: pl ? money(pl.expenses) : "—" },
      { label: "صافي ربح الفترة", value: pl ? money(pl.netProfit) : "—" },
      { label: "صافي التدفق النقدي", value: cf ? money(cf.netChange) : "—" },
      { label: "قيود يومية", value: data.entries ? fmt(data.entries.length) : "—" },
    ],
    trendTitle: "التدفق النقدي بالفترة",
    trendNote: "صافي كل مصدر (قيمة مطلقة)",
    trend: (cf?.lines ?? []).map((l) => ({ label: l.label, value: Math.abs(l.net) })),
    trendKind: "bars",
    insights: [
      bs
        ? `الميزانية ${bs.balanced ? "متوازنة" : "غير متوازنة"}: أصول ${money(bs.totalAssets)} = خصوم ${money(bs.totalLiabilities)} + حقوق ملكية ${money(bs.totalEquity)}.`
        : "",
      cf
        ? `التدفق النقدي بالفترة: تحصيلات ومدفوعات بصافي ${money(cf.netChange)}، من رصيد افتتاحي ${money(cf.openingBalance)} لختامي ${money(cf.closingBalance)}.`
        : "",
      vatIn != null && vatOut != null
        ? `ضريبة القيمة المضافة: مدخلات ${money(vatIn)} ومستحقة ${money(vatOut)}.`
        : "",
      data.accounts
        ? `دليل الحسابات فيه ${data.accounts.length} حساب في ٥ مجموعات: أصول وخصوم وحقوق ملكية وإيرادات ومصروفات.`
        : "",
    ].filter(Boolean),
    listTitle: "قائمة الدخل بالفترة",
    list: (pl?.rows ?? []).slice(0, 6).map((r) => ({ label: `${r.code} · ${r.name}`, value: money(r.amount) })),
  });
}

/* ================= تحليل البيانات ================= */

function analyticsNodes(data) {
  const nodes = [];
  const monthTrend = (data.trends ?? []).map((m) => ({
    label: m.key.slice(5), value: m.revenue,
  }));

  if (data.abc) {
    const a = data.abc.summary.A;
    nodes.push({
      id: "an-abc", kind: "analysis", label: "تصنيف ABC للأصناف",
      sub: `${a.items} صنف في الفئة A · أساس ${data.abc.basisLabel}`,
      value: a.value, pctValue: a.sharePct, pctLabel: "حصة الفئة A من الإيراد",
      tone: "teal", drillable: true,
      children: ["A", "B", "C"].map((cls) => {
        const s = data.abc.summary[cls];
        const rows = data.abc.rows.filter((r) => r.class === cls);
        return {
          id: `abc-${cls}`, kind: "abc-class", label: `الفئة ${cls}`,
          sub: `${s.items} صنف`,
          value: s.value, pctValue: s.sharePct, pctLabel: "حصة من الإيراد",
          tone: cls === "A" ? "teal" : cls === "B" ? "gold" : "dim",
          drillable: false,
          detail: detail({
            title: `الفئة ${cls} — تصنيف ABC`,
            subtitle: `أساس التصنيف: ${data.abc.basisLabel}`,
            sharePct: s.sharePct, shareLabel: "الحصة من إيراد الفترة",
            stats: [
              { label: "قيمة الفئة", value: money(s.value) },
              { label: "عدد الأصناف", value: fmt(s.items) },
              { label: "الحصة", value: pct(s.sharePct) },
            ],
            trendTitle: "الإيراد شهريًا",
            trendNote: "الخط الذهبي هو المتوسط",
            trend: monthTrend,
            insights: [data.abc.note ?? ""].filter(Boolean),
            listTitle: "أصناف الفئة بالإيراد",
            list: rows.slice(0, 5).map((r) => ({ label: r.label, value: money(r.value) })),
          }),
        };
      }),
      detail: detail({
        title: "تصنيف ABC للأصناف",
        subtitle: `أساس التصنيف: ${data.abc.basisLabel}`,
        sharePct: a.sharePct, shareLabel: "حصة الفئة A من الإيراد",
        stats: ["A", "B", "C"].flatMap((cls) => [
          { label: `الفئة ${cls} — قيمة`, value: money(data.abc.summary[cls].value) },
          { label: `الفئة ${cls} — أصناف`, value: fmt(data.abc.summary[cls].items) },
        ]),
        trendTitle: "الإيراد شهريًا",
        trendNote: "الخط الذهبي هو المتوسط",
        trend: monthTrend,
        insights: [data.abc.note ?? ""].filter(Boolean),
        listTitle: "أعلى الأصناف إيرادًا",
        list: data.abc.rows.slice(0, 4).map((r) => ({ label: `${r.label} · ${r.class}`, value: money(r.value) })),
      }),
    });
  } else nodes.push(unavailableNode("an-abc", "تصنيف ABC للأصناف"));

  if (data.rfm) {
    const rows = data.rfm.rows;
    const monetary = rows.reduce((a, r) => a + r.monetary, 0);
    const champions = rows.filter((r) => r.segment === "أبطال").length;
    const segments = [...new Set(rows.map((r) => r.segment))];
    nodes.push({
      id: "an-rfm", kind: "analysis", label: "تقسيم RFM للعملاء",
      sub: `${rows.length} عميل · ${champions} في شريحة الأبطال`,
      value: monetary,
      pctValue: rows.length ? (champions / rows.length) * 100 : null,
      pctLabel: "نسبة شريحة الأبطال",
      tone: "teal", drillable: segments.length > 0,
      children: segments.slice(0, 6).map((seg) => {
        const segRows = rows.filter((r) => r.segment === seg);
        const segMoney = segRows.reduce((a, r) => a + r.monetary, 0);
        return {
          id: `rfm-${seg}`, kind: "rfm-segment", label: seg,
          sub: `${segRows.length} عميل`,
          value: segMoney,
          pctValue: monetary > 0 ? (segMoney / monetary) * 100 : null,
          pctLabel: "حصة من إيراد RFM",
          tone: seg === "أبطال" ? "gold" : seg === "خاملون" || seg === "يحتاج استعادة" ? "orange" : "teal",
          drillable: false,
          detail: detail({
            title: `شريحة ${seg}`,
            subtitle: segRows[0]?.action ?? "",
            sharePct: monetary > 0 ? (segMoney / monetary) * 100 : null,
            shareLabel: "الحصة من إيراد عملاء RFM",
            stats: [
              { label: "عملاء الشريحة", value: fmt(segRows.length) },
              { label: "إيراد الشريحة", value: money(segMoney) },
              { label: "الإجراء المقترح", value: segRows[0]?.action ?? "—" },
            ],
            trendTitle: "الإيراد شهريًا",
            trendNote: "الخط الذهبي هو المتوسط",
            trend: monthTrend,
            insights: [data.rfm.note ?? ""].filter(Boolean),
            listTitle: "عملاء الشريحة",
            list: segRows.slice(0, 5).map((r) => ({
              label: `${r.customerName} · Score ${fmt(r.score)}`,
              value: money(r.monetary),
            })),
          }),
        };
      }),
      detail: detail({
        title: "تقسيم RFM للعملاء",
        subtitle: data.rfm.asOf ? `حتى ${fmtDate(data.rfm.asOf)}` : "",
        sharePct: rows.length ? (champions / rows.length) * 100 : null,
        shareLabel: "نسبة شريحة الأبطال من العملاء",
        stats: [
          { label: "عملاء في التحليل", value: fmt(rows.length) },
          { label: "إيرادهم الصافي", value: money(monetary) },
          ...Object.entries(data.rfm.summary).map(([k, v]) => ({ label: k, value: fmt(v) })),
        ],
        trendTitle: "الإيراد شهريًا",
        trendNote: "الخط الذهبي هو المتوسط",
        trend: monthTrend,
        insights: [data.rfm.note ?? ""].filter(Boolean),
        listTitle: "أعلى العملاء Score",
        list: [...rows].sort((a, b) => b.score - a.score).slice(0, 4)
          .map((r) => ({ label: `${r.customerName} · ${r.segment}`, value: money(r.monetary) })),
      }),
    });
  } else nodes.push(unavailableNode("an-rfm", "تقسيم RFM للعملاء"));

  if (data.quality) {
    const q = data.quality;
    nodes.push({
      id: "an-quality", kind: "analysis", label: "جودة البيانات",
      sub: `${fmt(q.summary.checkedRecords)} سجل · ${q.summary.issues} مشكلة`,
      value: q.summary.score,
      valueText: `${fmt(q.summary.score)}/100`,
      pctValue: q.summary.score, pctLabel: "درجة جودة البيانات",
      tone: "gold", drillable: q.issues.length > 0,
      children: q.issues.slice(0, 6).map((issue) => ({
        id: `dq-${issue.id}`, kind: "quality-issue", label: issue.title,
        sub: `خطورة ${issue.severity} · ${issue.count} سجل`,
        value: issue.count,
        valueText: `${fmt(issue.count)} سجل`,
        pctValue: null, pctLabel: "",
        tone: "orange", drillable: false,
        detail: detail({
          title: issue.title,
          subtitle: `خطورة ${issue.severity}`,
          stats: [
            { label: "سجلات متأثرة", value: fmt(issue.count) },
            { label: "قابل للإصلاح المقترح", value: issue.fixable ? "نعم" : "لا" },
          ],
          trendTitle: "الإيراد شهريًا",
          trendNote: "الخط الذهبي هو المتوسط",
          trend: monthTrend,
          insights: [issue.detail, issue.noAutoFixReason ?? ""].filter(Boolean),
          listTitle: "السجلات المتأثرة",
          list: issue.records.slice(0, 5).map((r) => ({ label: r, value: "" })),
        }),
      })),
      detail: detail({
        title: "جودة البيانات",
        subtitle: q.checkedAt ? `آخر فحص ${fmtDate(q.checkedAt)}` : "",
        sharePct: q.summary.score, shareLabel: "درجة جودة البيانات",
        stats: [
          { label: "سجلات تم فحصها", value: fmt(q.summary.checkedRecords) },
          { label: "مشاكل مسجلة", value: fmt(q.summary.issues) },
          { label: "خطورة عالية", value: fmt(q.summary.bySeverity.high) },
          { label: "خطورة متوسطة", value: fmt(q.summary.bySeverity.medium) },
          { label: "خطورة منخفضة", value: fmt(q.summary.bySeverity.low) },
          { label: "فحوص نظيفة", value: fmt(q.summary.cleanChecks) },
        ],
        trendTitle: "الإيراد شهريًا",
        trendNote: "الخط الذهبي هو المتوسط",
        trend: monthTrend,
        insights: [
          q.issues[0] ? `المشكلة الحالية: ${q.issues[0].title} — ${q.issues[0].detail}` : "لا مشاكل جودة بيانات مسجلة.",
          q.policyStatement ?? "",
        ].filter(Boolean),
        listTitle: "مشاكل جودة البيانات",
        list: q.issues.map((i) => ({ label: i.title, value: `${fmt(i.count)} سجل` })),
      }),
    });
  } else nodes.push(unavailableNode("an-quality", "جودة البيانات"));

  if (data.forecastSales && !data.forecastSales.empty) {
    const f = data.forecastSales;
    const total = f.points.reduce((a, p) => a + p.value, 0);
    nodes.push({
      id: "an-forecast-sales", kind: "analysis", label: "توقع المبيعات",
      sub: `${f.modelLabel} · ${f.points.length} أسابيع قادمة`,
      value: total,
      pctValue: Math.min(100, f.errorMarginPct),
      pctLabel: "هامش خطأ التوقع",
      tone: "teal", drillable: f.points.length > 0,
      children: f.points.map((p, i) => ({
        id: `fc-${i}`, kind: "forecast-point", label: `أسبوع ${fmtDate(p.label)}`,
        sub: `نطاق ${money(p.low)} ← ${money(p.high)}`,
        value: p.value, pctValue: null, pctLabel: "",
        tone: "teal", drillable: false,
        detail: detail({
          title: `توقع أسبوع ${fmtDate(p.label)}`,
          subtitle: f.modelLabel,
          stats: [
            { label: "القيمة المتوقعة", value: money(p.value) },
            { label: "الحد الأدنى للنطاق", value: money(p.low) },
            { label: "الحد الأعلى للنطاق", value: money(p.high) },
            { label: "هامش خطأ النموذج", value: pct(f.errorMarginPct) },
          ],
          trendTitle: "التوقع الأسبوعي",
          trendNote: "قيم متوقعة مش مسجلة",
          trend: f.points.map((x) => ({ label: x.label.slice(5).replace("-", "/"), value: x.value })),
          trendKind: "bars",
          insights: [f.note ?? "", ...f.drivers].filter(Boolean),
        }),
      })),
      detail: detail({
        title: "توقع المبيعات الأسبوعية",
        subtitle: f.modelLabel,
        sharePct: Math.min(100, f.errorMarginPct),
        shareLabel: "هامش خطأ التوقع",
        stats: [
          { label: "إجمالي التوقع", value: money(total) },
          { label: "أسابيع التوقع", value: fmt(f.points.length) },
          { label: "إجمالي التاريخي", value: money(f.historyTotal) },
          { label: "تحسن عن خط الأساس", value: pct(f.improvementPct) },
          { label: "هامش الخطأ", value: pct(f.errorMarginPct) },
        ],
        trendTitle: "التوقع الأسبوعي",
        trendNote: "قيم متوقعة مش مسجلة",
        trend: f.points.map((x) => ({ label: x.label.slice(5).replace("-", "/"), value: x.value })),
        trendKind: "bars",
        insights: [
          "ده توقع إحصائي مش رقم مسجل: النطاق واسع لأن تاريخ المبيعات قصير ومتقلب.",
          f.note ?? "",
          ...f.drivers,
        ].filter(Boolean),
        listTitle: "أسابيع التوقع",
        list: f.points.map((p) => ({ label: fmtDate(p.label), value: money(p.value) })),
      }),
    });
  } else nodes.push(unavailableNode("an-forecast-sales", "توقع المبيعات"));

  if (data.forecastCashflow) {
    const f = data.forecastCashflow;
    const denom = f.summary.expectedCollections + f.summary.expectedOutflow;
    nodes.push({
      id: "an-forecast-cash", kind: "analysis", label: "توقع التدفق النقدي",
      sub: `${f.weeks.length} أسابيع · صافي متوقع ${money(f.summary.net)}`,
      value: f.summary.expectedCollections,
      pctValue: denom > 0 ? (f.summary.expectedCollections / denom) * 100 : null,
      pctLabel: "حصة التحصيل المتوقع من التدفقات",
      tone: "orange", drillable: f.weeks.length > 0,
      children: f.weeks.slice(0, 6).map((w, i) => ({
        id: `cf-${i}`, kind: "cashflow-week", label: w.weekLabel,
        sub: `تحصيل ${money(w.expectedCollections)} · خارج ${money(w.expectedOutflow)}`,
        value: w.net, valueText: money(w.net),
        pctValue: null, pctLabel: "",
        tone: w.net >= 0 ? "teal" : "orange", drillable: false,
        detail: detail({
          title: `التدفق النقدي ${w.weekLabel}`,
          subtitle: "توقع من سلوك السداد المسجل",
          stats: [
            { label: "تحصيل متوقع", value: money(w.expectedCollections) },
            { label: "خارج متوقع", value: money(w.expectedOutflow) },
            { label: "الصافي المتوقع", value: money(w.net) },
          ],
          trendTitle: "صافي التدفق المتوقع أسبوعيًا",
          trendNote: "قيم متوقعة مش مسجلة",
          trend: f.weeks.map((x) => ({ label: x.weekLabel, value: Math.abs(x.net) })),
          trendKind: "bars",
          insights: [f.note ?? "", ...f.assumptions.slice(0, 2)].filter(Boolean),
        }),
      })),
      detail: detail({
        title: "توقع التدفق النقدي",
        subtitle: `${f.weeks.length} أسابيع قادمة`,
        sharePct: denom > 0 ? (f.summary.expectedCollections / denom) * 100 : null,
        shareLabel: "حصة التحصيل المتوقع من إجمالي التدفقات",
        stats: [
          { label: "تحصيل متوقع", value: money(f.summary.expectedCollections) },
          { label: "خارج متوقع", value: money(f.summary.expectedOutflow) },
          { label: "الصافي المتوقع", value: money(f.summary.net) },
        ],
        trendTitle: "تحصيل متوقع أسبوعيًا",
        trendNote: "قيم متوقعة مش مسجلة",
        trend: f.weeks.map((x) => ({ label: x.weekLabel, value: x.expectedCollections })),
        trendKind: "bars",
        insights: [f.note ?? "", ...f.assumptions.slice(0, 3)].filter(Boolean),
        listTitle: "الأسابيع المتوقعة",
        list: f.weeks.slice(0, 4).map((w) => ({ label: w.weekLabel, value: money(w.net) })),
      }),
    });
  } else nodes.push(unavailableNode("an-forecast-cash", "توقع التدفق النقدي"));

  // الهامش الحقيقي + الاتجاه الشهري
  nodes.push({
    id: "an-margin", kind: "analysis", label: "الهامش الحقيقي والاتجاه",
    sub: `${(data.trends ?? []).length} شهر في الاتجاه`,
    value: data.totals.profit,
    pctValue: data.totals.marginPct, pctLabel: "هامش الربح",
    tone: "teal", drillable: (data.trends ?? []).length > 0,
    children: (data.trends ?? []).slice(-6).map((m) => ({
      id: `trend-${m.key}`, kind: "trend-month", label: m.key,
      sub: `${m.invoices} فاتورة · ${m.customers} عميل`,
      value: m.revenue, pctValue: m.marginPct, pctLabel: "هامش الشهر",
      tone: "teal", drillable: false,
      detail: detail({
        title: `شهر ${m.key}`,
        subtitle: "من اتجاه المبيعات الشهري",
        sharePct: m.marginPct, shareLabel: "هامش ربح الشهر",
        stats: [
          { label: "الإيراد", value: money(m.revenue) },
          { label: "التكلفة", value: money(m.cost) },
          { label: "الربح", value: money(m.profit) },
          { label: "الفواتير", value: fmt(m.invoices) },
          { label: "العملاء", value: fmt(m.customers) },
        ],
        trendTitle: "الإيراد شهريًا",
        trendNote: "الخط الذهبي هو المتوسط",
        trend: monthTrend,
        insights: [data.marginDefinition ?? ""].filter(Boolean),
      }),
    })),
    detail: detail({
      title: "الهامش الحقيقي والاتجاه الشهري",
      subtitle: `${fmtDate(data.from)} ← ${fmtDate(data.to)}`,
      sharePct: data.totals.marginPct, shareLabel: "هامش الربح من الإيراد",
      stats: [
        { label: "الإيراد", value: money(data.totals.revenue) },
        { label: "التكلفة", value: money(data.totals.cost) },
        { label: "الربح", value: money(data.totals.profit) },
        { label: "الهامش", value: pct(data.totals.marginPct) },
      ],
      trendTitle: "الإيراد شهريًا",
      trendNote: "الخط الذهبي هو المتوسط",
      trend: monthTrend,
      insights: [data.marginDefinition ?? ""].filter(Boolean),
      listTitle: "الأشهر بالإيراد",
      list: (data.trends ?? []).slice(-4).map((m) => ({ label: m.key, value: money(m.revenue) })),
    }),
  });

  return nodes;
}

function analyticsRootDetail(data) {
  const q = data.quality;
  return detail({
    title: "تحليل البيانات",
    subtitle: "ABC وRFM وجودة بيانات وتوقعات فوق نفس بيانات ERP",
    sharePct: q?.summary.score ?? null,
    shareLabel: "درجة جودة البيانات",
    stats: [
      { label: "درجة جودة البيانات", value: q ? `${fmt(q.summary.score)}/100` : "—" },
      { label: "سجلات تم فحصها", value: q ? fmt(q.summary.checkedRecords) : "—" },
      { label: "أصناف الفئة A", value: data.abc ? fmt(data.abc.summary.A.items) : "—" },
      { label: "حصة الفئة A", value: data.abc ? pct(data.abc.summary.A.sharePct) : "—" },
      { label: "عملاء RFM", value: data.rfm ? fmt(data.rfm.rows.length) : "—" },
      { label: "هامش الربح", value: pct(data.totals.marginPct) },
    ],
    trendTitle: "الإيراد شهريًا",
    trendNote: "الخط الذهبي هو المتوسط",
    trend: (data.trends ?? []).map((m) => ({ label: m.key.slice(5), value: m.revenue })),
    insights: [
      data.abc?.note ?? "",
      data.rfm?.note ?? "",
      "التوقعات إحصائية ومتقاسة على بيانات لم يرها النموذج ومتقارنة بخط أساس، ومش أرقام مسجلة في المحاسبة.",
    ].filter(Boolean),
    listTitle: "التحليلات المتاحة",
    list: [
      { label: "تصنيف ABC للأصناف", value: data.abc ? pct(data.abc.summary.A.sharePct) : "—" },
      { label: "تقسيم RFM للعملاء", value: data.rfm ? `${data.rfm.rows.length} عميل` : "—" },
      { label: "جودة البيانات", value: q ? `${fmt(q.summary.score)}/100` : "—" },
      { label: "توقع المبيعات", value: data.forecastSales ? `${data.forecastSales.points.length} أسابيع` : "—" },
      { label: "توقع التدفق النقدي", value: data.forecastCashflow ? `${data.forecastCashflow.weeks.length} أسابيع` : "—" },
      { label: "الهامش الحقيقي والاتجاه", value: pct(data.totals.marginPct) },
    ],
  });
}

/* ================= حالة النظام ================= */

function systemNodes(data) {
  const sys = data.system;
  if (!sys) return [unavailableNode("system", "حالة النظام")];
  const nodes = [];
  const coverageTrend = sys.ci
    ? [
        { label: "Statements", value: sys.ci.coverage.statements },
        { label: "Branches", value: sys.ci.coverage.branches },
        { label: "Functions", value: sys.ci.coverage.functions },
        { label: "Lines", value: sys.ci.coverage.lines },
      ]
    : [];

  if (sys.ci) {
    const t = sys.ci.tests;
    nodes.push({
      id: "sys-tests", kind: "system", label: "الاختبارات",
      sub: `${t.passed} ناجح من ${t.total} · ${t.failed} فاشل`,
      value: t.total, valueText: `${fmt(t.passed)}/${fmt(t.total)}`,
      pctValue: t.total ? (t.passed / t.total) * 100 : null,
      pctLabel: "نسبة الاختبارات الناجحة",
      tone: "teal", drillable: true,
      children: [
        ["Unit", t.unit], ["Integration", t.integration], ["E2E", t.e2e],
      ].map(([label, v]) => ({
        id: `sys-test-${label}`, kind: "system-line", label: `${label} tests`,
        sub: "من آخر تشغيل CI",
        value: v, valueText: `${fmt(v)} اختبار`,
        pctValue: t.total ? (v / t.total) * 100 : null,
        pctLabel: "حصة من إجمالي الاختبارات",
        tone: "teal", drillable: false,
        detail: detail({
          title: `${label} tests`,
          subtitle: "من آخر تشغيل CI منشور على صفحة حالة النظام",
          sharePct: t.total ? (v / t.total) * 100 : null,
          shareLabel: "الحصة من إجمالي الاختبارات",
          stats: [
            { label: "اختبارات", value: fmt(v) },
            { label: "إجمالي الاختبارات", value: fmt(t.total) },
            { label: "ناجح", value: fmt(t.passed) },
            { label: "فاشل", value: fmt(t.failed) },
          ],
          trendTitle: "تغطية الكود",
          trendNote: "نسب مئوية",
          trend: coverageTrend, trendKind: "bars",
          insights: ["الأرقام دي من آخر تشغيل CI، مش ادعاء تسويقي: رابط التشغيل في الأدلة تحت."],
          links: sys.ci.runUrl ? [{ label: "تشغيل CI على GitHub", url: sys.ci.runUrl }] : [],
        }),
      })),
      detail: systemRootDetail(data),
    });

    const c = sys.ci.coverage;
    nodes.push({
      id: "sys-coverage", kind: "system", label: "تغطية الكود",
      sub: `Statements ${pct(c.statements)} · Lines ${pct(c.lines)}`,
      value: c.statements, valueText: pct(c.statements),
      pctValue: c.statements, pctLabel: "تغطية Statements",
      tone: "teal", drillable: true,
      children: coverageTrend.map((x) => ({
        id: `sys-cov-${x.label}`, kind: "system-line", label: x.label,
        sub: "تغطية كود",
        value: x.value, valueText: pct(x.value),
        pctValue: x.value, pctLabel: "نسبة التغطية",
        tone: "teal", drillable: false,
        detail: detail({
          title: `تغطية ${x.label}`,
          subtitle: "من آخر تشغيل CI",
          sharePct: x.value, shareLabel: "نسبة التغطية",
          stats: [{ label: "التغطية", value: pct(x.value) }],
          trendTitle: "تغطية الكود",
          trendNote: "نسب مئوية",
          trend: coverageTrend, trendKind: "bars",
          insights: ["التغطية متقاسة في CI ومنشورة على صفحة حالة النظام في ERP."],
          links: sys.ci.runUrl ? [{ label: "تشغيل CI على GitHub", url: sys.ci.runUrl }] : [],
        }),
      })),
      detail: detail({
        title: "تغطية الكود",
        subtitle: "من آخر تشغيل CI",
        sharePct: c.statements, shareLabel: "تغطية Statements",
        stats: [
          { label: "Statements", value: pct(c.statements) },
          { label: "Branches", value: pct(c.branches) },
          { label: "Functions", value: pct(c.functions) },
          { label: "Lines", value: pct(c.lines) },
        ],
        trendTitle: "تغطية الكود",
        trendNote: "نسب مئوية",
        trend: coverageTrend, trendKind: "bars",
        insights: ["التغطية متقاسة في CI ومنشورة على صفحة حالة النظام في ERP."],
        links: sys.ci.runUrl ? [{ label: "تشغيل CI على GitHub", url: sys.ci.runUrl }] : [],
      }),
    });

    const load = sys.ci.load;
    nodes.push({
      id: "sys-perf", kind: "system", label: "الأداء تحت الحمل",
      sub: `${load.requests} طلب · تزامن ${load.concurrency} · ${load.errors} خطأ`,
      value: load.p95Ms, valueText: `p95 ${fmt(load.p95Ms)}ms`,
      pctValue: null, pctLabel: "",
      tone: "gold", drillable: false,
      detail: detail({
        title: "الأداء تحت الحمل",
        subtitle: "قياس منشور على صفحة حالة النظام",
        stats: [
          { label: "p95 زمن الاستجابة", value: `${fmt(load.p95Ms)}ms` },
          { label: "طلبات القياس", value: fmt(load.requests) },
          { label: "التزامن", value: fmt(load.concurrency) },
          { label: "أخطاء", value: fmt(load.errors) },
        ],
        trendTitle: "تغطية الكود",
        trendNote: "نسب مئوية",
        trend: coverageTrend, trendKind: "bars",
        insights: [`p95 يعني ٩٥٪ من الطلبات خلصت في ${fmt(load.p95Ms)}ms أو أقل أثناء القياس.`],
        links: sys.ci.runUrl ? [{ label: "تشغيل CI على GitHub", url: sys.ci.runUrl }] : [],
      }),
    });

    const drill = sys.ci.drill;
    nodes.push({
      id: "sys-backup", kind: "system", label: "النسخ الاحتياطي والاستعادة",
      sub: drill.ok ? "اختبار استعادة ناجح" : "اختبار الاستعادة غير ناجح",
      value: drill.tablesMatched,
      valueText: `${fmt(drill.tablesMatched)}/${fmt(drill.tablesCompared)} جدول`,
      pctValue: drill.tablesCompared ? (drill.tablesMatched / drill.tablesCompared) * 100 : null,
      pctLabel: "جداول متطابقة بعد الاستعادة",
      tone: drill.ok ? "teal" : "orange", drillable: false,
      detail: detail({
        title: "النسخ الاحتياطي والاستعادة",
        subtitle: "اختبار استعادة حقيقي يقارن الجداول",
        sharePct: drill.tablesCompared ? (drill.tablesMatched / drill.tablesCompared) * 100 : null,
        shareLabel: "جداول متطابقة بعد الاستعادة",
        stats: [
          { label: "جداول تمت مقارنتها", value: fmt(drill.tablesCompared) },
          { label: "جداول متطابقة", value: fmt(drill.tablesMatched) },
          { label: "نتيجة الاختبار", value: drill.ok ? "ناجح" : "غير ناجح" },
        ],
        trendTitle: "تغطية الكود",
        trendNote: "نسب مئوية",
        trend: coverageTrend, trendKind: "bars",
        insights: ["الاستعادة متجربة فعليًا ومتقارنة جدول بجدول، مش مجرد نسخة احتياطية متاخدة."],
      }),
    });

    nodes.push({
      id: "sys-security", kind: "system", label: "اختبارات الأمان",
      sub: `${sys.ci.securityTitles.length} اختبار أمان منشور`,
      value: sys.ci.securityTitles.length,
      valueText: `${fmt(sys.ci.securityTitles.length)} اختبار`,
      pctValue: 100, pctLabel: "اختبارات أمان منشورة",
      tone: "teal", drillable: sys.ci.securityTitles.length > 0,
      children: sys.ci.securityTitles.map((title, i) => ({
        id: `sys-sec-${i}`, kind: "system-line", label: title,
        sub: "اختبار أمان",
        value: 1, valueText: "✓", pctValue: null, pctLabel: "",
        tone: "teal", drillable: false,
        detail: detail({
          title,
          subtitle: "اختبار أمان منشور على صفحة حالة النظام",
          stats: [{ label: "الحالة", value: "منشور في CI" }],
          trendTitle: "تغطية الكود",
          trendNote: "نسب مئوية",
          trend: coverageTrend, trendKind: "bars",
          insights: ["عنوان الاختبار زي ما هو منشور من ERP."],
          links: sys.ci.evidence.security
            ? [{ label: "كود الأمان على GitHub", url: sys.ci.evidence.security }]
            : [],
        }),
      })),
      detail: detail({
        title: "اختبارات الأمان",
        subtitle: "من صفحة حالة النظام في ERP",
        stats: [{ label: "اختبارات أمان منشورة", value: fmt(sys.ci.securityTitles.length) }],
        trendTitle: "تغطية الكود",
        trendNote: "نسب مئوية",
        trend: coverageTrend, trendKind: "bars",
        insights: sys.ci.securityTitles,
        links: sys.ci.evidence.security
          ? [{ label: "كود الأمان على GitHub", url: sys.ci.evidence.security }]
          : [],
      }),
    });
  }

  const live = sys.live ?? sys.health;
  if (live) {
    const dbOk = sys.live?.dbOk ?? sys.health?.dbOk;
    const dbMs = sys.live?.dbMs ?? sys.health?.dbMs;
    nodes.push({
      id: "sys-health", kind: "system", label: "صحة النظام الحية",
      sub: `قاعدة البيانات ${dbOk ? "تعمل" : "لا تعمل"} · ${fmt(dbMs ?? 0)}ms`,
      value: dbMs ?? 0, valueText: `${fmt(dbMs ?? 0)}ms`,
      pctValue: dbOk ? 100 : 0, pctLabel: "قاعدة البيانات تعمل",
      tone: dbOk ? "teal" : "orange", drillable: false,
      detail: detail({
        title: "صحة النظام الحية",
        subtitle: sys.live?.checkedAt ? `آخر فحص ${fmtDate(sys.live.checkedAt)}` : "",
        sharePct: dbOk ? 100 : 0, shareLabel: "قاعدة البيانات تعمل",
        stats: [
          { label: "حالة النظام", value: live.status || "—" },
          { label: "قاعدة البيانات", value: dbOk ? `تعمل · ${fmt(dbMs ?? 0)}ms` : "لا تعمل" },
          { label: "الكاش", value: (sys.live?.cacheOk ?? sys.health?.cacheOk) ? "يعمل" : "—" },
          { label: "إصدار ERP", value: sys.health?.version || "—" },
          { label: "Node", value: sys.live?.node || "—" },
          { label: "مدة التشغيل (ثانية)", value: fmt(sys.live?.uptimeSeconds ?? sys.health?.uptimeSeconds ?? 0) },
        ],
        trendTitle: "تغطية الكود",
        trendNote: "نسب مئوية",
        trend: coverageTrend, trendKind: "bars",
        insights: ["فحص الصحة بيقيس قاعدة البيانات والكاش مع كل طلب على ERP المنشور."],
        links: sys.ci?.evidence.monitoring
          ? [{ label: "فحص الصحة الحي", url: sys.ci.evidence.monitoring }]
          : [],
      }),
    });
  }

  return nodes.length ? nodes : [unavailableNode("system", "حالة النظام")];
}

function systemRootDetail(data) {
  const sys = data.system;
  if (!sys) {
    return detail({
      title: "حالة النظام",
      insights: ["تعذر جلب حالة النظام من ERP دلوقتي، فمش هنعرض أرقام بديلة."],
    });
  }
  const ci = sys.ci;
  const links = [];
  if (ci?.runUrl) links.push({ label: "تشغيل CI على GitHub", url: ci.runUrl });
  if (ci?.evidence.docs) links.push({ label: "توثيق المشروع", url: ci.evidence.docs });
  if (ci?.evidence.monitoring) links.push({ label: "فحص الصحة الحي", url: ci.evidence.monitoring });
  return detail({
    title: "حالة النظام",
    subtitle: ci?.generatedAt ? `أدلة CI من ${fmtDate(ci.generatedAt)}` : "",
    sharePct: ci && ci.tests.total ? (ci.tests.passed / ci.tests.total) * 100 : null,
    shareLabel: "نسبة الاختبارات الناجحة",
    stats: [
      { label: "اختبارات ناجحة", value: ci ? `${fmt(ci.tests.passed)}/${fmt(ci.tests.total)}` : "—" },
      { label: "تغطية Statements", value: ci ? pct(ci.coverage.statements) : "—" },
      { label: "p95 زمن الاستجابة", value: ci ? `${fmt(ci.load.p95Ms)}ms` : "—" },
      { label: "قاعدة البيانات", value: sys.live?.dbOk || sys.health?.dbOk ? "تعمل" : "—" },
      { label: "إصدار ERP", value: sys.health?.version || "—" },
      { label: "استعادة النسخ الاحتياطي", value: ci ? (ci.drill.ok ? "ناجحة" : "غير ناجحة") : "—" },
    ],
    trendTitle: "تغطية الكود",
    trendNote: "نسب مئوية",
    trend: ci
      ? [
          { label: "Statements", value: ci.coverage.statements },
          { label: "Branches", value: ci.coverage.branches },
          { label: "Functions", value: ci.coverage.functions },
          { label: "Lines", value: ci.coverage.lines },
        ]
      : [],
    trendKind: "bars",
    insights: (ci?.whatsNew ?? []).slice(0, 3),
    listTitle: "أدلة منشورة",
    list: [
      { label: "Unit tests", value: ci ? fmt(ci.tests.unit) : "—" },
      { label: "Integration tests", value: ci ? fmt(ci.tests.integration) : "—" },
      { label: "E2E tests", value: ci ? fmt(ci.tests.e2e) : "—" },
      { label: "اختبارات أمان", value: ci ? fmt(ci.securityTitles.length) : "—" },
    ],
    links,
  });
}

/* ================= dispatch ================= */

export const MODULE_TABS = ["overview", "sales", "purchasing", "inventory", "accounting", "analytics", "system"];

export function moduleLevel1(data, tab) {
  switch (tab) {
    case "overview": return overviewNodes(data);
    case "sales": return salesNodes(data);
    case "purchasing": return supplierNodes(data);
    case "inventory": return inventoryCategoryNodes(data);
    case "accounting": return accountingNodes(data);
    case "analytics": return analyticsNodes(data);
    case "system": return systemNodes(data);
    default: return [];
  }
}

export function moduleRootDetail(data, tab) {
  switch (tab) {
    case "overview": return overviewRootDetail(data);
    case "sales": return salesRootDetail(data);
    case "purchasing": return purchasingRootDetail(data);
    case "inventory": return inventoryRootDetail(data);
    case "accounting": return accountingRootDetail(data);
    case "analytics": return analyticsRootDetail(data);
    case "system": return systemRootDetail(data);
    case "collections": return collectionsRootDetail(data);
    case "customers": return customersRootDetail(data);
    default: return null;
  }
}

export function moduleCenter(data, tab) {
  const t = data.totals;
  switch (tab) {
    case "overview":
      return {
        pctValue: t.marginPct, pctCaptionAr: "هامش الربح", pctCaptionEn: "profit margin",
        value: t.profit, valueLabelAr: "الربح", valueLabelEn: "Profit",
      };
    case "sales": {
      const posted = data.invoices.filter((i) => !["draft", "cancelled"].includes(i.status));
      const paid = posted.reduce((a, i) => a + i.paidAmount, 0);
      const total = posted.reduce((a, i) => a + i.total, 0);
      return {
        pctValue: total > 0 ? (paid / total) * 100 : 0,
        pctCaptionAr: "من الفواتير المرحّلة محصّل", pctCaptionEn: "of posted invoices collected",
        value: paid, valueLabelAr: "إجمالي المحصّل", valueLabelEn: "Total collected",
      };
    }
    case "purchasing": {
      const top = data.purchases?.bySupplier[0];
      return {
        pctValue: top?.sharePct ?? 0,
        pctCaptionAr: "حصة أكبر مورد", pctCaptionEn: "largest supplier share",
        value: data.purchases?.totals.purchases ?? 0,
        valueLabelAr: "إجمالي المشتريات (بدون ضريبة)", valueLabelEn: "Total purchases (excl. VAT)",
      };
    }
    case "inventory": {
      const s = data.inventory?.summary;
      return {
        pctValue: s && s.stockValue > 0 ? (s.slowValue / s.stockValue) * 100 : 0,
        pctCaptionAr: "من قيمة المخزون راكد", pctCaptionEn: "of stock value is slow-moving",
        value: s?.stockValue ?? 0,
        valueLabelAr: "قيمة المخزون بالتكلفة", valueLabelEn: "Stock value at cost",
      };
    }
    case "accounting": {
      const bs = data.balanceSheet;
      const denom = bs ? bs.totalLiabilities + bs.totalEquity : 0;
      return {
        pctValue: bs && denom > 0 ? (bs.totalAssets / denom) * 100 : 0,
        pctCaptionAr: "توازن الميزانية", pctCaptionEn: "balance sheet balance",
        value: bs?.totalAssets ?? 0,
        valueLabelAr: "إجمالي الأصول", valueLabelEn: "Total assets",
      };
    }
    case "analytics":
      return {
        pctValue: data.quality?.summary.score ?? 0,
        pctCaptionAr: "درجة جودة البيانات", pctCaptionEn: "data quality score",
        value: data.quality?.summary.checkedRecords ?? 0,
        valueText: `${fmt(data.quality?.summary.checkedRecords ?? 0)}`,
        valueLabelAr: "سجل تم فحصه", valueLabelEn: "records checked",
      };
    case "system": {
      const tests = data.system?.ci?.tests;
      return {
        pctValue: tests && tests.total ? (tests.passed / tests.total) * 100 : 0,
        pctCaptionAr: "من الاختبارات ناجحة", pctCaptionEn: "of tests passing",
        value: tests?.passed ?? 0,
        valueText: `${fmt(tests?.passed ?? 0)}/${fmt(tests?.total ?? 0)}`,
        valueLabelAr: "اختبار ناجح", valueLabelEn: "tests passing",
      };
    }
    default:
      return null;
  }
}

export function moduleHeadline(data, tab, lang) {
  const t = data.totals;
  const coll = data.collections;
  const en = lang === "en";
  switch (tab) {
    case "overview":
      return en
        ? { small: "ERP, Overview", big: `Profit EGP ${fmt(t.profit)} · receivables overdue EGP ${fmt(coll.overdue)}` }
        : { small: "ERP، نظرة عامة", big: `ربح ${money(t.profit)} · متأخر تحصيل ${money(coll.overdue)}` };
    case "sales":
      return en
        ? { small: "ERP, Sales invoices", big: `${data.invoices.length} invoices — revenue EGP ${fmt(t.revenue)}` }
        : { small: "ERP، فواتير المبيعات", big: `${data.invoices.length} فاتورة — إيراد ${money(t.revenue)}` };
    case "purchasing":
      return en
        ? { small: "ERP, Purchasing", big: data.purchases ? `Purchases EGP ${fmt(data.purchases.totals.purchases)} from ${data.purchases.totals.suppliers} suppliers` : "Purchasing data unavailable" }
        : { small: "ERP، المشتريات والموردون", big: data.purchases ? `مشتريات ${money(data.purchases.totals.purchases)} من ${data.purchases.totals.suppliers} مورد` : "بيانات المشتريات غير متاحة" };
    case "inventory":
      return en
        ? { small: "ERP, Inventory", big: data.inventory ? `Stock EGP ${fmt(data.inventory.summary.stockValue)} across ${data.inventory.summary.items} items` : "Inventory data unavailable" }
        : { small: "ERP، المخزون والأصناف", big: data.inventory ? `مخزون ${money(data.inventory.summary.stockValue)} على ${data.inventory.summary.items} صنف` : "بيانات المخزون غير متاحة" };
    case "accounting":
      return en
        ? { small: "ERP, Accounting", big: data.balanceSheet ? `Assets EGP ${fmt(data.balanceSheet.totalAssets)} — balance sheet ${data.balanceSheet.balanced ? "balanced" : "not balanced"}` : "Accounting data unavailable" }
        : { small: "ERP، المحاسبة", big: data.balanceSheet ? `أصول ${money(data.balanceSheet.totalAssets)} — الميزانية ${data.balanceSheet.balanced ? "متوازنة" : "غير متوازنة"}` : "بيانات المحاسبة غير متاحة" };
    case "analytics":
      return en
        ? { small: "ERP, Data analytics", big: data.quality ? `Data quality ${fmt(data.quality.summary.score)}/100 · ABC · RFM · forecasts` : "Analytics data unavailable" }
        : { small: "ERP، تحليل البيانات", big: data.quality ? `جودة البيانات ${fmt(data.quality.summary.score)}/100 · ABC وRFM وتوقعات` : "بيانات التحليل غير متاحة" };
    case "system": {
      const tests = data.system?.ci?.tests;
      return en
        ? { small: "ERP, System status", big: tests ? `${tests.passed}/${tests.total} tests passing · live health checks` : "System status unavailable" }
        : { small: "ERP، حالة النظام", big: tests ? `${tests.passed}/${tests.total} اختبار ناجح · فحوص صحة حية` : "حالة النظام غير متاحة" };
    }
    default:
      return null;
  }
}
