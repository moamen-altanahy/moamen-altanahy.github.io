// Live ERP data layer — fetches real data from Moamen's ERP API
// (https://erp-accounting-two.vercel.app) directly in the browser,
// covering every module in the ERP sidebar: dashboard, customers,
// suppliers, items, sales invoices, purchase invoices, sales returns,
// collections, inventory & movements, chart of accounts, journal
// entries, financial reports, data analytics and system status.
//
// Auth: the ERP login page publicly prefills a READ-ONLY demo viewer
// account so anyone can explore the demo company. That public demo
// account is what this page uses — it cannot write anything, and no
// admin credentials are involved. The token lives only in memory.
//
// Honesty rules:
// - Core endpoints failing => fetchDashboard() rejects, UI shows an
//   error. There is NO fallback/sample data anywhere.
// - Optional module endpoints failing => that module is null and the
//   UI labels it unavailable instead of inventing numbers.
// - Customer/supplier phone, email, address and tax numbers are
//   stripped here and never reach the UI. The health endpoint's
//   database host is stripped too.

export const ERP_BASE = "https://erp-accounting-two.vercel.app";

// Public read-only demo viewer, prefilled on the ERP login page.
const DEMO_VIEWER = { email: "demo.viewer@erp.local", password: "ReadOnly-2026-Viewer" };

let tokenPromise = null;

