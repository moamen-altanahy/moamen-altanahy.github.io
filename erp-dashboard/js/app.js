// ERP Analysis — interactive drill-down dashboard over live ERP data.
//
// Reference-video layout: ERP ANALYSIS logo + dynamic headline, gold
// period pills / search / replay / language toggle, centered gold
// module tabs, glowing circular KPI with segmented ring, two
// branching glass-card columns with measured animated connectors,
// detail panel with big %, tick bar, KPI tiles, bar trend with gold
// average line, top list and insights, bottom credit/legend/source.
//
// Bilingual: Arabic RTL by default, English LTR on toggle, persisted
// in localStorage. Content strings are built in Arabic by
// model.js/modules.js and translated through i18n.js; proper names
// stay as stored in the ERP.

import { fetchDashboard, ERP_BASE } from "./api.js";
import {
  PERIODS, TABS, TONE, UI, fmt, money, pct, fmtDateTime, setLang,
  level1Nodes, level2Nodes, centerKpi, headline, buildDetail,
  catNode, prodNode, custNode, prioNode, productCategory, agingRange,
} from "./model.js";
import {
  MODULE_TABS, moduleLevel1, moduleRootDetail, moduleCenter, moduleHeadline,
} from "./modules.js";
import { tr } from "./i18n.js";

const LANG_KEY = "erp-dashboard-lang";
const RING_COLORS = ["#2dd4bf", "#fb923c", "#14b8a6", "#f97316", "#5eead4", "#fdba74", "#0d9488", "#ea580c"];

const ICONS = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
};

const state = {
  lang: localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en",
  tab: "overview",
  period: "90d",
  dataByPeriod: new Map(),
  data: null,
  loading: true,
  refreshing: false,
  error: null,
  staleError: null,
  sel1: null,
  sel2: null,
  sel3: null,
  detailNode: null,
  query: "",
  animKey: 0,
  replay: false,
  expanded: false,
};

const app = document.getElementById("app");
const ui = () => UI[state.lang];
const T = (s) => tr(s, state.lang);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

/* ---------------- data loading ---------------- */

async function load(period, { force = false } = {}) {
  const cached = state.dataByPeriod.get(period);
  if (cached && !force) {
    state.data = cached;
    state.loading = false;
    state.error = null;
    render();
    return;
  }
  if (state.data) state.refreshing = true;
  else state.loading = true;
  state.error = null;
  render();
  try {
    const data = await fetchDashboard(period);
    state.dataByPeriod.set(period, data);
    if (state.period === period) {
      state.data = data;
      state.staleError = null;
    }
  } catch (err) {
    if (state.period === period) {
      if (state.data) state.staleError = err;
      else state.error = err;
    }
  } finally {
    state.loading = false;
    state.refreshing = false;
    render();
  }
}

/* ---------------- tree derivation ---------------- */

function derive() {
  const data = state.data;
  if (!data) return null;
  setLang(state.lang);
  const col1 = MODULE_TABS.includes(state.tab)
    ? moduleLevel1(data, state.tab)
    : level1Nodes(data, state.tab);
  const activeSel1 =
    col1.find((n) => n.id === state.sel1?.id) ??
    col1.find((n) => n.drillable && n.value > 0) ??
    col1[0] ??
    null;
  const sel2 = state.sel2 ? findNode(col1, state.sel2.id) ?? state.sel2 : null;
  const showingLevel3 = sel2?.drillable === true;
  const col2Parent = showingLevel3 ? sel2 : activeSel1;
  const col2 = col2Parent
    ? col2Parent.children ?? level2Nodes(data, state.tab, col2Parent)
    : [];
  const sel3 = state.sel3 ? col2.find((n) => n.id === state.sel3.id) ?? state.sel3 : null;
  const detailNode = state.detailNode
    ? findNode(col1, state.detailNode.id) ??
      col2.find((n) => n.id === state.detailNode.id) ??
      state.detailNode
    : null;
  const center = moduleCenter(data, state.tab) ?? centerKpi(data, state.tab);
  const head = moduleHeadline(data, state.tab, state.lang) ?? headline(data, state.tab, state.lang);
  const detail = detailNode
    ? buildDetail(data, state.tab, detailNode)
    : moduleRootDetail(data, state.tab) ?? buildDetail(data, state.tab, null);
  return { col1, activeSel1, sel2, col2, sel3, detailNode, center, head, detail };
}

function findNode(col1, id) {
  for (const n of col1) {
    if (n.id === id) return n;
    const child = n.children?.find((c) => c.id === id);
    if (child) return child;
    for (const c of n.children ?? []) {
      const grand = c.children?.find((g) => g.id === id);
      if (grand) return grand;
    }
  }
  return null;
}

function resetSelection() {
  state.sel1 = null;
  state.sel2 = null;
  state.sel3 = null;
  state.detailNode = null;
}

/* ---------------- pieces ---------------- */

