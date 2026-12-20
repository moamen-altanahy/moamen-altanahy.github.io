/* Production block for project pages.
   Reads /production.json and renders one project's production record: nine separate
   items, each with its real value and a link to the evidence behind it, plus the
   walkthrough video and the case study.
   Rules: a value is shown only when its entry is verified and carries an evidence URL.
   An item that is not done shows as Pending, an item that does not apply shows as
   Not applicable, so the three states are visibly different. Nothing else is drawn. */
(function () {
  "use strict";

  var ITEMS = [
    { key: "tests", en: "Tests", ar: "الاختبارات" },
    { key: "coverage", en: "Coverage", ar: "التغطية" },
    { key: "ci_cd", en: "CI and last run", ar: "التكامل وآخر تشغيل" },
    { key: "staging", en: "Staging", ar: "بيئة الاختبار" },
    { key: "security", en: "Security and audit log", ar: "الأمان وسجل التدقيق" },
    { key: "performance", en: "Measured performance", ar: "الأداء المقاس" },
    { key: "monitoring", en: "Monitoring and backup restore", ar: "المراقبة واستعادة النسخة" },
    { key: "docs", en: "Documentation", ar: "التوثيق" },
    { key: "seed_data", en: "Seed data and edge cases", ar: "بيانات التشغيل والحالات الصعبة" }
  ];

  var CSS =
    ".prod{margin:26px 0 8px;padding:18px 18px 14px;border:1px solid #dbe3e6;border-radius:14px;background:#fff;font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif;color:#1f2a30}" +
    ".prod[hidden]{display:none}" +
    ".prod h2{margin:0;padding:0;border:0;background:none;font-size:1.15rem;line-height:1.3}" +
    ".prod .prod-ar{display:block;font-size:.95rem;font-weight:600;color:#52636d;margin:2px 0 0}" +
    ".prod .prod-when{color:#52636d;font-size:.82rem;margin:6px 0 14px}" +
    ".prod ol.prod-items{list-style:none;margin:0 0 14px;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;counter-reset:item}" +
    ".prod ol.prod-items li{display:grid;grid-template-columns:22px 1fr;gap:9px;padding:10px 12px;border:1px solid #e4ecee;border-radius:11px;background:#f8fbfb}" +
    ".prod ol.prod-items li .prod-mark{width:20px;height:20px;border-radius:50%;text-align:center;font-size:12px;line-height:20px;font-weight:700}" +
    ".prod li.is-verified .prod-mark{background:#0f766e;color:#fff}" +
    ".prod li.is-pending{border-style:dashed;background:#fcfcfc}" +
    ".prod li.is-pending .prod-mark{background:#fff;color:#8a979e;border:1px solid #c9d4d8}" +
    ".prod li.is-na{background:#fbfbfb}" +
    ".prod li.is-na .prod-mark{background:#e6ebed;color:#5d6b72}" +
    ".prod .prod-name{display:block;font-weight:600;font-size:.9rem;line-height:1.25}" +
    ".prod .prod-name small{display:block;font-weight:500;color:#52636d;font-size:.78rem}" +
    ".prod .prod-val{display:block;border:0;background:none;padding:0;font-size:.86rem;margin-top:4px;line-height:1.35}" +
    ".prod .prod-val.muted{color:#7a888f;font-style:italic}" +
    ".prod .prod-note{display:block;border:0;background:none;padding:0;color:#52636d;font-size:.76rem;line-height:1.35;margin-top:3px}" +
    ".prod .prod-ev{display:inline-block;font-size:.76rem;color:#0f766e;margin-top:4px}" +
    ".prod .prod-links{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 0}" +
    ".prod .prod-links a{display:inline-block;padding:7px 12px;border-radius:9px;border:1px solid #0f766e;color:#0f766e;text-decoration:none;font-size:.86rem}" +
    ".prod .prod-links span.pend{padding:7px 12px;border-radius:9px;border:1px dashed #c9d4d8;color:#7a888f;font-size:.84rem}" +
    ".prod .prod-src{margin:12px 0 0;color:#52636d;font-size:.78rem}" +
    "@media (max-width:520px){.prod{padding:14px 12px 12px}.prod ol.prod-items{grid-template-columns:1fr;gap:8px}.prod ol.prod-items li{padding:9px 10px}.prod .prod-links a,.prod .prod-links span.pend{width:100%;text-align:center}.prod h2{font-size:1.05rem}}";

  function styled() {
    if (document.getElementById("prod-css")) return;
    var s = document.createElement("style");
    s.id = "prod-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function stateOf(axis) {
    if (!axis) return "pending";
    if (axis.status === "not_applicable") return "na";
    if (axis.status === "verified" && axis.evidence) return "verified";
    return "pending";
  }

  function row(item, axis) {
    var state = stateOf(axis);
    var li = el("li", "is-" + state);
    li.setAttribute("data-axis", item.key);
    var mark = el("span", "prod-mark", state === "verified" ? "\u2713" : state === "na" ? "\u2013" : "\u00b7");
    li.appendChild(mark);

    var body = el("div");
    var name = el("span", "prod-name", item.en);
    var ar = el("small", null, item.ar);
    ar.setAttribute("dir", "rtl");
    ar.setAttribute("lang", "ar");
    name.appendChild(ar);
    body.appendChild(name);

    if (state === "verified") {
      body.appendChild(el("span", "prod-val", axis.value || "Done"));
      var ev = el("a", "prod-ev", "Evidence");
      ev.href = axis.evidence;
      ev.rel = "noopener";
      body.appendChild(ev);
      if (axis.note) body.appendChild(el("span", "prod-note", axis.note));
    } else if (state === "na") {
      body.appendChild(el("span", "prod-val muted", "Not applicable" + (axis.note ? ": " + axis.note : "")));
    } else {
      body.appendChild(el("span", "prod-val muted", "Pending"));
      if (axis && axis.note) body.appendChild(el("span", "prod-note", axis.note));
    }
    li.appendChild(body);
    return li;
  }

  function render(box, entry) {
    var frag = document.createDocumentFragment();

    var h = el("h2", null, "Built to a production standard");
    var hAr = el("span", "prod-ar", "مبني بمعايير الإنتاج");
    hAr.setAttribute("dir", "rtl");
    hAr.setAttribute("lang", "ar");
    h.appendChild(hAr);
    frag.appendChild(h);

    frag.appendChild(el("p", "prod-when",
      "Checked against the live deployment" + (entry.verified_at ? " on " + entry.verified_at.slice(0, 10) : "") +
      ". Every value links to the evidence behind it."));
    if (entry.build_note) frag.appendChild(el("p", "prod-when", entry.build_note));

    var list = el("ol", "prod-items");
    var axes = entry.axes || {};
    ITEMS.forEach(function (item) { list.appendChild(row(item, axes[item.key])); });
    frag.appendChild(list);

    // Live refresh: read the project's own status.json at page load and, for rows that are
    // already verified, show the number it serves right now. The committed copy stays as the
    // fallback, and the line under the list says which one answered.
    if (entry.status_url) {
      var src = el("p", "prod-when prod-src", "Numbers: committed copy.");
      frag.appendChild(src);
      liveRefresh(entry, list, src);
    }

    var links = el("div", "prod-links");
    function extra(label, obj) {
      if (obj && obj.url) {
        var a = el("a", null, label);
        a.href = obj.url;
        a.rel = "noopener";
        links.appendChild(a);
      } else {
        links.appendChild(el("span", "pend", label + ": pending"));
      }
    }
    extra("Open the live app", entry.app);
    extra("Watch the walkthrough", entry.video);
    extra("Read the case study", entry.case_study);
    if (entry.guided) {
      var g = el("a", null, "Try the guided walkthrough");
      g.href = entry.guided.url;
      g.rel = "noopener";
      links.appendChild(g);
    }
    frag.appendChild(links);

    box.textContent = "";
    box.appendChild(frag);
    box.hidden = false;
  }


  function fmtTests(t) {
    if (!t || t.total == null) return null;
    return t.passed === t.total ? (t.passed + " tests, " + t.passed + " passing")
      : (t.total + " tests, " + t.passed + " passing");
  }
  function fmtCov(c) {
    if (!c || c.lines == null) return null;
    var v = c.lines + "% of statements and lines";
    if (c.branches != null && c.branches !== c.lines) v += ", " + c.branches + "% of branches";
    return v;
  }
  function fmtPerf(l) {
    if (!l || l.p95Ms == null) return null;
    return "p95 " + l.p95Ms + " ms over " + (l.requests != null ? l.requests : "?") +
      " requests, " + (l.errors != null ? l.errors : "?") + " errors";
  }
  function liveRefresh(entry, list, src) {
    var url = entry.status_url;
    fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (st) {
        var live = { tests: fmtTests(st.tests), coverage: fmtCov(st.coverage), performance: fmtPerf(st.load) };
        var used = 0;
        ITEMS.forEach(function (item) {
          var v = live[item.key];
          if (!v) return;
          var row = list.querySelector('li[data-axis="' + item.key + '"]');
          if (!row) return;
          var axis = (entry.axes || {})[item.key] || {};
          if (axis.status !== "verified") return;
          var val = row.querySelector(".prod-val");
          if (val) { val.textContent = v; used++; }
        });
        var host = url.replace(/^https?:\/\//, "").split("/")[0];
        var when = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        src.textContent = used
          ? "Numbers read live from " + host + " at " + when + "; the committed copy is the fallback."
          : "Numbers: committed copy; the live status file answered but carries no test, coverage or load figure.";
      })
      .catch(function () {
        src.textContent = "Numbers: committed copy; the live status file did not answer from this browser, so the committed copy is shown.";
      });
  }

  function start() {
    var box = document.querySelector("[data-production]");
    if (!box) return;
    var id = box.getAttribute("data-project") || "";
    if (!id) return;
    fetch("/production.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (data) {
        var entry = (data.projects || {})[id];
        if (!entry || entry.verified !== true) return;
        styled();
        render(box, entry);
      })
      .catch(function () { /* leave the block hidden */ });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