async function fetchWithTimeout(url, options = {}, timeoutMs = 45000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error(`ERP request timed out after ${Math.round(timeoutMs / 1000)}s: ${url.split("?")[0]}`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function login() {
  const res = await fetchWithTimeout(`${ERP_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(DEMO_VIEWER),
  }, 60000);
  if (!res.ok) throw new Error(`ERP login failed (HTTP ${res.status})`);
  const body = await res.json();
  const token = body?.data?.accessToken;
  if (!token) throw new Error("ERP login response did not include a token");
  return token;
}

function getToken() {
  if (!tokenPromise) {
    tokenPromise = login().catch((err) => {
      tokenPromise = null; // allow a later retry
      throw err;
    });
  }
  return tokenPromise;
}

async function get(path, { auth = true, retryAuth = true } = {}) {
  const headers = {};
  if (auth) headers.authorization = `Bearer ${await getToken()}`;
  const res = await fetchWithTimeout(`${ERP_BASE}${path}`, { headers });
  if (res.status === 401 && auth && retryAuth) {
    tokenPromise = null; // token expired — log in once more
    return get(path, { auth, retryAuth: false });
  }
  if (!res.ok) throw new Error(`ERP request failed: ${path.split("?")[0]} (HTTP ${res.status})`);
  const body = await res.json();
  return body?.data;
}

/** Optional module fetch: null on failure, UI labels it unavailable. */
const optional = (promise) => promise.catch(() => null);

/** Cairo "today" as YYYY-MM-DD, so the period window matches the ERP's day. */
function cairoToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}

function periodRange(period) {
  const to = cairoToday();
  if (period === "year") return { from: `${to.slice(0, 4)}-01-01`, to: `${to.slice(0, 4)}-12-31` };
  const days = { "30d": 30, "90d": 90, "180d": 180 }[period] ?? 90;
  const end = new Date(`${to}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() - (days - 1));
  return { from: end.toISOString().slice(0, 10), to };
}

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const str = (v) => (typeof v === "string" ? v : "");
const arr = (v) => (Array.isArray(v) ? v : []);

function totals(t) {
  t = t || {};
  return Object.fromEntries(
    ["revenue", "cost", "profit", "marginPct", "tax", "returns", "discounts",
     "invoiceCount", "customerCount", "quantity"].map((k) => [k, num(t[k])]),
  );
}

function breakdownRows(b) {
  return arr(b?.rows).map((r) => ({
    key: str(r.key),
    label: str(r.label),
    extra: r.extra ?? null,
    revenue: num(r.revenue),
    cost: num(r.cost),
    profit: num(r.profit),
    quantity: num(r.quantity),
    marginPct: num(r.marginPct),
    invoices: num(r.invoices),
    sharePct: num(r.sharePct),
  }));
}

/**
 * Fetch + normalize everything the dashboard renders for one period.
 * Rejects if a core endpoint fails — callers must show an error,
 * never fake data. Optional modules come back null when unavailable.
 */
export async function fetchDashboard(period) {
  const { from, to } = periodRange(period);
  const rng = `from=${from}&to=${to}`;

  const [
    overview, cats, prods, custs, coll, invs, stock,
    report, salesSummary, profitLoss,
    purchasesAnalytics, purchaseInvoices, suppliers, supplierPayments,
    payments, returnsList, customersList,
    inventoryAnalytics, movements,
    accounts, entries, balanceSheet, cashFlow,
    abc, rfm, quality, margin, trends, forecastSales, forecastCashflow,
    status, health,
  ] = await Promise.all([
    // ---- core (must succeed) ----
    get(`/api/analytics/overview?${rng}`),
    get(`/api/analytics/breakdown?dimension=category&metric=revenue&limit=50&${rng}`),
    get(`/api/analytics/breakdown?dimension=product&metric=revenue&limit=50&${rng}`),
    get(`/api/analytics/breakdown?dimension=customer&metric=revenue&limit=50&${rng}`),
    get(`/api/analytics/collections`),
    get(`/api/invoices?limit=100`),
    get(`/api/products?limit=100`),
    // ---- optional modules (null = honestly unavailable) ----
    optional(get(`/api/reports/dashboard`)),
    optional(get(`/api/reports/sales-summary?${rng}`)),
    optional(get(`/api/reports/profit-loss?${rng}`)),
    optional(get(`/api/analytics/purchases?${rng}`)),
    optional(get(`/api/purchases?limit=100`)),
    optional(get(`/api/suppliers?limit=100`)),
    optional(get(`/api/purchases/payments?limit=100`)),
    optional(get(`/api/payments?limit=100`)),
    optional(get(`/api/returns?limit=100`)),
    optional(get(`/api/customers?limit=100`)),
    optional(get(`/api/analytics/inventory?${rng}`)),
    optional(get(`/api/inventory/movements?limit=100`)),
    optional(get(`/api/accounting/accounts?limit=100`)),
    optional(get(`/api/accounting/entries?limit=100`)),
    optional(get(`/api/accounting/balance-sheet`)),
    optional(get(`/api/accounting/cash-flow?${rng}`)),
    optional(get(`/api/analytics/abc?${rng}`)),
    optional(get(`/api/analytics/rfm?${rng}`)),
    optional(get(`/api/analytics/quality`)),
    optional(get(`/api/analytics/margin?${rng}`)),
    optional(get(`/api/analytics/trends?grain=month&${rng}`)),
    optional(get(`/api/analytics/forecast/sales`)),
    optional(get(`/api/analytics/forecast/cashflow`)),
    optional(get(`/api/status`, { auth: false })),
    optional(get(`/api/health`, { auth: false })),
  ]);

  const meta = overview?.meta ?? {};
  const cs = coll?.summary ?? {};
  const change = overview?.change;

  return {
    from: meta.from ?? from,
    to: meta.to ?? to,
    generatedAt: meta.generatedAt ?? null,
    fetchedAt: new Date().toISOString(),
    totals: totals(overview?.totals),
    previous: overview?.previous ? totals(overview.previous) : null,
    comparable: overview?.comparable === true,
    comparisonNote: overview?.comparisonNote ?? null,
    change:
      change && typeof change === "object"
        ? Object.fromEntries(
            ["revenue", "profit", "marginPct", "invoiceCount", "customerCount", "quantity"].map(
              (k) => [k, typeof change[k] === "number" ? change[k] : null],
            ),
          )
        : null,
    series: arr(overview?.series).map((p) => ({
      date: str(p.date),
      revenue: num(p.revenue),
      profit: num(p.profit),
      invoices: num(p.invoices),
    })),
    categories: breakdownRows(cats),
    products: breakdownRows(prods),
    customers: breakdownRows(custs),
    collections: {
      asOf: coll?.meta?.asOf ?? null,
      open: num(cs.open),
      overdue: num(cs.overdue),
      overdueCount: num(cs.overdueCount),
      openCount: num(cs.openCount),
      dso: num(cs.dso),
      collectedLast90: num(cs.collectedLast90),
      averageDaysToPay: num(cs.averageDaysToPay),
      averageDaysToPayNote: cs.averageDaysToPayNote ?? null,
      aging: arr(coll?.aging).map((a) => ({
        key: str(a.key),
        label: str(a.label),
        invoices: num(a.invoices),
        amount: num(a.amount),
      })),
      priorities: arr(coll?.priorities).map((p) => ({
        customerId: str(p.customerId),
        customerCode: str(p.customerCode),
        customerName: str(p.customerName),
        outstanding: num(p.outstanding),
        overdue: num(p.overdue),
        overdueInvoices: num(p.overdueInvoices),
        oldestDaysLate: num(p.oldestDaysLate),
        avgDaysLate: num(p.avgDaysLate),
        score: num(p.score),
        reason: str(p.reason),
      })),
    },
    // Only the fields the UI shows — customer phone/email are never pulled in.
    invoices: arr(invs?.items).map((i) => ({
      id: str(i.id),
      number: str(i.number),
      customerId: str(i.customerId),
      customerName: str(i.customer?.name),
      customerCode: str(i.customer?.code),
      date: str(i.date),
      dueDate: str(i.dueDate),
      status: str(i.status),
      subtotal: num(i.subtotal),
      discount: num(i.discount),
      taxTotal: num(i.taxTotal),
      total: num(i.total),
      paidAmount: num(i.paidAmount),
      returnedAmount: num(i.returnedAmount),
    })),
    stock: arr(stock?.items).map((p) => ({
      id: str(p.id),
      sku: str(p.sku),
      name: str(p.name),
      category: str(p.category),
      unit: str(p.unit),
      price: num(p.price),
      cost: num(p.cost),
      stockQty: num(p.stockQty),
      reorderLevel: num(p.reorderLevel),
      taxRate: num(p.taxRate),
      isActive: p.isActive !== false,
    })),

    /* ---------- لوحة التحكم / التقارير المالية ---------- */
    report: report
      ? {
          monthlySales: num(report.monthlySales),
          receivables: num(report.receivables),
          monthlyInvoices: num(report.monthlyInvoices),
          activeCustomers: num(report.activeCustomers),
          lowStockCount: num(report.lowStockCount),
          dailySales: arr(report.dailySales).map((d) => ({ date: str(d.date), total: num(d.total) })),
          topProducts: arr(report.topProducts).map((p) => ({
            name: str(p.name), sku: str(p.sku), quantity: num(p.quantity), sales: num(p.sales),
          })),
          recentInvoices: arr(report.recentInvoices).map((i) => ({
            number: str(i.number), date: str(i.date), total: num(i.total),
            paidAmount: num(i.paidAmount), status: str(i.status), customerName: str(i.customerName),
          })),
        }
      : null,
    salesSummary: salesSummary
      ? {
          summary: Object.fromEntries(
            ["invoiceCount", "subtotal", "discount", "tax", "total", "paid", "outstanding", "averageInvoice"]
              .map((k) => [k, num(salesSummary.summary?.[k])]),
          ),
          byDay: arr(salesSummary.byDay).map((d) => ({
            date: str(d.date).slice(0, 10), invoices: num(d.invoices), sales: num(d.sales),
          })),
        }
      : null,
    profitLoss: profitLoss
      ? {
          rows: arr(profitLoss.rows).map((r) => ({
            code: str(r.code), name: str(r.name), type: str(r.type), amount: num(r.amount),
          })),
          revenue: num(profitLoss.revenue),
          expenses: num(profitLoss.expenses),
          netProfit: num(profitLoss.netProfit),
        }
      : null,

    /* ---------- المشتريات والموردون ---------- */
    purchases: purchasesAnalytics
      ? {
          empty: purchasesAnalytics.empty === true,
          reason: purchasesAnalytics.reason ?? null,
          note: purchasesAnalytics.note ?? null,
          totals: Object.fromEntries(
            ["purchases", "net", "tax", "invoices", "suppliers", "items", "averageInvoice"]
              .map((k) => [k, num(purchasesAnalytics.totals?.[k])]),
          ),
          series: arr(purchasesAnalytics.series).map((s) => ({
            key: str(s.key), purchases: num(s.purchases), invoices: num(s.invoices),
          })),
          bySupplier: arr(purchasesAnalytics.bySupplier).map((s) => ({
            supplierId: str(s.supplierId), name: str(s.name),
            purchases: num(s.purchases), invoices: num(s.invoices), sharePct: num(s.sharePct),
          })),
          byCategory: arr(purchasesAnalytics.byCategory).map((c) => ({
            category: str(c.category), purchases: num(c.purchases),
            quantity: num(c.quantity), sharePct: num(c.sharePct),
          })),
          topItems: arr(purchasesAnalytics.topItems).map((i) => ({
            productId: str(i.productId), name: str(i.name), sku: str(i.sku),
            quantity: num(i.quantity), purchases: num(i.purchases),
          })),
        }
      : null,
    purchaseInvoices: purchaseInvoices
      ? arr(purchaseInvoices).map((p) => ({
          id: str(p.id),
          number: str(p.number),
          supplierId: str(p.supplierId),
          supplierName: str(p.supplier?.name),
          supplierCode: str(p.supplier?.code),
          date: str(p.date),
          dueDate: str(p.dueDate),
          status: str(p.status),
          subtotal: num(p.subtotal),
          taxTotal: num(p.taxTotal),
          total: num(p.total),
          paidAmount: num(p.paidAmount),
          items: arr(p.items).map((i) => ({
            productId: str(i.productId), quantity: num(i.quantity),
            unitCost: num(i.unitCost), taxRate: num(i.taxRate), lineTotal: num(i.lineTotal),
          })),
        }))
      : null,
    suppliers: suppliers
      ? arr(suppliers.items).map((s) => ({
          id: str(s.id), code: str(s.code), name: str(s.name), isActive: s.isActive !== false,
        }))
      : null,
    supplierPayments: supplierPayments
      ? arr(supplierPayments).map((p) => ({
          id: str(p.id), number: str(p.number), purchaseId: str(p.purchaseId),
          supplierId: str(p.supplierId), supplierName: str(p.supplier?.name),
          date: str(p.date), amount: num(p.amount),
          paymentMethod: str(p.paymentMethod), isCancelled: p.isCancelled === true,
        }))
      : null,

    /* ---------- التحصيلات والعملاء والمرتجعات ---------- */
    payments: payments
      ? arr(payments).map((p) => ({
          id: str(p.id), number: str(p.number), invoiceId: str(p.invoiceId),
          invoiceNumber: str(p.invoice?.number),
          customerId: str(p.customerId), customerName: str(p.customer?.name),
          date: str(p.date), amount: num(p.amount),
          paymentMethod: str(p.paymentMethod), isCancelled: p.isCancelled === true,
        }))
      : null,
    returnsList: returnsList
      ? arr(returnsList).map((r) => ({
          id: str(r.id), number: str(r.number), date: str(r.date),
          status: str(r.status), total: num(r.total),
          customerName: str(r.customer?.name),
        }))
      : null,
    customersList: customersList
      ? arr(customersList.items).map((c) => ({
          id: str(c.id), code: str(c.code), name: str(c.name),
          creditLimit: num(c.creditLimit), isActive: c.isActive !== false,
        }))
      : null,

    /* ---------- المخزون والحركات ---------- */
    inventory: inventoryAnalytics
      ? {
          movementsNote: inventoryAnalytics.movementsNote ?? null,
          summary: Object.fromEntries(
            ["items", "stockValue", "slowMoving", "slowValue", "deadStock", "deadValue",
             "belowReorder", "outOfStock", "nearStockout"]
              .map((k) => [k, num(inventoryAnalytics.summary?.[k])]),
          ),
          movements: arr(inventoryAnalytics.movements).map((m) => ({
            key: str(m.key), inbound: num(m.inbound), outbound: num(m.outbound), net: num(m.net),
          })),
          byCategory: arr(inventoryAnalytics.byCategory).map((c) => ({
            category: str(c.category), items: num(c.items), value: num(c.value), slow: num(c.slow),
          })),
          rows: arr(inventoryAnalytics.rows).map((r) => ({
            productId: str(r.productId), sku: str(r.sku), name: str(r.name),
            category: str(r.category), stock: num(r.stock), reorderLevel: num(r.reorderLevel),
            cost: num(r.cost), value: num(r.value),
            lastSaleDate: r.lastSaleDate ?? null,
            daysSinceSale: typeof r.daysSinceSale === "number" ? r.daysSinceSale : null,
            status: str(r.status),
          })),
        }
      : null,
    movements: movements
      ? arr(movements).map((m) => ({
          id: str(m.id), productId: str(m.productId), productName: str(m.productName),
          sku: str(m.sku), type: str(m.type), quantity: num(m.quantity),
          unitCost: num(m.unitCost), balanceAfter: num(m.balanceAfter),
          date: str(m.date), note: str(m.note),
        }))
      : null,

    /* ---------- المحاسبة: دليل الحسابات والقيود والقوائم ---------- */
    accounts: accounts
      ? arr(accounts).map((a) => ({
          id: str(a.id), code: str(a.code), name: str(a.name), type: str(a.type),
          parentId: a.parentId ?? null, isGroup: a.isGroup === true, isActive: a.isActive !== false,
        }))
      : null,
    entries: entries
      ? arr(entries).map((e) => ({
          id: str(e.id), number: str(e.number), date: str(e.date),
          description: str(e.description), sourceType: str(e.sourceType),
          status: str(e.status), totalDebit: num(e.totalDebit), totalCredit: num(e.totalCredit),
          lines: arr(e.lines).map((l) => ({
            accountId: str(l.accountId), debit: num(l.debit),
            credit: num(l.credit), description: str(l.description),
          })),
        }))
      : null,
    balanceSheet: balanceSheet
      ? {
          asOf: str(balanceSheet.asOf),
          assets: arr(balanceSheet.assets).map((a) => ({ code: str(a.code), name: str(a.name), amount: num(a.amount) })),
          liabilities: arr(balanceSheet.liabilities).map((a) => ({ code: str(a.code), name: str(a.name), amount: num(a.amount) })),
          equity: arr(balanceSheet.equity).map((a) => ({ code: str(a.code), name: str(a.name), amount: num(a.amount) })),
          totalAssets: num(balanceSheet.totalAssets),
          totalLiabilities: num(balanceSheet.totalLiabilities),
          totalEquity: num(balanceSheet.totalEquity),
          balanced: balanceSheet.balanced === true,
        }
      : null,
    cashFlow: cashFlow
      ? {
          from: str(cashFlow.from), to: str(cashFlow.to),
          openingBalance: num(cashFlow.openingBalance),
          lines: arr(cashFlow.lines).map((l) => ({
            source: str(l.source), label: str(l.label),
            inflow: num(l.inflow), outflow: num(l.outflow), net: num(l.net),
          })),
          netChange: num(cashFlow.netChange),
          closingBalance: num(cashFlow.closingBalance),
        }
      : null,

    /* ---------- تحليل البيانات ---------- */
    abc: abc
      ? {
          basisLabel: str(abc.basisLabel),
          note: abc.note ?? null,
          summary: Object.fromEntries(
            ["A", "B", "C"].map((k) => [k, {
              items: num(abc.summary?.[k]?.items),
              value: num(abc.summary?.[k]?.value),
              sharePct: num(abc.summary?.[k]?.sharePct),
            }]),
          ),
          rows: arr(abc.rows).map((r) => ({
            key: str(r.key), label: str(r.label), extra: str(r.extra),
            value: num(r.value), quantity: num(r.quantity),
            sharePct: num(r.sharePct), cumulativePct: num(r.cumulativePct), class: str(r.class),
          })),
        }
      : null,
    rfm: rfm
      ? {
          asOf: str(rfm.asOf),
          note: rfm.note ?? null,
          summary: rfm.summary && typeof rfm.summary === "object" ? rfm.summary : {},
          rows: arr(rfm.rows).map((r) => ({
            customerId: str(r.customerId), customerCode: str(r.customerCode),
            customerName: str(r.customerName), recencyDays: num(r.recencyDays),
            frequency: num(r.frequency), monetary: num(r.monetary),
            score: num(r.score), segment: str(r.segment), action: str(r.action),
          })),
        }
      : null,
    quality: quality
      ? {
          checkedAt: str(quality.meta?.checkedAt),
          summary: {
            checkedRecords: num(quality.summary?.checkedRecords),
            issues: num(quality.summary?.issues),
            problems: num(quality.summary?.problems),
            fixable: num(quality.summary?.fixable),
            score: num(quality.summary?.score),
            bySeverity: {
              high: num(quality.summary?.bySeverity?.high),
              medium: num(quality.summary?.bySeverity?.medium),
              low: num(quality.summary?.bySeverity?.low),
            },
            cleanChecks: arr(quality.summary?.clean).length,
          },
          issues: arr(quality.issues).map((i) => ({
            id: str(i.id), type: str(i.type), severity: str(i.severity),
            title: str(i.title), detail: str(i.detail), count: num(i.count),
            records: arr(i.records).map((r) => str(r.label)),
            fixable: i.fixable === true,
            noAutoFixReason: i.noAutoFixReason ?? null,
          })),
          policyStatement: quality.policy?.statement ?? null,
        }
      : null,
    marginDefinition: margin?.definition ?? null,
    trends: trends
      ? arr(trends.series).map((s) => ({
          key: str(s.key), revenue: num(s.revenue), cost: num(s.cost),
          profit: num(s.profit), invoices: num(s.invoices),
          customers: num(s.customers), marginPct: num(s.marginPct),
        }))
      : null,
    forecastSales: forecastSales
      ? {
          empty: forecastSales.empty === true,
          reason: forecastSales.reason ?? null,
          note: forecastSales.note ?? null,
          historyTotal: num(forecastSales.historyTotal),
          modelLabel: str(forecastSales.forecast?.modelLabel),
          errorMarginPct: num(forecastSales.forecast?.errorMarginPct),
          improvementPct: num(forecastSales.forecast?.improvementPct),
          drivers: arr(forecastSales.forecast?.drivers).map(str),
          points: arr(forecastSales.forecast?.forecast).map((p) => ({
            label: str(p.label), value: num(p.value), low: num(p.low), high: num(p.high),
          })),
        }
      : null,
    forecastCashflow: forecastCashflow
      ? {
          note: forecastCashflow.note ?? null,
          assumptions: arr(forecastCashflow.assumptions).map(str),
          summary: {
            expectedCollections: num(forecastCashflow.summary?.expectedCollections),
            expectedOutflow: num(forecastCashflow.summary?.expectedOutflow),
            net: num(forecastCashflow.summary?.net),
          },
          weeks: arr(forecastCashflow.weeks).map((w) => ({
            weekLabel: str(w.weekLabel),
            expectedCollections: num(w.expectedCollections),
            expectedOutflow: num(w.expectedOutflow),
            net: num(w.net),
          })),
        }
      : null,

    /* ---------- حالة النظام (database host deliberately stripped) ---------- */
    system: status || health
      ? {
          health: health
            ? {
                status: str(health.status),
                version: str(health.version),
                uptimeSeconds: num(health.uptimeSeconds),
                dbOk: health.checks?.db?.ok === true,
                dbMs: num(health.checks?.db?.ms),
                cacheOk: health.checks?.cache?.ok === true,
              }
            : null,
          live: status?.live
            ? {
                status: str(status.live.status),
                dbOk: status.live.db?.ok === true,
                dbMs: num(status.live.db?.ms),
                cacheOk: status.live.cache?.ok === true,
                checkedAt: str(status.live.checkedAt),
                uptimeSeconds: num(status.live.uptimeSeconds),
                node: str(status.live.node),
              }
            : null,
          ci: status?.ci
            ? {
                generatedAt: str(status.ci.generatedAt),
                runUrl: str(status.ci.runUrl),
                tests: {
                  unit: num(status.ci.tests?.unit),
                  integration: num(status.ci.tests?.integration),
                  e2e: num(status.ci.tests?.e2e),
                  total: num(status.ci.tests?.total),
                  passed: num(status.ci.tests?.passed),
                  failed: num(status.ci.tests?.failed),
                },
                coverage: {
                  statements: num(status.ci.coverage?.statements),
                  branches: num(status.ci.coverage?.branches),
                  functions: num(status.ci.coverage?.functions),
                  lines: num(status.ci.coverage?.lines),
                },
                load: {
                  p95Ms: num(status.ci.load?.p95Ms),
                  requests: num(status.ci.load?.requests),
                  concurrency: num(status.ci.load?.concurrency),
                  errors: num(status.ci.load?.errors),
                },
                drill: {
                  ok: status.ci.drill?.ok === true,
                  tablesCompared: num(status.ci.drill?.tablesCompared),
                  tablesMatched: num(status.ci.drill?.tablesMatched),
                },
                securityTitles: arr(status.ci.security?.titles).map(str),
                evidence: status.ci.evidence && typeof status.ci.evidence === "object"
                  ? Object.fromEntries(
                      Object.entries(status.ci.evidence)
                        .filter(([, v]) => typeof v === "string" && v.startsWith("https://"))
                        .map(([k, v]) => [k, v]),
                    )
                  : {},
                whatsNew: arr(status.ci.whatsNew).map(str),
              }
            : null,
        }
      : null,
  };
}
