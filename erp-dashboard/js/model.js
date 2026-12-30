// Dashboard model: turns one live ERP payload (js/api.js) into the
// drill-down tree, the central KPI, the headline and the detail panel.
//
// Honesty rule carried over from the original build: the ERP has no
// target data, so nothing here invents one. Every percentage is a real
// share/margin/overdue ratio and is labeled with what it is a share of.

export const PERIODS = ["30d", "90d", "180d", "year"];
export const TABS = ["overview", "profit", "sales", "purchasing", "inventory", "customers", "collections", "accounting", "analytics", "system"];

export const TONE = { teal: "#2dd4bf", orange: "#fb923c", gold: "#e3b959", dim: "#5b7a76" };

export const UI = {
  ar: {
    tabs: { overview: "نظرة عامة", profit: "الربح", sales: "المبيعات", purchasing: "المشتريات", inventory: "المخزون", customers: "العملاء", collections: "التحصيلات", accounting: "المحاسبة", analytics: "تحليل البيانات", system: "حالة النظام" },
    periods: { "30d": "٣٠ يوم", "90d": "٩٠ يوم", "180d": "١٨٠ يوم", year: "السنة" },
    periodLong: { "30d": "آخر ٣٠ يوم", "90d": "آخر ٩٠ يوم", "180d": "آخر ١٨٠ يوم", year: "السنة الحالية" },
    periodLabel: "اختيار الفترة",
    search: "ابحث في الشجرة",
    searchLabel: "بحث في الفئات والمنتجات والعملاء",
    clearSearch: "مسح البحث",
    replay: "إعادة",
    refresh: "تحديث البيانات",
    langToggle: "English",
    back: "رجوع",
    source: "المصدر: نظام ERP",
    fetched: "آخر جلب",
    live: "بيانات حية",
    credit: "مؤمن الطناحي",
    creditSub: "مشروع ERP — تحليل تفاعلي",
    legendTeal: "إيراد / ربح",
    legendOrange: "تكلفة / متأخر",
    legendGold: "العنصر المحدد",
    loading: "بنجيب بيانات ERP الحية…",
    errorTitle: "مش قادرين نوصل لبيانات ERP",
    errorBody: "مش هنعرض أرقام بديلة — جرّب تاني.",
    retry: "إعادة المحاولة",
    noResults: (q) => `لا نتائج لـ«${q}» في بيانات الفترة.`,
    hint: {
      overview: "اضغط أي وحدة لعرض أهم أرقامها",
      profit: "اضغط أي بند لعرض فئاته، ثم فئة لعرض منتجاتها",
      sales: "اضغط حالة فاتورة لعرض فواتيرها",
      purchasing: "اضغط أي مورد لعرض فواتير شرائه",
      inventory: "اضغط أي فئة لعرض أصنافها وقيمة مخزونها",
      customers: "اضغط أي عميل لعرض فواتيره",
      collections: "اضغط شريحة تأخير لعرض عملائها",
      accounting: "اضغط أي مجموعة حسابات لتفصيلها، والقيود لآخر القيود",
      analytics: "اضغط أي تحليل لعرض تفصيله",
      system: "اضغط أي بند لعرض أدلة حالة النظام",
    },
    emptyLevel: "لا عناصر في المستوى ده ضمن الفترة.",
    refreshing: "بيتم جلب أحدث بيانات من ERP…",
    staleNote: (when) =>
      `المعروض آخر نسخة حقيقية من ERP${when ? ` (اتجلبت ${when})` : ""}، والتحديث الأخير فشل — جرّب زر التحديث.`,
    mainKpi: "المؤشر الرئيسي",
    level1: "المستوى الأول",
    level2: "المستوى الثاني",
    detailPanel: "لوحة التفاصيل",
    sections: "أقسام الداشبورد",
    drillHint: "اضغط للتفصيل",
    heroKicker: "أول نظرة",
    hero: { margin: "هامش الربح", overdue: "متأخر التحصيل", sales: "المبيعات في الفترة" },
    heroMeaning: {
      margin: "الربح كنسبة من الإيراد",
      overdue: "فلوس مستحقة للشركة بعد تاريخ استحقاقها",
      sales: "اللي الفترة دي اتعملت بيه فواتير",
    },
    heroAction: {
      thinnest: "أضعف فئة في الهامش",
      largestOverdue: "أكبر عميل متأخر",
      belowReorder: "تحت حد الطلب",
      best: "أقوى فئة",
      worst: "أضعف فئة",
    },
    heroStock: "المخزون",
    heroStockHint: "الموجود / حد الطلب",
    heroVsPrev: "مقارنة بالفترة السابقة",
    heroExpand: "استكشف الشجرة",
    heroCollapse: "اخفي الشجرة",
    invoiceWord: "فاتورة",
    invoiceWordOne: "فاتورة",
    daysShort: "يوم",
    dso: "DSO",
  },
  en: {
    tabs: { overview: "Overview", profit: "Profit", sales: "Sales", purchasing: "Purchasing", inventory: "Inventory", customers: "Customers", collections: "Collections", accounting: "Accounting", analytics: "Analytics", system: "System" },
    periods: { "30d": "30d", "90d": "90d", "180d": "180d", year: "Year" },
    periodLong: { "30d": "Last 30 days", "90d": "Last 90 days", "180d": "Last 180 days", year: "Current year" },
    periodLabel: "Choose period",
    search: "Search the tree",
    searchLabel: "Search categories, products and customers",
    clearSearch: "Clear search",
    replay: "Replay",
    refresh: "Refresh data",
    langToggle: "عربي",
    back: "Back",
    source: "Source: ERP system",
    fetched: "Last fetched",
    live: "Live data",
    credit: "Moamen Altanahy",
    creditSub: "ERP project — interactive analysis",
    legendTeal: "Revenue / profit",
    legendOrange: "Cost / overdue",
    legendGold: "Selected node",
    loading: "Fetching live ERP data…",
    errorTitle: "Cannot reach the ERP data",
    errorBody: "No substitute numbers will be shown — try again.",
    retry: "Try again",
    noResults: (q) => `No results for "${q}" in this period.`,
    hint: {
      overview: "Click a module for its headline numbers",
      profit: "Click a line for its categories, then a category for its products",
      sales: "Click an invoice status to see its invoices",
      purchasing: "Click a supplier to see their purchase invoices",
      inventory: "Click a category to see its items and stock value",
      customers: "Click a customer to see their invoices",
      collections: "Click an aging bucket to see its customers",
      accounting: "Click an account group to break it down; journal for latest entries",
      analytics: "Click an analysis to break it down",
      system: "Click an item for system-status evidence",
    },
    emptyLevel: "Nothing at this level in the period.",
    refreshing: "Fetching the latest ERP data…",
    staleNote: (when) =>
      `Showing the last real ERP snapshot${when ? ` (fetched ${when})` : ""}; the latest refresh failed — try the refresh button.`,
    mainKpi: "Main KPI",
    level1: "First level",
    level2: "Second level",
    detailPanel: "Detail panel",
    sections: "Dashboard sections",
    drillHint: "click to drill down",
    heroKicker: "First look",
    hero: { margin: "Profit margin", overdue: "Overdue receivables", sales: "Sales, this period" },
    heroMeaning: {
      margin: "profit as a share of revenue",
      overdue: "money owed past its due date",
      sales: "what the period billed",
    },
    heroAction: {
      thinnest: "Thinnest margin",
      largestOverdue: "Largest overdue",
      belowReorder: "below reorder level",
      best: "Best category",
      worst: "Worst category",
    },
    heroStock: "Stock",
    heroStockHint: "on hand / reorder",
    heroVsPrev: "vs the previous period",
    heroExpand: "Explore the tree",
    heroCollapse: "Hide the tree",
    invoiceWord: "invoices",
    invoiceWordOne: "invoice",
    daysShort: "days",
    dso: "DSO",
  },
};