function centerCircle(center, segments) {
  const C = 180;
  const R = 104;
  const total = segments.reduce((s, v) => s + Math.abs(v), 0) || 1;
  let acc = -90;
  const arcs = segments.map((v, i) => {
    const sweep = (Math.abs(v) / total) * 360;
    const start = acc;
    acc += sweep;
    const gap = Math.min(5, sweep * 0.16);
    const a0 = ((start + gap / 2) * Math.PI) / 180;
    const a1 = ((start + sweep - gap / 2) * Math.PI) / 180;
    const large = sweep - gap > 180 ? 1 : 0;
    return {
      d: `M ${C + R * Math.cos(a0)} ${C + R * Math.sin(a0)} A ${R} ${R} 0 ${large} 1 ${C + R * Math.cos(a1)} ${C + R * Math.sin(a1)}`,
      color: RING_COLORS[i % RING_COLORS.length],
    };
  });
  const nodes = Array.from({ length: 30 }, (_, i) => {
    const angle = ((i * 137.5 + 18) * Math.PI) / 180;
    const radius = 126 + ((i * 29) % 3) * 17 + ((i * 13) % 7);
    return {
      x: C + radius * Math.cos(angle),
      y: C + radius * Math.sin(angle),
      r: 1.4 + ((i * 7) % 3) * 0.7,
      gold: i % 4 === 0,
    };
  });
  const links = [];
  nodes.forEach((n, i) => {
    const a = nodes[(i + 1) % nodes.length];
    const b = nodes[(i + 6) % nodes.length];
    links.push({ x1: n.x, y1: n.y, x2: a.x, y2: a.y });
    if (i % 2 === 0) links.push({ x1: n.x, y1: n.y, x2: b.x, y2: b.y });
    const ringAngle = Math.atan2(n.y - C, n.x - C);
    links.push({
      x1: n.x, y1: n.y,
      x2: C + (R + 9) * Math.cos(ringAngle),
      y2: C + (R + 9) * Math.sin(ringAngle),
    });
  });
  const caption = state.lang === "ar" ? center.pctCaptionAr : center.pctCaptionEn;
  const valueLabel = state.lang === "ar" ? center.valueLabelAr : center.valueLabelEn;
  const valueText = center.valueText ?? `EGP ${fmt(center.value)}`;
  return `
  <div class="center-wrap">
    <div class="center-circle">
      <svg viewBox="0 0 360 360" role="img" aria-label="${esc(caption)} ${esc(pct(center.pctValue))}">
        <defs>
          <radialGradient id="coreGlow" cx="42%" cy="38%" r="72%">
            <stop offset="0%" stop-color="#7c3f16"/>
            <stop offset="38%" stop-color="#134e4a"/>
            <stop offset="78%" stop-color="#04252b"/>
            <stop offset="100%" stop-color="#02161b"/>
          </radialGradient>
        </defs>
        ${links.map((l) => `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="rgba(147,184,176,0.34)" stroke-width="0.8"/>`).join("")}
        ${nodes.map((n) => `<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${n.gold ? "#e3b959" : "#99f6e4"}" opacity="0.85"/>`).join("")}
        <circle cx="${C}" cy="${C}" r="${R - 16}" fill="url(#coreGlow)" stroke="rgba(94,234,212,0.35)" stroke-width="1"/>
        ${arcs.map((a) => `<path d="${a.d}" fill="none" stroke="${a.color}" stroke-width="13" opacity="0.95"/>`).join("")}
      </svg>
      <div class="center-text">
        <span class="center-pct" dir="ltr" data-countup="${center.pctValue}" data-countup-format="pct">${esc(center.pctValue.toLocaleString("en-US", { maximumFractionDigits: 1 }))}%</span>
        <span class="center-caption">${esc(caption)}</span>
      </div>
    </div>
    <div class="center-value">
      <p class="amount" dir="ltr">${esc(valueText)}</p>
      <p class="label">${esc(valueLabel)}${state.lang === "en" ? ", " : "، "}${esc(ui().periodLong[state.period])}</p>
    </div>
  </div>`;
}

function nodeCard(node, { selected, dimmed, index, small, column }) {
  const barPct = node.pctValue == null ? 0 : Math.min(100, Math.max(0, node.pctValue));
  const tone = selected ? "#e3b959" : TONE[node.tone] ?? TONE.teal;
  const valueHtml = node.valueText
    ? `<span dir="ltr">${esc(T(node.valueText))}</span>`
    : `<span dir="ltr">${esc(fmt(node.value))}<span class="egp">EGP</span></span>`;
  const aria = `${T(node.label)} — ${node.valueText ? T(node.valueText) : money(node.value)}` +
    (node.pctValue != null ? ` — ${T(node.pctLabel)} ${pct(node.pctValue)}` : "") +
    (node.drillable ? ` — ${ui().drillHint}` : "");
  return `
  <button type="button" class="node-card${small ? " small" : ""}${dimmed ? " dimmed" : ""}"
    data-action="node" data-column="${column}" data-id="${esc(node.id)}"
    data-node-key="${column}-${esc(node.id)}"
    aria-pressed="${selected}" aria-label="${esc(aria)}"
    style="animation-delay:${0.12 + index * 0.08}s;
      background:${selected
        ? "linear-gradient(155deg, rgba(227,185,89,0.20), rgba(10,52,56,0.88) 58%)"
        : "linear-gradient(155deg, rgba(18,72,76,0.62), rgba(5,34,40,0.82))"};
      border:1px solid ${selected ? "rgba(227,185,89,0.85)" : "rgba(94,234,212,0.18)"};
      box-shadow:${selected
        ? "0 0 0 1px rgba(227,185,89,0.35), 0 14px 34px rgba(0,0,0,0.45), 0 0 26px rgba(227,185,89,0.14)"
        : "0 10px 26px rgba(0,0,0,0.35)"}">
    <span class="node-top">
      <span class="node-label">
        <span class="dot" style="background:${tone};box-shadow:0 0 8px ${tone}"></span>
        <span class="name">${esc(T(node.label))}</span>
      </span>
      ${node.pctValue != null ? `<span class="node-pct" dir="ltr" style="color:${selected ? "#f0d48a" : tone}">${esc(pct(node.pctValue))}</span>` : ""}
    </span>
    <span class="node-value">${valueHtml}</span>
    <span class="node-sub">${esc(T(node.sub))}</span>
    <span class="node-bar"><span style="width:${Math.max(barPct, node.value > 0 ? 2 : 0)}%;background:${selected
      ? "linear-gradient(90deg, #f0d48a, #fb923c)"
      : `linear-gradient(90deg, ${tone}88, ${tone})`}"></span></span>
  </button>`;
}

function barTrend(points, kind) {
  if (!points?.length) {
    return `<p class="trend-empty">${esc(T("لا توجد نقاط اتجاه في الفترة دي."))}</p>`;
  }
  const max = Math.max(...points.map((p) => p.value), 0);
  const avg = points.reduce((s, p) => s + p.value, 0) / points.length;
  const peakIdx = points.reduce((best, p, i) => (p.value > (points[best]?.value ?? 0) ? i : best), 0);
  const W = 320;
  const H = 138;
  const pad = 6;
  const base = H - 20;
  const bw = (W - pad * 2) / points.length;
  const y = (v) => (max > 0 ? base - (Math.max(0, v) / max) * (base - 22) : base);
  const bars = points.map((p, i) => {
    const h = Math.max(0, base - y(p.value));
    const fill = kind === "bars"
      ? p.value > 0 ? "#fb923c" : "rgba(94,234,212,0.14)"
      : i === peakIdx ? "#fb923c" : "#2dd4bf";
    return `<g>
      <rect x="${pad + i * bw + Math.min(5, bw * 0.18)}" y="${y(p.value)}"
        width="${Math.max(5, bw - Math.min(10, bw * 0.36))}" height="${h}" rx="3"
        fill="${fill}" opacity="${kind === "line" && i !== peakIdx ? 0.82 : 1}"
        class="anim-bar" style="animation-delay:${i * 0.05}s;transform-box:fill-box"/>
      <text x="${pad + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="8.5" fill="#93b8b0">${esc(T(p.label))}</text>
      ${(i === peakIdx || kind === "bars") && p.value > 0
        ? `<text x="${pad + i * bw + bw / 2}" y="${y(p.value) - 5}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#eef7f2">${esc(fmt(p.value))}</text>`
        : ""}
    </g>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T("رسم الاتجاه بالأعمدة"))}">
    ${bars}
    ${kind === "line" && avg > 0
      ? `<line x1="${pad}" x2="${W - pad}" y1="${y(avg)}" y2="${y(avg)}" stroke="#e3b959" stroke-width="1.6" stroke-dasharray="5 4"/>`
      : ""}
    <line x1="${pad}" x2="${W - pad}" y1="${base}" y2="${base}" stroke="rgba(94,234,212,0.25)" stroke-width="1"/>
  </svg>`;
}

function tickBar(value) {
  const ticks = 36;
  const filled = Math.round((Math.min(100, Math.max(0, value)) / 100) * ticks);
  return `<div class="tick-bar" aria-hidden="true">${Array.from({ length: ticks }, (_, i) => `
    <span style="height:${i < filled ? 18 : 12}px;background:${i < filled
      ? "linear-gradient(180deg, #fbbf24, #f97316)"
      : "rgba(238,247,242,0.16)"};transition-delay:${i * 14}ms"></span>`).join("")}
  </div>`;
}

function detailPanel(d, view) {
  const crumb = [
    ui().tabs[state.tab],
    view.detailNode && view.activeSel1 ? T(view.activeSel1.label) : null,
    view.sel2 ? T(view.sel2.label) : null,
    view.sel3 ? T(view.sel3.label) : null,
    ui().periodLong[state.period],
  ].filter(Boolean).join(" › ");
  return `
  <aside class="detail" aria-label="${esc(ui().detailPanel)}">
    <p class="crumb-line">${esc(crumb)}</p>
    <h2>${esc(T(d.title))}</h2>
    ${d.subtitle ? `<p class="subtitle">${esc(T(d.subtitle))}</p>` : ""}
    ${d.sharePct != null ? `
      <div class="detail-share">
        <div class="row">
          <span class="big-pct" dir="ltr" data-countup="${d.sharePct}" data-countup-format="pct">${esc(d.sharePct.toLocaleString("en-US", { maximumFractionDigits: 1 }))}%</span>
          <span class="share-label">${esc(T(d.shareLabel))}</span>
        </div>
        ${tickBar(d.sharePct)}
      </div>` : ""}
    <dl class="detail-stats">
      ${d.stats.slice(0, 6).map((s) => `
        <div><dd>${esc(T(s.value))}</dd><dt>${esc(T(s.label))}</dt></div>`).join("")}
    </dl>
    ${d.stats.length > 6 ? `
      <dl class="detail-stats-extra">
        ${d.stats.slice(6).map((s) => `
          <div class="row"><dt>${esc(T(s.label))}</dt><dd>${esc(T(s.value))}</dd></div>`).join("")}
      </dl>` : ""}
    <div class="trend-head">
      <h3>${esc(T(d.trendTitle))}</h3>
      <span class="note">${esc(T(d.trendNote))}</span>
    </div>
    <div class="trend-chart">${barTrend(d.trend, d.trendKind)}</div>
    ${d.list?.length ? `
      <div class="detail-list">
        <h3>${esc(T(d.listTitle))}</h3>
        <ul>${d.list.map((item, i) => `
          <li>
            <span class="item-label">
              <span class="dot" style="background:${i === 0 ? "#e3b959" : "#2dd4bf"}"></span>
              <span class="name">${esc(T(item.label))}</span>
            </span>
            <span class="item-value">${esc(T(item.value))}</span>
          </li>`).join("")}
        </ul>
      </div>` : ""}
    ${d.insights?.length ? `
      <div class="detail-insights">
        ${d.insights.slice(0, 5).map((line) => `<p>${esc(T(line))}</p>`).join("")}
      </div>` : ""}
    ${d.links?.length ? `
      <div class="detail-list">
        <ul>${d.links.map((l) => `
          <li><a href="${esc(l.url)}" target="_blank" rel="noreferrer"
            style="color:#99f6e4;font-weight:800;text-decoration:none">${esc(T(l.label))} ↗</a></li>`).join("")}
        </ul>
      </div>` : ""}
  </aside>`;
}

/* ---------------- search ---------------- */

function searchResults() {
  const data = state.data;
  const q = state.query.trim();
  if (!data || q.length < 2) return [];
  const hits = [];
  const includes = (s) => s.toLowerCase().includes(q.toLowerCase());
  for (const r of data.categories) {
    if (includes(r.label) || includes(T(r.label))) hits.push({
      label: r.label, hint: "فئة — الربح",
      go: () => {
        state.tab = "profit";
        state.sel1 = level1Nodes(data, "profit")[0] ?? null;
        const node = catNode(r, "revenue", data.totals.revenue);
        state.sel2 = node; state.sel3 = null; state.detailNode = node;
      },
    });
  }
  for (const r of data.products) {
    if (includes(r.label)) hits.push({
      label: r.label, hint: `منتج — ${productCategory(r)}`,
      go: () => {
        state.tab = "profit";
        state.sel1 = level1Nodes(data, "profit")[0] ?? null;
        state.sel2 = catNode(
          data.categories.find((c) => c.label === productCategory(r)) ?? r,
          "revenue", data.totals.revenue,
        );
        const node = prodNode(r);
        state.sel3 = node; state.detailNode = node;
      },
    });
  }
  for (const r of data.customers) {
    if (includes(r.label)) hits.push({
      label: r.label, hint: "عميل — العملاء",
      go: () => {
        state.tab = "customers";
        const node = custNode(r);
        state.sel1 = node; state.sel2 = null; state.sel3 = null; state.detailNode = node;
      },
    });
  }
  for (const p of data.collections.priorities) {
    if (includes(p.customerName)) hits.push({
      label: p.customerName, hint: `تحصيل — مستحق ${money(p.outstanding)}`,
      go: () => {
        state.tab = "collections";
        state.sel1 = level1Nodes(data, "collections").find((n) => {
          const [lo, hi] = agingRange(n.agingKey ?? "");
          return p.oldestDaysLate >= lo && p.oldestDaysLate <= hi;
        }) ?? null;
        const node = prioNode(data, p);
        state.sel2 = null; state.sel3 = node; state.detailNode = node;
      },
    });
  }
  for (const s of data.suppliers ?? []) {
    if (includes(s.name)) hits.push({
      label: s.name, hint: "مورد — المشتريات",
      go: () => {
        state.tab = "purchasing";
        const node = moduleLevel1(data, "purchasing").find((n) => n.id === `sup-${s.id}`) ?? null;
        state.sel1 = node; state.sel2 = null; state.sel3 = null; state.detailNode = node;
      },
    });
  }
  for (const inv of data.invoices) {
    if (includes(inv.number)) hits.push({
      label: inv.number, hint: "فاتورة — المبيعات",
      go: () => {
        state.tab = "sales";
        const parent = moduleLevel1(data, "sales").find((n) => n.id === `sales-${inv.status}`) ?? null;
        const node = parent?.children?.find((c) => c.id === `inv-${inv.id}`) ?? null;
        state.sel1 = parent; state.sel2 = null; state.sel3 = node; state.detailNode = node ?? parent;
      },
    });
  }
  for (const p of data.purchaseInvoices ?? []) {
    if (includes(p.number)) hits.push({
      label: p.number, hint: "فاتورة — المشتريات",
      go: () => {
        state.tab = "purchasing";
        const parent = moduleLevel1(data, "purchasing").find((n) => n.id === `sup-${p.supplierId}`) ?? null;
        const node = parent?.children?.find((c) => c.id === `pinv-${p.id}`) ?? null;
        state.sel1 = parent; state.sel2 = null; state.sel3 = node; state.detailNode = node ?? parent;
      },
    });
  }
  return hits.slice(0, 8);
}

/* ---------------- render ---------------- */


/* ---------------- first screen ---------------- */

function heroSection() {
  const data = state.data;
  if (!data) return "";
  const u = ui();
  const t = data.totals || {};
  const c = data.collections || {};
  const cats = (data.categories || []).filter((x) => x.revenue > 0);
  const inv = (n) => `${n} ${n === 1 ? u.invoiceWordOne : u.invoiceWord}`;
  const ch = data.comparable === true && data.change ? data.change : null;
  const delta = (v) => (ch && Number.isFinite(v) ? v : null);
  const deltaHtml = (v) => {
    const d = delta(v);
    if (d === null || Math.abs(d) < 0.05) return "";
    const up = d >= 0;
    return `<span class="hero-delta ${up ? "up" : "down"}" title="${esc(u.heroVsPrev)}">${up ? "↑" : "↓"} ${Math.abs(d).toFixed(1)}%</span>`;
  };
  const tiles = [];

  let marginAction = null;
  const byMargin = cats.filter((x) => Number.isFinite(x.marginPct)).slice().sort((a, b) => a.marginPct - b.marginPct);
  if (byMargin.length) {
    marginAction = `${u.heroAction.thinnest}: ${T(byMargin[0].label)} · ${pct(byMargin[0].marginPct)}`;
  }
  tiles.push({
    key: "margin", label: u.hero.margin, value: pct(t.marginPct), delta: deltaHtml(ch ? ch.marginPct : null),
    meaning: u.heroMeaning.margin, action: marginAction,
  });

  let overdueAction = null;
  const pr = (c.priorities || []).filter((x) => x.overdue > 0).sort((a, b) => b.overdue - a.overdue)[0];
  if (pr) {
    const dso = Number.isFinite(c.dso) && c.dso > 0 ? ` · ${u.dso} ${c.dso.toFixed(1)} ${u.daysShort}` : "";
    overdueAction = `${u.heroAction.largestOverdue}: ${pr.customerName} · EGP ${fmt(pr.overdue)} · ${inv(pr.overdueInvoices)}${dso}`;
  }
  tiles.push({
    key: "overdue", label: u.hero.overdue, value: `EGP ${fmt(c.overdue)}`,
    sub: Number.isFinite(c.overdueCount) && c.overdueCount > 0 ? inv(c.overdueCount) : null,
    meaning: u.heroMeaning.overdue, action: overdueAction,
  });

  let salesAction = null;
  if (cats.length > 1) {
    const byRev = cats.slice().sort((a, b) => b.revenue - a.revenue);
    const best = byRev[0], worst = byRev[byRev.length - 1];
    salesAction = `${u.heroAction.best}: ${T(best.label)} · EGP ${fmt(best.revenue)} — ${u.heroAction.worst}: ${T(worst.label)} · EGP ${fmt(worst.revenue)}`;
  }
  tiles.push({
    key: "sales", label: u.hero.sales, value: `EGP ${fmt(t.revenue)}`, delta: deltaHtml(ch ? ch.revenue : null),
    sub: Number.isFinite(t.invoiceCount) && t.invoiceCount > 0 ? inv(t.invoiceCount) : null,
    meaning: u.heroMeaning.sales, action: salesAction,
  });

  const low = (data.stock || [])
    .filter((x) => x.isActive !== false && x.reorderLevel > 0 && x.stockQty <= x.reorderLevel)
    .sort((a, b) => (a.stockQty - a.reorderLevel) - (b.stockQty - b.reorderLevel));
  const stockLine = low.length
    ? `${u.heroStock}: ${low.length} ${u.heroAction.belowReorder} — ${u.heroStockHint} ${low.slice(0, 3).map((x) => `${fmt(x.stockQty)}/${fmt(x.reorderLevel)}`).join(" · ")}`
    : null;

  return `
  <section class="hero" aria-label="${esc(u.heroKicker)}">
    <div class="hero-grid">
      ${tiles.map((x) => `
        <article class="hero-card" data-hero="${x.key}">
          <p class="hero-label">${esc(x.label)}</p>
          <p class="hero-value-line" dir="ltr"><span class="hero-value">${esc(x.value)}</span>${x.delta || ""}</p>
          ${x.sub ? `<p class="hero-sub">${esc(x.sub)}</p>` : ""}
          <p class="hero-meaning">${esc(x.meaning)}</p>
          ${x.action ? `<p class="hero-action"><span class="flip-ltr" style="display:inline-flex">${ICONS.arrow}</span> ${esc(x.action)}</p>` : ""}
        </article>`).join("")}
    </div>
    ${stockLine ? `<p class="hero-stock">${esc(stockLine)}</p>` : ""}
    <button type="button" class="hero-expand gold-pill" data-action="expand" aria-expanded="${state.expanded}">
      ${esc(state.expanded ? u.heroCollapse : u.heroExpand)}
    </button>
  </section>`;
}

function render() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  setLang(state.lang);
  const view = state.data ? derive() : null;
  const u = ui();
  const data = state.data;
  const hits = searchResults();

  app.innerHTML = `
  <main class="page">
    <header class="topbar">
      <div class="brand">
        <div class="logo" dir="ltr">
          <span class="logo-erp">ERP</span>
          <span class="logo-analysis">ANALYSIS</span>
        </div>
        <div class="headline">
          <p class="small">${esc(view ? `${view.head.small}${state.lang === "en" ? ", " : "، "}${u.periodLong[state.period]}` : u.periodLong[state.period])}${data ? ` · ${esc(T(`${data.from} ← ${data.to}`))}` : ""}</p>
          <h1>${esc(view?.head.big ?? "ERP")}</h1>
        </div>
      </div>
      <div class="controls">
        <div class="pill-group" role="group" aria-label="${esc(u.periodLabel)}">
          ${PERIODS.map((p) => `
            <button type="button" data-action="period" data-period="${p}"
              aria-pressed="${state.period === p}"
              class="${state.period === p ? "gold-pill" : ""}">${esc(u.periods[p])}</button>`).join("")}
        </div>
        <div class="search-wrap">
          <span class="search-icon">${ICONS.search}</span>
          <input id="search-input" aria-label="${esc(u.searchLabel)}"
            placeholder="${esc(u.search)}" value="${esc(state.query)}" autocomplete="off"/>
          ${state.query ? `<button type="button" class="search-clear" data-action="clear-search" aria-label="${esc(u.clearSearch)}">${ICONS.x}</button>` : ""}
          ${hits.length ? `
            <ul class="search-results">
              ${hits.map((h, i) => `
                <li><button type="button" data-action="search-hit" data-index="${i}">
                  <span>${esc(T(h.label))}</span><span class="hint">${esc(T(h.hint))}</span>
                </button></li>`).join("")}
            </ul>` : ""}
          ${state.query.trim().length >= 2 && hits.length === 0 && data
            ? `<p class="search-empty">${esc(u.noResults(state.query.trim()))}</p>` : ""}
        </div>
        <button type="button" class="pill-btn" data-action="replay">${ICONS.play} ${esc(u.replay)}</button>
        <button type="button" class="pill-btn" data-action="refresh" aria-label="${esc(u.refresh)}" title="${esc(u.refresh)}" ${state.refreshing || state.loading ? "disabled" : ""}>
          <span class="${state.refreshing ? "spin" : ""}" style="display:inline-flex">${ICONS.refresh}</span>
        </button>
        <button type="button" class="pill-btn" data-action="lang">${esc(u.langToggle)}</button>
      </div>
    </header>

    ${heroSection()}

    ${state.expanded ? `<nav class="tabs" aria-label="${esc(u.sections)}">
      <div class="tabs-inner">
        ${TABS.map((id) => `
          <button type="button" data-action="tab" data-tab="${id}"
            aria-pressed="${state.tab === id}"
            class="${state.tab === id ? "gold-pill" : ""}">${esc(u.tabs[id])}</button>`).join("")}
      </div>
    </nav>` : ""}

    ${state.expanded && view ? `
    <div class="crumbs">
      ${(view.sel2 || view.sel3 || view.detailNode) ? `
        <button type="button" class="back-btn" data-action="back" aria-label="${esc(u.back)}">
          <span class="flip-ltr" style="display:inline-flex">${ICONS.arrow}</span> ${esc(u.back)}
        </button>` : ""}
      <button type="button" class="crumb-btn ${!view.detailNode ? "active-root" : ""}" data-action="crumb-root">
        ${esc(u.tabs[state.tab])}
      </button>
      ${view.activeSel1 && view.detailNode ? `
        <span class="crumb-sep"><span class="flip-ltr" style="display:inline-flex">${ICONS.chevron}</span>
          <button type="button" class="crumb-btn ${!view.sel2 && !view.sel3 ? "active" : ""}" data-action="crumb-1">
            ${esc(T(view.activeSel1.label))}
          </button>
        </span>` : ""}
      ${view.sel2 ? `
        <span class="crumb-sep"><span class="flip-ltr" style="display:inline-flex">${ICONS.chevron}</span>
          <button type="button" class="crumb-btn ${!view.sel3 ? "active" : ""}" data-action="crumb-2">
            ${esc(T(view.sel2.label))}
          </button>
        </span>` : ""}
      ${view.sel3 ? `
        <span class="crumb-sep"><span class="flip-ltr" style="display:inline-flex">${ICONS.chevron}</span>
          <span class="crumb-current">${esc(T(view.sel3.label))}</span>
        </span>` : ""}
      <span class="crumb-hint">${esc(u.hint[state.tab])}</span>
    </div>` : ""}

    ${state.refreshing && data ? `
      <div class="banner banner-warn anim-fade" role="status">
        <span class="spin" style="display:inline-flex">${ICONS.refresh}</span>
        <span>${esc(u.refreshing)}</span>
      </div>` : ""}
    ${state.staleError && data ? `
      <div class="banner banner-warn anim-fade" role="status">
        ${ICONS.alert}
        <span>${esc(u.staleNote(fmtDateTime(data.fetchedAt)))}</span>
      </div>` : ""}

    ${state.loading && !data ? `
      <div class="loading" role="status">
        <div class="pulse-circle"></div>
        <p>${esc(u.loading)}</p>
      </div>` : ""}

    ${!state.loading && !data && state.error ? `
      <div class="error-box anim-fade" role="alert">
        ${ICONS.alert}
        <h2>${esc(u.errorTitle)}</h2>
        <p>${esc(state.error.message ?? "")} ${esc(u.errorBody)}</p>
        <button type="button" class="retry-btn gold-pill" data-action="refresh">${esc(u.retry)}</button>
      </div>` : ""}

    ${state.expanded && view ? `
    <div class="main-grid">
      <div class="stage" id="stage">
        <svg class="connectors" id="connectors" aria-hidden="true"></svg>
        <section class="kpi-section" aria-label="${esc(u.mainKpi)}">
          <div data-node-key="circle">${centerCircle(view.center, view.col1.map((n) => n.value))}</div>
        </section>
        <section class="col-section" aria-label="${esc(u.level1)}">
          ${view.col1.map((n, i) => nodeCard(n, {
            selected: n.id === view.activeSel1?.id,
            dimmed: view.activeSel1 != null && n.id !== view.activeSel1.id,
            index: i, column: 1,
          })).join("")}
        </section>
        <section class="col-section level2" aria-label="${esc(u.level2)}">
          ${view.col2.map((n, i) => nodeCard(n, {
            selected: n.id === view.sel3?.id,
            dimmed: view.sel3 != null && n.id !== view.sel3.id,
            index: i, small: true, column: 2,
          })).join("")}
          ${view.col2.length === 0 ? `<p class="empty-level anim-fade">${esc(u.emptyLevel)}</p>` : ""}
        </section>
      </div>
      ${detailPanel(view.detail, view)}
    </div>` : ""}

    <footer class="footer">
      <span class="credit">
        <span class="name">${esc(u.credit)}</span>
        ${esc(u.creditSub)}
      </span>
      <span class="legend">
        <span><span class="dot" style="background:#2dd4bf"></span> ${esc(u.legendTeal)}</span>
        <span><span class="dot" style="background:#fb923c"></span> ${esc(u.legendOrange)}</span>
        <span><span class="dot" style="background:#e3b959"></span> ${esc(u.legendGold)}</span>
      </span>
      ${data ? `
      <span class="source-line">
        <a href="${ERP_BASE}" target="_blank" rel="noreferrer">${esc(u.source)} ${ICONS.external}</a>
        <span>${esc(u.fetched)}: ${esc(fmtDateTime(data.fetchedAt))}</span>
        ${state.refreshing
          ? `<span class="busy-dot">● ${esc(u.refreshing)}</span>`
          : `<span class="live-dot">● ${esc(u.live)}</span>`}
        <span dir="ltr" class="totals">EGP ${esc(fmt(data.totals.revenue))} · ${esc(pct(data.totals.marginPct))}</span>
      </span>` : ""}
    </footer>
  </main>`;

  bindEvents(hits, view);
  requestAnimationFrame(() => drawConnectors(view));
  if (state.replay) {
    state.replay = false;
    runCountUps();
  }
}

/* ---------------- connectors ---------------- */

function drawConnectors(view) {
  const stage = document.getElementById("stage");
  const svg = document.getElementById("connectors");
  if (!stage || !svg || !view || window.innerWidth < 1024) return;
  const sr = stage.getBoundingClientRect();
  const el = (key) => stage.querySelector(`[data-node-key="${CSS.escape(key)}"]`);
  const edge = (key, towardX) => {
    const node = el(key);
    if (!node) return null;
    const r = node.getBoundingClientRect();
    const cx = r.left + r.width / 2 - sr.left;
    return {
      x: towardX < cx ? r.left - sr.left : r.right - sr.left,
      y: r.top + r.height / 2 - sr.top,
      cx,
    };
  };
  const link = (id, fromKey, toKey, hot) => {
    const toEl = el(toKey);
    const fromEl = el(fromKey);
    if (!toEl || !fromEl) return null;
    const tr = toEl.getBoundingClientRect();
    const fr = fromEl.getBoundingClientRect();
    const toCx = tr.left + tr.width / 2 - sr.left;
    const fromCx = fr.left + fr.width / 2 - sr.left;
    let s = edge(fromKey, toCx);
    if (fromKey === "circle" && s) {
      const size = Math.min(fr.width, 308);
      const cx = fr.left + fr.width / 2 - sr.left;
      const cy = fr.top - sr.top + size / 2;
      const dir = toCx < cx ? -1 : 1;
      s = { x: cx + dir * size * 0.36, y: cy, cx };
    }
    const t = edge(toKey, fromCx);
    if (!s || !t) return null;
    const dx = (t.x - s.x) / 2;
    return {
      id, hot, sx: s.x, sy: s.y, tx: t.x, ty: t.y,
      d: `M ${s.x} ${s.y} C ${s.x + dx} ${s.y}, ${t.x - dx} ${t.y}, ${t.x} ${t.y}`,
    };
  };
  const paths = [
    ...view.col1.map((n) => link(`c-${n.id}`, "circle", `1-${n.id}`, n.id === view.activeSel1?.id)),
    ...(view.activeSel1
      ? view.col2.map((n) => link(`s-${n.id}`, `1-${view.activeSel1.id}`, `2-${n.id}`, view.sel3 == null || n.id === view.sel3.id))
      : []),
  ].filter(Boolean);
  svg.setAttribute("width", sr.width);
  svg.setAttribute("height", sr.height);
  svg.setAttribute("viewBox", `0 0 ${sr.width} ${sr.height}`);
  svg.innerHTML = paths.map((p, i) => `
    <g>
      <path d="${p.d}" fill="none" pathLength="1" class="branch-path"
        stroke="${p.hot ? "#e3b959" : "rgba(153,246,228,0.78)"}"
        stroke-width="${p.hot ? 2.2 : 1.4}" stroke-linecap="round"
        style="animation-delay:${0.15 + i * 0.07}s"/>
      <circle cx="${p.sx}" cy="${p.sy}" r="2.6" fill="${p.hot ? "#e3b959" : "#99f6e4"}" opacity="0.9"/>
      <circle cx="${p.tx}" cy="${p.ty}" r="2.6" fill="${p.hot ? "#e3b959" : "#99f6e4"}" opacity="0.9"/>
    </g>`).join("");
}

let resizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (state.data) drawConnectors(derive());
  }, 120);
});

/* ---------------- count-up (replay only; exact figures otherwise) ---------------- */

function runCountUps() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("[data-countup]").forEach((node) => {
    const target = Number(node.dataset.countup);
    if (!Number.isFinite(target)) return;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.max(0, Math.min(1, (t - start) / 650));
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = `${(target * eased).toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => {
      node.textContent = `${target.toLocaleString("en-US", { maximumFractionDigits: 1 })}%`;
    }, 720);
  });
}