const STATUS_AR = {
  posted: "مرحّلة",
  partially_paid: "مدفوعة جزئيًا",
  paid: "مدفوعة",
  draft: "مسودة",
  cancelled: "ملغاة",
};

// Current UI language, set by the app before building nodes/details so
// currency and date formatting adapt while values stay identical.
let LANG = "ar";
export function setLang(lang) { LANG = lang === "en" ? "en" : "ar"; }
export function getLang() { return LANG; }

export function fmt(v) {
  return v.toLocaleString("en-US", { maximumFractionDigits: Math.abs(v) >= 1000 ? 0 : 2 });
}
export function money(v) {
  return LANG === "en" ? `EGP ${fmt(v)}` : `${fmt(v)} ج.م`;
}
export function pct(v) {
  return `${v.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
}
export function fmtDate(iso) {
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(LANG === "en" ? "en-GB" : "ar-EG", { day: "numeric", month: "short", year: "numeric" });
}
export function fmtDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(LANG === "en" ? "en-GB" : "ar-EG", {
    timeZone: "Africa/Cairo",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/* ---------------- tree model ---------------- */

export function productCategory(row) {
  const parts = (row.extra ?? "").split("·").map((x) => x.trim());
  return parts[1] ?? "";
}

export function agingRange(key) {
  switch (key) {
    case "d1_30": return [1, 30];
    case "d31_60": return [31, 60];
    case "d61_90": return [61, 90];
    case "d90_plus": return [91, Number.POSITIVE_INFINITY];
    default: return [Number.NEGATIVE_INFINITY, 0];
  }
}

export function catNode(r, metric, total) {
  return {
    id: `cat-${metric}-${r.key}`, kind: "category", label: r.label,
    sub: `${r.invoices} فاتورة · ${fmt(r.quantity)} وحدة · هامش ${pct(r.marginPct)}`,
    value: r[metric],
    pctValue: total > 0 ? (r[metric] / total) * 100 : null,
    pctLabel: metric === "revenue" ? "حصة من الإيراد" : metric === "profit" ? "حصة من الربح" : "حصة من التكلفة",
    tone: metric === "cost" ? "orange" : "teal",
    drillable: true, row: r, metric,
  };
}
export function prodNode(r, metric = "revenue", total) {
  return {
    id: `prod-${metric}-${r.key}`, kind: "product", label: r.label,
    sub: `${(r.extra ?? "").split("·")[0]?.trim() ?? ""} · ${fmt(r.quantity)} وحدة · هامش ${pct(r.marginPct)}`,
    value: r[metric],
    pctValue: metric === "revenue" ? r.sharePct : total && total > 0 ? (r[metric] / total) * 100 : null,
    pctLabel: metric === "revenue" ? "حصة من إيراد الفترة" : metric === "profit" ? "حصة من الربح" : "حصة من التكلفة",
    tone: metric === "cost" ? "orange" : "teal", drillable: false, row: r, metric,
  };
}
export function custNode(r) {
  return {
    id: `cust-${r.key}`, kind: "customer", label: r.label,
    sub: `${r.extra ?? ""} · ${r.invoices} فاتورة · ربح ${money(r.profit)}`,
    value: r.revenue, pctValue: r.sharePct, pctLabel: "حصة من إيراد الفترة",
    tone: "teal", drillable: true, row: r,
  };
}
function agingNode(data, a) {
  const open = data.collections.open;
  return {
    id: `aging-${a.key}`, kind: "aging", label: a.label,
    sub: `${a.invoices} فاتورة مفتوحة`,
    value: a.amount,
    pctValue: open > 0 ? (a.amount / open) * 100 : null,
    pctLabel: "حصة من المستحقات المفتوحة",
    tone: a.amount <= 0 ? "dim" : a.key === "not_due" ? "teal" : "orange",
    drillable: a.amount > 0, agingKey: a.key,
  };
}
export function prioNode(data, p) {
  const open = data.collections.open;
  return {
    id: `prio-${p.customerId}`, kind: "priority", label: p.customerName,
    sub: `${p.customerCode} · أقدم تأخير ${fmt(p.oldestDaysLate)} يوم`,
    value: p.outstanding,
    pctValue: open > 0 ? (p.outstanding / open) * 100 : null,
    pctLabel: "حصة من المستحقات المفتوحة",
    tone: "orange", drillable: false, priority: p,
  };
}

export function level1Nodes(data, tab) {
  const t = data.totals;
  if (tab === "profit") {
    const ofRevenue = (v) => (t.revenue > 0 ? (v / t.revenue) * 100 : null);
    const nodes = [
      {
        id: "pl-revenue", kind: "pl", plKey: "revenue", label: "الإيراد",
        sub: `${t.invoiceCount} فاتورة · ${t.customerCount} عميل`,
        value: t.revenue, pctValue: 100, pctLabel: "من الإيراد",
        tone: "teal", drillable: true,
      },
      {
        id: "pl-cost", kind: "pl", plKey: "cost", label: "التكلفة",
        sub: `${fmt(t.quantity)} وحدة مباعة`,
        value: t.cost, pctValue: ofRevenue(t.cost), pctLabel: "من الإيراد",
        tone: "orange", drillable: true,
      },
      {
        id: "pl-profit", kind: "pl", plKey: "profit", label: "الربح",
        sub: `هامش ${pct(t.marginPct)} من الإيراد`,
        value: t.profit, pctValue: t.marginPct, pctLabel: "هامش الربح",
        tone: "teal", drillable: true,
      },
      {
        id: "pl-tax", kind: "pl", plKey: "tax", label: "الضريبة",
        sub: "ضريبة قيمة مضافة على الفواتير",
        value: t.tax, pctValue: ofRevenue(t.tax), pctLabel: "من الإيراد",
        tone: "orange", drillable: false,
      },
    ];
    if (t.discounts > 0) {
      nodes.push({
        id: "pl-discounts", kind: "pl", plKey: "discounts", label: "الخصومات",
        sub: "خصومات ممنوحة في الفترة",
        value: t.discounts, pctValue: ofRevenue(t.discounts), pctLabel: "من الإيراد",
        tone: "gold", drillable: false,
      });
    }
    if (t.returns > 0) {
      nodes.push({
        id: "pl-returns", kind: "pl", label: "المرتجعات",
        sub: "مرتجعات الفترة",
        value: t.returns, pctValue: ofRevenue(t.returns), pctLabel: "من الإيراد",
        tone: "orange", drillable: false,
      });
    }
    return nodes;
  }
  if (tab === "products") return data.categories.map((r) => ({ ...catNode(r, "revenue", t.revenue), drillable: true }));
  if (tab === "customers") return data.customers.slice(0, 6).map(custNode);
  return data.collections.aging.map((a) => agingNode(data, a));
}

export function level2Nodes(data, tab, parent) {
  if (!parent) return [];
  const t = data.totals;
  if (tab === "profit" && parent.kind === "pl" && parent.plKey) {
    const metric = parent.plKey;
    if (metric === "revenue" || metric === "cost" || metric === "profit") {
      return data.categories.map((r) => catNode(r, metric, t[metric]));
    }
    return [];
  }
  if (parent.kind === "category" && (tab === "products" || tab === "profit")) {
    const metric = parent.metric ?? "revenue";
    return data.products
      .filter((p) => productCategory(p) === parent.label)
      .slice(0, 6)
      .map((p) => prodNode(p, metric, t[metric]));
  }
  if (tab === "customers" && parent.kind === "customer") {
    return data.invoices
      .filter((inv) => inv.customerId === parent.row?.key)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6)
      .map((inv) => ({
        id: `inv-${inv.id}`, kind: "invoice", label: inv.number,
        sub: `${fmtDate(inv.date)} · ${STATUS_AR[inv.status] ?? inv.status}`,
        value: inv.total,
        pctValue: inv.total > 0 ? (inv.paidAmount / inv.total) * 100 : null,
        pctLabel: "نسبة المسدد",
        tone: inv.paidAmount >= inv.total && inv.total > 0 ? "teal" : "orange",
        drillable: false, invoice: inv,
      }));
  }
  if (tab === "collections" && parent.kind === "aging") {
    const [lo, hi] = agingRange(parent.agingKey ?? "");
    return data.collections.priorities
      .filter((p) => p.oldestDaysLate >= lo && p.oldestDaysLate <= hi)
      .slice(0, 6)
      .map((p) => prioNode(data, p));
  }
  return [];
}

export function centerKpi(data, tab) {
  const t = data.totals;
  const coll = data.collections;
  switch (tab) {
    case "profit":
      return {
        pctValue: t.marginPct, pctCaptionAr: "هامش الربح", pctCaptionEn: "profit margin",
        value: t.profit, valueLabelAr: "الربح", valueLabelEn: "Profit",
      };
    case "products": {
      const top = data.categories[0];
      return {
        pctValue: top?.sharePct ?? 0,
        pctCaptionAr: "حصة أكبر فئة", pctCaptionEn: "largest category share",
        value: t.revenue, valueLabelAr: "الإيراد", valueLabelEn: "Revenue",
      };
    }
    case "customers": {
      const top = data.customers[0];
      return {
        pctValue: top?.sharePct ?? 0,
        pctCaptionAr: "حصة أكبر عميل", pctCaptionEn: "largest customer share",
        value: t.revenue, valueLabelAr: "إيراد العملاء", valueLabelEn: "Customer revenue",
      };
    }
    case "collections":
      return {
        pctValue: coll.open > 0 ? (coll.overdue / coll.open) * 100 : 0,
        pctCaptionAr: "من المستحقات متأخر", pctCaptionEn: "of receivables overdue",
        value: coll.overdue, valueLabelAr: "إجمالي المتأخر", valueLabelEn: "Total overdue",
      };
  }
}

export function headline(data, tab, lang) {
  const t = data.totals;
  const coll = data.collections;
  if (lang === "en") {
    switch (tab) {
      case "profit": return { small: "ERP, Profit", big: `Profit EGP ${fmt(t.profit)} — ${pct(t.marginPct)} margin` };
      case "products": return { small: "ERP, Products", big: `Revenue EGP ${fmt(t.revenue)} from ${data.products.length} products` };
      case "customers": return { small: "ERP, Customers", big: `${t.customerCount} active customers — EGP ${fmt(t.revenue)}` };
      case "collections": return { small: "ERP, Collections", big: `EGP ${fmt(coll.overdue)} overdue on ${coll.overdueCount} invoices` };
    }
  }
  switch (tab) {
    case "profit": return { small: "ERP، الربح", big: `الربح ${money(t.profit)} — هامش ${pct(t.marginPct)}` };
    case "products": return { small: "ERP، المنتجات", big: `إيراد ${money(t.revenue)} من ${data.products.length} منتج` };
    case "customers": return { small: "ERP، العملاء", big: `${t.customerCount} عميل نشط — إيراد ${money(t.revenue)}` };
    case "collections": return { small: "ERP، التحصيل", big: `متأخر ${money(coll.overdue)} على ${coll.overdueCount} فاتورة` };
  }
}

/* ---------------- detail panel model ---------------- */

function weeklyTrend(data, metric) {
  const buckets = new Map();
  for (const p of data.series) {
    const d = new Date(`${p.date}T00:00:00`);
    if (Number.isNaN(d.getTime())) continue;
    const monday = new Date(d);
    monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const key = monday.toISOString().slice(0, 10);
    buckets.set(key, (buckets.get(key) ?? 0) + p[metric]);
  }
  return [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, value]) => {
      const d = new Date(`${key}T00:00:00`);
      return { label: `${d.getDate()}/${d.getMonth() + 1}`, value };
    });
}

function customerMonthly(data, customerId) {
  const buckets = new Map();
  for (const inv of data.invoices) {
    if (inv.customerId !== customerId) continue;
    if (inv.status === "draft" || inv.status === "cancelled") continue;
    const key = inv.date.slice(0, 7);
    buckets.set(key, (buckets.get(key) ?? 0) + inv.total);
  }
  return [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, value]) => ({
      label: new Date(`${key}-01T00:00:00`).toLocaleDateString(LANG === "en" ? "en-GB" : "ar-EG", { month: "short" }),
      value,
    }));
}

export function buildDetail(data, tab, selected) {
  if (selected?.detail) return selected.detail;
  const t = data.totals;
  const coll = data.collections;
  const agingBars = coll.aging.map((a) => ({ label: a.label.replace("متأخر ", ""), value: a.amount }));

  if (!selected) {
    if (tab === "collections") {
      const top = coll.priorities[0];
      const biggest = [...coll.aging].sort((a, b) => b.amount - a.amount)[0];
      return {
        title: "التحصيل والمستحقات",
        subtitle: coll.asOf ? `حتى ${fmtDate(coll.asOf)}` : "",
        stats: [
          { label: "مستحقات مفتوحة", value: money(coll.open) },
          { label: "متأخر", value: money(coll.overdue) },
          { label: "فواتير متأخرة", value: fmt(coll.overdueCount) },
          { label: "DSO (يوم)", value: fmt(coll.dso) },
          { label: "اتحصّل آخر ٩٠ يوم", value: money(coll.collectedLast90) },
          { label: "متوسط أيام السداد", value: fmt(coll.averageDaysToPay) },
        ],
        sharePct: coll.open > 0 ? (coll.overdue / coll.open) * 100 : null,
        shareLabel: "من المستحقات متأخر",
        trendTitle: "شرائح التأخير",
        trendNote: "المبلغ بكل شريحة",
        trend: agingBars,
        trendKind: "bars",
        insights: [
          biggest && biggest.amount > 0
            ? `أكبر تركيز تأخير في «${biggest.label}»: ${money(biggest.amount)} على ${biggest.invoices} فاتورة.`
            : "لا توجد مستحقات متأخرة حاليًا.",
          top ? `أولوية التحصيل الأولى: ${top.customerName} — ${top.reason}.` : "",
          coll.averageDaysToPayNote ?? "",
        ].filter(Boolean),
        listTitle: "أعلى أولويات التحصيل",
        list: coll.priorities.slice(0, 4).map((p) => ({ label: p.customerName, value: money(p.outstanding) })),
      };
    }
    const topCat = data.categories[0];
    const weakCat = data.categories[data.categories.length - 1];
    const topProd = data.products[0];
    const topCust = data.customers[0];
    const listRows =
      tab === "products" ? data.products.slice(0, 4)
      : tab === "customers" ? data.customers.slice(0, 4)
      : data.categories.slice(0, 4);
    return {
      title: tab === "profit" ? "الربح — الفترة كلها" : tab === "products" ? "المنتجات — الفترة كلها" : "العملاء — الفترة كلها",
      subtitle: `${fmtDate(data.from)} ← ${fmtDate(data.to)}`,
      stats: [
        { label: "الإيراد", value: money(t.revenue) },
        { label: "الربح", value: money(t.profit) },
        { label: "التكلفة", value: money(t.cost) },
        { label: "الهامش", value: pct(t.marginPct) },
        { label: "الفواتير", value: fmt(t.invoiceCount) },
        { label: "العملاء النشطون", value: fmt(t.customerCount) },
        { label: "وحدات مباعة", value: fmt(t.quantity) },
        { label: "ضريبة", value: money(t.tax) },
      ],
      sharePct: t.marginPct,
      shareLabel: "هامش الربح من الإيراد",
      trendTitle: tab === "profit" ? "الربح أسبوع بأسبوع" : "الإيراد أسبوع بأسبوع",
      trendNote: "الخط الذهبي هو المتوسط",
      trend: weeklyTrend(data, tab === "profit" ? "profit" : "revenue"),
      trendKind: "line",
      insights: [
        topCat && weakCat
          ? `أقوى فئة ${topCat.label} بحصة ${pct(topCat.sharePct)} من الإيراد، وأصغر فئة ${weakCat.label} بحصة ${pct(weakCat.sharePct)}.`
          : "",
        topProd ? `أعلى منتج إيرادًا: ${topProd.label} (${money(topProd.revenue)}، حصة ${pct(topProd.sharePct)}).` : "",
        topCust ? `أكبر عميل: ${topCust.label} بإيراد ${money(topCust.revenue)} (حصة ${pct(topCust.sharePct)}).` : "",
        !data.comparable && data.comparisonNote
          ? data.comparisonNote
          : data.change?.revenue != null
            ? `الإيراد ${data.change.revenue >= 0 ? "زاد" : "قل"} ${pct(Math.abs(data.change.revenue))} عن الفترة السابقة المماثلة.`
            : "",
        coll.overdue > 0
          ? `تنبيه تحصيل: ${money(coll.overdue)} متأخر على ${coll.overdueCount} فاتورة — شوف تبويب التحصيل.`
          : "",
        data.report && data.report.lowStockCount > 0
          ? `${data.report.lowStockCount} منتج قرب حد إعادة الطلب أو تحته.`
          : "",
      ].filter(Boolean),
      listTitle: tab === "products" ? "أعلى المنتجات إيرادًا" : tab === "customers" ? "أكبر العملاء إيرادًا" : "الفئات بالإيراد",
      list: listRows.map((r) => ({ label: r.label, value: money(r.revenue) })),
    };
  }

  if (selected.kind === "pl") {
    const focus =
      selected.plKey === "cost" ? "التكلفة بتاكل " + pct(t.revenue > 0 ? (t.cost / t.revenue) * 100 : 0) + " من كل جنيه إيراد."
      : selected.plKey === "profit" ? `من كل ١٠٠ جنيه إيراد بيتبقى ${fmt(t.marginPct)} جنيه ربح قبل المصروفات التشغيلية.`
      : selected.plKey === "tax" ? "الضريبة دي محصّلة على الفواتير ومستحقة للسداد، مش جزء من الربح."
      : selected.plKey === "discounts" ? "الخصومات الممنوحة في الفترة، مقارنة بالإيراد."
      : `الإيراد جاي من ${t.invoiceCount} فاتورة على ${t.customerCount} عميل في الفترة.`;
    return {
      title: selected.label,
      subtitle: "بند من قائمة الربح — الفترة كلها",
      stats: [
        { label: selected.label, value: money(selected.value) },
        { label: "الإيراد", value: money(t.revenue) },
        { label: "الربح", value: money(t.profit) },
        { label: "الهامش", value: pct(t.marginPct) },
        { label: "التكلفة", value: money(t.cost) },
        { label: "الفواتير", value: fmt(t.invoiceCount) },
      ],
      sharePct: selected.pctValue,
      shareLabel: selected.pctLabel,
      trendTitle: selected.plKey === "profit" ? "الربح أسبوع بأسبوع" : "الإيراد أسبوع بأسبوع",
      trendNote: "الخط الذهبي هو المتوسط",
      trend: weeklyTrend(data, selected.plKey === "profit" ? "profit" : "revenue"),
      trendKind: "line",
      insights: [
        focus,
        selected.drillable
          ? "التفصيل على الفئات ظاهر في العمود اللي جنب الشجرة."
          : "البند ده مالوش تفصيل على الفئات في بيانات ERP.",
        !data.comparable && data.comparisonNote ? data.comparisonNote : "",
      ].filter(Boolean),
      listTitle: "الفئات بالإيراد",
      list: data.categories.slice(0, 4).map((r) => ({ label: r.label, value: money(r.revenue) })),
    };
  }

  const r = selected.row;
  if (r && (selected.kind === "category" || selected.kind === "product" || selected.kind === "customer")) {
    const stock = selected.kind === "product" ? data.stock.find((x) => x.id === r.key) : undefined;
    const prio = selected.kind === "customer"
      ? coll.priorities.find((p) => p.customerId === r.key)
      : undefined;
    const catProducts = selected.kind === "category"
      ? data.products.filter((p) => productCategory(p) === r.label)
      : [];
    const topInCat = catProducts[0];
    const weakInCat = catProducts[catProducts.length - 1];
    const custInvoices = selected.kind === "customer"
      ? data.invoices
          .filter((inv) => inv.customerId === r.key)
          .sort((a, b) => b.total - a.total)
          .slice(0, 4)
      : [];
    return {
      title: r.label,
      subtitle:
        selected.kind === "category" ? "فئة منتجات"
        : selected.kind === "product" ? `${r.extra ?? ""}`
        : `${r.extra ?? ""} · عميل`,
      stats: [
        { label: "الإيراد", value: money(r.revenue) },
        { label: "الربح", value: money(r.profit) },
        { label: "التكلفة", value: money(r.cost) },
        { label: "الهامش", value: pct(r.marginPct) },
        { label: "فواتير", value: fmt(r.invoices) },
        { label: "وحدات", value: fmt(r.quantity) },
        ...(stock
          ? [
              { label: "المخزون الحالي", value: `${fmt(stock.stockQty)} ${stock.unit}` },
              { label: "سعر البيع", value: money(stock.price) },
            ]
          : []),
        ...(prio
          ? [
              { label: "مستحق عليه", value: money(prio.outstanding) },
              { label: "أقدم تأخير", value: `${fmt(prio.oldestDaysLate)} يوم` },
            ]
          : []),
      ],
      sharePct: r.sharePct,
      shareLabel: "الحصة من إيراد الفترة",
      trendTitle: selected.kind === "customer"
        ? "فواتير العميل شهر بشهر"
        : tab === "profit" ? "ربح الفترة كلها أسبوع بأسبوع" : "إيراد الفترة كلها أسبوع بأسبوع",
      trendNote: selected.kind === "customer" ? "إجمالي شامل الضريبة" : "الخط الذهبي هو المتوسط",
      trend: selected.kind === "customer"
        ? customerMonthly(data, r.key)
        : weeklyTrend(data, tab === "profit" ? "profit" : "revenue"),
      trendKind: "line",
      insights: [
        `الهامش ${pct(r.marginPct)} مقابل ${pct(t.marginPct)} للفترة كلها، والحصة ${pct(r.sharePct)} من الإيراد.`,
        selected.kind === "category" && topInCat && weakInCat && topInCat !== weakInCat
          ? `أعلى منتج في الفئة ${topInCat.label} (${money(topInCat.revenue)})، وأقلهم ${weakInCat.label} (${money(weakInCat.revenue)}).`
          : "",
        stock && stock.stockQty <= stock.reorderLevel
          ? `المخزون ${fmt(stock.stockQty)} عند أو تحت حد إعادة الطلب (${fmt(stock.reorderLevel)}).`
          : stock
            ? `المخزون ${fmt(stock.stockQty)} ${stock.unit}، فوق حد إعادة الطلب (${fmt(stock.reorderLevel)}).`
            : "",
        prio ? prio.reason : selected.kind === "customer" ? "لا مستحقات متأخرة مسجلة على العميل ده في أولويات التحصيل." : "",
        (() => {
          if (selected.kind !== "customer") return "";
          const seg = data.rfm?.rows.find((x) => x.customerId === r.key);
          const master = data.customersList?.find((x) => x.id === r.key);
          const bits = [];
          if (seg) bits.push(`شريحة RFM: ${seg.segment} (Score ${fmt(seg.score)}) — ${seg.action}. آخر شراء من ${fmt(seg.recencyDays)} يوم، ${fmt(seg.frequency)} فاتورة.`);
          if (master) bits.push(`حد الائتمان المسجل: ${money(master.creditLimit)}.`);
          return bits.join(" ");
        })(),
        r.invoices > 0 ? `متوسط الإيراد لكل فاتورة: ${money(r.revenue / r.invoices)}.` : "",
      ].filter(Boolean),
      listTitle:
        selected.kind === "category" ? "منتجات الفئة بالإيراد"
        : selected.kind === "customer" ? "أكبر فواتير العميل"
        : "",
      list:
        selected.kind === "category"
          ? catProducts.slice(0, 4).map((p) => ({ label: p.label, value: money(p.revenue) }))
          : custInvoices.map((inv) => ({ label: inv.number, value: money(inv.total) })),
    };
  }

  if (selected.kind === "aging") {
    const bucket = coll.aging.find((a) => a.key === selected.agingKey);
    const [lo, hi] = agingRange(selected.agingKey ?? "");
    const inBucket = coll.priorities.filter((p) => p.oldestDaysLate >= lo && p.oldestDaysLate <= hi);
    return {
      title: selected.label,
      subtitle: "شريحة تأخير مستحقات",
      stats: [
        { label: "المبلغ", value: money(selected.value) },
        { label: "فواتير", value: fmt(bucket?.invoices ?? 0) },
        {
          label: "متوسط الفاتورة",
          value: bucket && bucket.invoices > 0 ? money(bucket.amount / bucket.invoices) : "—",
        },
        { label: "من إجمالي المفتوح", value: selected.pctValue != null ? pct(selected.pctValue) : "—" },
      ],
      sharePct: selected.pctValue,
      shareLabel: "الحصة من المستحقات المفتوحة",
      trendTitle: "كل شرائح التأخير",
      trendNote: "المبلغ بكل شريحة",
      trend: agingBars,
      trendKind: "bars",
      insights: [
        selected.value > 0
          ? "العملاء اللي أقدم فاتورة متأخرة عندهم في النطاق ده ظاهرين في العمود اللي جنب الشجرة."
          : "الشريحة دي فاضية حاليًا.",
      ],
      listTitle: "عملاء الشريحة بالمستحق",
      list: inBucket.slice(0, 4).map((p) => ({ label: p.customerName, value: money(p.outstanding) })),
    };
  }

  if (selected.kind === "priority" && selected.priority) {
    const p = selected.priority;
    return {
      title: p.customerName,
      subtitle: `${p.customerCode} · أولوية تحصيل (Score ${fmt(p.score)})`,
      stats: [
        { label: "إجمالي المستحق", value: money(p.outstanding) },
        { label: "المتأخر", value: money(p.overdue) },
        { label: "فواتير متأخرة", value: fmt(p.overdueInvoices) },
        { label: "أقدم تأخير", value: `${fmt(p.oldestDaysLate)} يوم` },
        { label: "متوسط التأخير", value: `${fmt(p.avgDaysLate)} يوم` },
      ],
      sharePct: selected.pctValue,
      shareLabel: "الحصة من المستحقات المفتوحة",
      trendTitle: "فواتير العميل شهر بشهر",
      trendNote: "إجمالي شامل الضريبة",
      trend: customerMonthly(data, p.customerId),
      trendKind: "line",
      insights: [p.reason],
      listTitle: "",
      list: [],
    };
  }

  if (selected.kind === "invoice" && selected.invoice) {
    const inv = selected.invoice;
    const remaining = Math.max(0, inv.total - inv.paidAmount);
    return {
      title: inv.number,
      subtitle: `${inv.customerName} · ${STATUS_AR[inv.status] ?? inv.status}`,
      stats: [
        { label: "الإجمالي", value: money(inv.total) },
        { label: "المدفوع", value: money(inv.paidAmount) },
        { label: "المتبقي", value: money(remaining) },
        { label: "تاريخ الإصدار", value: fmtDate(inv.date) },
        { label: "تاريخ الاستحقاق", value: fmtDate(inv.dueDate) },
      ],
      sharePct: inv.total > 0 ? (inv.paidAmount / inv.total) * 100 : null,
      shareLabel: "نسبة المسدد من الفاتورة",
      trendTitle: "فواتير العميل شهر بشهر",
      trendNote: "إجمالي شامل الضريبة",
      trend: customerMonthly(data, inv.customerId),
      trendKind: "line",
      insights: [
        remaining > 0 ? `لسه متبقي ${money(remaining)} على الفاتورة دي.` : "الفاتورة مسددة بالكامل.",
      ],
      listTitle: "",
      list: [],
    };
  }

  return buildDetail(data, tab, null);
}