/* ---------------- events ---------------- */

function bindEvents(hits, view) {
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const next = document.getElementById("search-input");
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }

  app.querySelectorAll("[data-action]").forEach((node) => {
    node.addEventListener("click", () => {
      const action = node.dataset.action;
      if (action === "tab") {
        state.tab = node.dataset.tab;
        resetSelection();
        state.animKey++;
        render();
      } else if (action === "period") {
        state.period = node.dataset.period;
        resetSelection();
        state.animKey++;
        load(state.period);
      } else if (action === "lang") {
        state.lang = state.lang === "ar" ? "en" : "ar";
        localStorage.setItem(LANG_KEY, state.lang);
        state.animKey++;
        render();
      } else if (action === "expand") {
        state.expanded = !state.expanded;
        state.animKey++;
        render();
      } else if (action === "replay") {
        state.animKey++;
        state.replay = true;
        render();
      } else if (action === "refresh") {
        load(state.period, { force: true });
      } else if (action === "clear-search") {
        state.query = "";
        render();
        document.getElementById("search-input")?.focus();
      } else if (action === "search-hit") {
        const hit = hits[Number(node.dataset.index)];
        if (hit) {
          state.expanded = true;
          hit.go();
          state.query = "";
          state.animKey++;
          render();
        }
      } else if (action === "back" && view) {
        if (state.sel3) {
          state.sel3 = null;
          state.detailNode = view.sel2 ?? view.activeSel1;
        } else if (state.sel2) {
          state.sel2 = null;
          state.detailNode = view.activeSel1;
        } else if (state.detailNode) {
          state.detailNode = null;
        }
        state.animKey++;
        render();
      } else if (action === "crumb-root") {
        resetSelection();
        state.animKey++;
        render();
      } else if (action === "crumb-1" && view) {
        state.sel2 = null;
        state.sel3 = null;
        state.detailNode = view.activeSel1;
        render();
      } else if (action === "crumb-2" && view) {
        state.sel3 = null;
        state.detailNode = view.sel2;
        render();
      } else if (action === "node" && view) {
        const column = Number(node.dataset.column);
        const id = node.dataset.id;
        if (column === 1) {
          const target = view.col1.find((n) => n.id === id);
          if (!target) return;
          state.sel1 = target;
          state.sel2 = null;
          state.sel3 = null;
          state.detailNode = target;
        } else {
          const target = view.col2.find((n) => n.id === id);
          if (!target) return;
          if (target.drillable) {
            state.sel2 = target;
            state.sel3 = null;
          } else {
            state.sel3 = target;
          }
          state.detailNode = target;
        }
        render();
      }
    });
  });
}

render();
load(state.period);
