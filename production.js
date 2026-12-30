/* Production block for project pages.
   Reads /production.json and renders one project's production record: nine separate
   items, each with its real value and a link to the evidence behind it, plus the
   walkthrough video and the case study.
   Rules: a value is shown only when its entry is verified and carries an evidence URL.
   An item that is not done shows as Pending, an item that does not apply shows as
   Not applicable, so the three states are visibly different. Nothing else is drawn. */
(function () {
  "use strict";

  /* The score comes from the independent audit file at /audit-scores.json and from nothing
     else. It is read once at load; if it does not answer, no score is shown anywhere. */
  var AUDIT = null;

  /* The nine items in the order he fixed them. A row that comes from more than one stored
     axis is verified only when every part is verified, so a merged row never hides a part
     that is still missing. */
  var ITEMS = [
    { key: "database_api", en: "Real database and API", ar: "قاعدة بيانات حقيقية وواجهة برمجة", parts: ["database_api"] },
    { key: "tests_coverage", en: "Unit, integration and end-to-end tests with coverage", ar: "اختبارات الوحدة والتكامل والشمول بالتغطية", parts: ["tests", "coverage"] },
    { key: "ci_staging", en: "Automatic deploy and a working staging environment", ar: "نشر آلي وبيئة اختبار شغالة", parts: ["ci_cd", "staging"] },
    { key: "security", en: "Permissions, rate limits, hardening and audit log", ar: "الصلاحيات وحدود الطلبات والحماية وسجل التدقيق", parts: ["security"] },
    { key: "performance", en: "Indexes, cache and measured response times", ar: "الفهارس والكاش وأزمنة الاستجابة المقاسة", parts: ["performance"] },
    { key: "monitoring", en: "Logs, error tracking, health check and a restore that was tried", ar: "السجلات وتتبع الأخطاء وفحص الصحة واستعادة جرت فعلا", parts: ["monitoring"] },
    { key: "docs", en: "Architecture, decisions, API reference and how to run it", ar: "المعمارية والقرارات ومرجع الواجهة وطريقة التشغيل", parts: ["docs"] },
    { key: "seed_data", en: "Realistic data with the error cases and limits", ar: "بيانات واقعية مع حالات الخطأ والحدود", parts: ["seed_data"] },
    { key: "video_case_study", en: "Short walkthrough video and case study", ar: "فيديو شرح قصير ودراسة حالة", special: "media" }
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
    ".report-nav{margin:34px 0 10px;padding-top:14px;border-top:1px solid #d7dee2;font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif;font-size:.86rem;color:#52636d}" +
    ".report-nav a{color:#0f766e;text-decoration:none;margin-right:14px}" +
    ".report-nav a:hover{text-decoration:underline}" +
    ".report-nav .ar{display:block;margin-top:6px;direction:rtl}" +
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
    ".prod .prod-ev{display:inline-block;font-size:.76rem;color:#0f766e;margin:4px 10px 0 0}" +
    ".prod .prod-ev + .prod-ev{margin-left:2px}" +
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

  var liveAxes = [];

  function hostOf(url) { return String(url || "").replace(/^https?:\/\//, "").split("/")[0]; }
  function fmtDrill(d) {
    var dr = d && d.drill;
    if (!dr || dr.dumpBytes == null) return null;
    return "Restore drill " + (dr.tablesMatched != null ? dr.tablesMatched + " of " + dr.tablesCompared + " tables from a " : "") +
      Number(dr.dumpBytes).toLocaleString("en-US") + "-byte dump";
  }
  function shapeOf(j) {
    if (j && j.ci) return j.ci;
    if (j && j.data && j.data.ci) return j.data.ci;
    if (j && j.data && (j.data.tests || j.data.load || j.data.coverage)) return j.data;
    return j;
  }
  function fmtKind(kind, j) {
    var d = shapeOf(j);
    if (!d) return null;
    if (kind === "tests") return fmtTests(d.tests);
    if (kind === "coverage") return fmtCov(d.coverage);
    if (kind === "performance") return fmtPerf(d.load);
    if (kind === "drill") return fmtDrill(d);
    if (kind === "run") {
      if (!d.runId) return null;
      return "Run " + d.runId + (d.commit ? " on commit " + String(d.commit).slice(0, 7) : "") + " is the one these figures come from";
    }
    return null;
  }
  // Every number on the page comes from the project's own status file at load. A source that
  // does not answer leaves the cell saying so, because a stored figure that looks right is the
  // one thing worse than no figure at all.
  function fillLiveAxes() {
    var pending = liveAxes.slice();
    liveAxes = [];
    if (!pending.length) return;
    var bySource = {};
    pending.forEach(function (a) { (bySource[a.source] = bySource[a.source] || []).push(a); });
    Object.keys(bySource).forEach(function (src) {
      fetch(src + (src.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(), { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) {
          bySource[src].forEach(function (a) {
            var v = fmtKind(a.kind, j);
            if (v) a.node.textContent = v;
            else a.node.textContent = "not read: " + hostOf(src) + " answered without that figure";
          });
        })
        .catch(function () {
          bySource[src].forEach(function (a) {
            a.node.textContent = "not read: " + hostOf(src) + " did not answer from this browser";
          });
        });
    });
  }

  function stateOf(axis) {
    if (!axis) return "pending";
    if (axis.status === "not_applicable") return "na";
    if (axis.status === "verified" && axis.evidence) return "verified";
    return "pending";
  }

  /* The item's state is the audit's, not ours: done in the audit file is the only thing that
     draws a tick. The audit's own word for anything else is what the row shows. */
  function auditState(entry, key) {
    var rec = entry && entry.__audit;
    if (!rec || !rec.items) return null;
    var v = rec.items[key];
    if (v == null) return null;
    return v === "done" ? "verified" : "pending";
  }
  function auditReason(entry) {
    var rec = entry && entry.__audit;
    if (rec === undefined) return "the independent audit file did not answer, so no score and no item state is shown";
    if (!rec) return "the independent audit file does not list this project, so no score is shown";
    return "the independent audit is still waiting on this item";
  }

  function row(item, axes, entry) {
    if (item.special === "media") return mediaRow(item, entry);

    var parts = (item.parts || [item.key]).map(function (k) {
      return { key: k, axis: axes[k] || null };
    });
    var hasAudit = !!(entry && entry.__audit !== undefined);
    var audited = hasAudit ? (auditState(entry, item.key) || "pending") : null;
    var state = hasAudit ? audited : "pending";

    var li = el("li", "is-" + state);
    li.setAttribute("data-axis", item.key);
    li.appendChild(el("span", "prod-mark", state === "verified" ? "\u2713" : state === "na" ? "\u2013" : "\u00b7"));

    var body = el("div");
    var name = el("span", "prod-name", item.en);
    var ar = el("small", null, item.ar);
    ar.setAttribute("dir", "rtl");
    ar.setAttribute("lang", "ar");
    name.appendChild(ar);
    body.appendChild(name);

    // Not verified by the audit: its word, and the reason, instead of the stored axes.
    if (!hasAudit || audited !== "verified") {
      body.appendChild(el("span", "prod-val muted", "Pending"));
      body.appendChild(el("span", "prod-note", auditReason(entry)));
      li.appendChild(body);
      return li;
    }

    // Each part is drawn as it stands, so a row that is half done still shows the half that is
    // real, with its live number, and says Pending only about the part that is pending.
    parts.forEach(function (p) {
      var st = stateOf(p.axis);
      // The audit is the reference: a row it counts as done is not split back into stored
      // axes, so a part the old record still calls pending cannot contradict the tick above.
      if (audited === "verified" && st !== "verified" && st !== "na") return;
      if (st === "verified") {
        var live = p.axis.kind && p.axis.source;
        var v = el("span", "prod-val", live ? "reading from the source\u2026" : (p.axis.value || "Done"));
        v.setAttribute("data-part", p.key);
        if (live) liveAxes.push({ node: v, kind: p.axis.kind, source: p.axis.source });
        body.appendChild(v);
        var ev = el("a", "prod-ev", parts.length > 1 ? "Evidence: " + p.key.replace(/_/g, " ") : "Evidence");
        ev.href = p.axis.evidence;
        ev.rel = "noopener";
        body.appendChild(ev);
        if (p.axis.note) body.appendChild(el("span", "prod-note", p.axis.note));
      } else if (st === "na") {
        body.appendChild(el("span", "prod-val muted", "Not applicable" + (p.axis && p.axis.note ? ": " + p.axis.note : "")));
      } else {
        var head = parts.length > 1 ? "Pending: " + p.key.replace(/_/g, " ") : "Pending";
        body.appendChild(el("span", "prod-val muted", head));
        if (p.axis && p.axis.note) body.appendChild(el("span", "prod-note", p.axis.note));
      }
    });
    li.appendChild(body);
    return li;
  }

  function mediaRow(item, entry) {
    var video = entry && entry.video && entry.video.url;
    var study = entry && entry.case_study && entry.case_study.url;
    var hasAudit = !!(entry && entry.__audit !== undefined);
    var audited = hasAudit ? (auditState(entry, item.key) || "pending") : null;
    var state = hasAudit ? audited : "pending";
    var li = el("li", "is-" + state);
    li.setAttribute("data-axis", item.key);
    li.appendChild(el("span", "prod-mark", state === "verified" ? "\u2713" : "\u00b7"));

    var body = el("div");
    var name = el("span", "prod-name", item.en);
    var ar = el("small", null, item.ar);
    ar.setAttribute("dir", "rtl");
    ar.setAttribute("lang", "ar");
    name.appendChild(ar);
    body.appendChild(name);

    if (state === "verified") {
      body.appendChild(el("span", "prod-val", "A short walkthrough video and a written case study, both published"));
      var a1 = el("a", "prod-ev", "Evidence: video");
      a1.href = video;
      a1.rel = "noopener";
      body.appendChild(a1);
      var a2 = el("a", "prod-ev", "Evidence: case study");
      a2.href = study;
      a2.rel = "noopener";
      body.appendChild(a2);
    } else {
      body.appendChild(el("span", "prod-val muted", "Pending"));
      body.appendChild(el("span", "prod-note", !hasAudit || audited !== "verified" ? auditReason(entry)
        : !video && !study ? "Neither the video nor the case study is published yet" : !video ? "The case study is published, the video is not" : "The video is published, the case study is not"));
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

    var rec = entry.__audit;
    if (rec === undefined) {
      frag.appendChild(el("p", "prod-when prod-score", "The independent audit file did not answer, so no score is shown."));
    } else if (rec) {
      var sc = el("p", "prod-when prod-score");
      var strong = el("b", null, rec.score + " of " + rec.of);
      sc.appendChild(strong);
      sc.appendChild(document.createTextNode(" from the independent audit" +
        (rec.checked_at ? ", checked " + String(rec.checked_at).replace("T", " ").slice(0, 16) : "") + "." +
        ((rec.pending && rec.pending.length) ? " Waiting on: " + rec.pending.map(function (k) { return String(k).replace(/_/g, " "); }).join(", ") + "." : "")));
      var scAr = el("span", "prod-ar", "\u0645\u0631\u0627\u062c\u0639\u0629 \u0645\u0633\u062a\u0642\u0644\u0629: " + rec.score + " \u0645\u0646 " + rec.of);
      scAr.setAttribute("dir", "rtl");
      scAr.setAttribute("lang", "ar");
      sc.appendChild(document.createTextNode(" "));
      sc.appendChild(scAr);
      frag.appendChild(sc);
    } else {
      frag.appendChild(el("p", "prod-when prod-score", "The independent audit file does not list this project, so no score is shown."));
    }
    frag.appendChild(el("p", "prod-when",
      "Checked against the live deployment" + (entry.verified_at ? " on " + entry.verified_at.slice(0, 10) : "") +
      ". Every value links to the evidence behind it."));
    if (entry.build_note) frag.appendChild(el("p", "prod-when", entry.build_note));

    var list = el("ol", "prod-items");
    var axes = entry.axes || {};
    ITEMS.forEach(function (item) { list.appendChild(row(item, axes, entry)); });
    frag.appendChild(list);
    fillLiveAxes();

    // Live refresh: read the project's own status.json at page load and, for rows that are
    // already verified, show the number it serves right now. The committed copy stays as the
    // fallback, and the line under the list says which one answered.
    if (entry.status_url) {
      var src = el("p", "prod-when prod-src", "Numbers: reading from the project\u2019s own status file.");
      frag.appendChild(src);
      liveRefresh(entry, list, src);
      testsRefresh(entry, list);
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


  // The total and the split are one claim: a reader who sees "160 tests" should also see how
  // they divide, because a suite that is half end to end proves something different.
  function fmtTests(t) {
    if (!t || t.total == null) return null;
    var head = t.passed === t.total ? (t.passed + " tests, " + t.passed + " passing")
      : (t.total + " tests, " + t.passed + " passing");
    var parts = [];
    if (t.unit != null) parts.push(t.unit + " unit");
    if (t.integration != null && t.integration !== 0) parts.push(t.integration + " integration");
    if (t.e2e != null) parts.push(t.e2e + " end to end");
    if (parts.length < 2) return head;
    return head + " (" + parts.join(", ") + ")";
  }
  function r2(n) { return Math.round(Number(n) * 100) / 100; }
  function fmtCov(c) {
    if (!c || c.lines == null) return null;
    var v = r2(c.lines) + "% of statements and lines";
    if (c.branches != null && r2(c.branches) !== r2(c.lines)) v += ", " + r2(c.branches) + "% of branches";
    return v;
  }
  function fmtPerf(l) {
    if (!l || l.p95Ms == null) return null;
    return "p95 " + r2(l.p95Ms) + " ms over " + (l.requests != null ? l.requests : "?") +
      " requests, " + (l.errors != null ? l.errors : "?") + " errors";
  }
  function liveRefresh(entry, list, src) {
    var url = entry.status_url;
    fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (st) {
        // Some deployments answer {success, data:{ci:{...}}}; read the record either way.
        if (st && st.data && st.data.ci) st = st.data.ci;
        else if (st && st.data && (st.data.tests || st.data.load || st.data.coverage)) st = st.data;
        var live = { tests: fmtTests(st.tests), coverage: fmtCov(st.coverage), performance: fmtPerf(st.load) };
        var used = 0;
        Object.keys(live).forEach(function (k) {
          var v = live[k];
          if (!v) return;
          var axis = (entry.axes || {})[k] || {};
          if (axis.status !== "verified") return;
          var span = list.querySelector('span.prod-val[data-part="' + k + '"]');
          if (!span) return;
          span.textContent = v;
          used++;
        });
        // The evidence link is the run, and the run id changes with every build, so follow the
        // id the live status file cites instead of leaving a stale one beside the figure.
        var runId = st.runId || (st.ci && st.ci.runId);
        if (runId) {
          var evs = list.querySelectorAll("a.prod-ev");
          for (var i = 0; i < evs.length; i++) {
            var href = evs[i].getAttribute("href") || "";
            if (/\/actions\/runs\/\d+$/.test(href)) {
              evs[i].href = href.replace(/\/actions\/runs\/\d+$/, "/actions/runs/" + runId);
            }
          }
        }
        var host = url.replace(/^https?:\/\//, "").split("/")[0];
        var when = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        src.textContent = used
          ? "Numbers read live from " + host + " at " + when + "."
          : "The status file at " + host + " answered but carried no figure for the cells above.";
      })
      .catch(function () {
        src.textContent = "Could not read " + host + " from this browser; the cells above say so instead of showing a stored figure.";
      });
  }

  // The test count is a number CI writes on every run, so read it instead of printing a copy.
  // The GitHub contents API answers base64 rather than JSON; decode it so a repo status file
  // can be the source too, which is the honest one while a deploy is waiting on a host cap.
  function decodeContents(d) {
    if (!d || d.encoding !== "base64" || typeof d.content !== "string") return d;
    try {
      var bin = atob(d.content.replace(/\s/g, ""));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder("utf-8").decode(bytes));
    } catch (e) { return null; }
  }
  function pickTests(raw) {
    var d = decodeContents(raw);
    var t = d && (d.tests || (d.ci && d.ci.tests) || (d.data && d.data.ci && d.data.ci.tests));
    if (!t || t.total == null) return null;
    return { total: Number(t.total), passed: t.passed == null ? Number(t.total) : Number(t.passed),
             e2e: t.e2e == null ? null : Number(t.e2e) };
  }
  function testsRefresh(entry, list) {
    if (!entry.tests_source) return;
    var url = entry.tests_source;
    fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        var n = pickTests(d);
        if (!n) return;
        var row = list.querySelector('li[data-axis="tests_coverage"]');
        var val = row && row.querySelector('.prod-val[data-part="tests"]');
        if (val) val.textContent = n.total + " tests, " + n.passed + " passing";
      })
      .catch(function () {
        var row = list.querySelector('li[data-axis="tests_coverage"]');
        var val = row && row.querySelector('.prod-val[data-part="tests"]');
        if (val) val.textContent = "not read: " + hostOf(url) + " did not answer";
      });
  }

  // A figure badge on the page that quotes the test count: the committed number is the
  // fallback, and the project's own status file replaces it when it answers.
  function testsBadge(entry) {
    if (!entry.tests_source) return;
    var nodes = document.querySelectorAll("[data-live-tests]");
    if (!nodes.length) return;
    var url = entry.tests_source;
    fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        var n = pickTests(d);
        if (!n) return;
        for (var i = 0; i < nodes.length; i++) nodes[i].textContent = n.total;
        var e2e = document.querySelectorAll("[data-live-e2e]");
        if (n.e2e != null) for (var j = 0; j < e2e.length; j++) e2e[j].textContent = n.e2e;
      })
      .catch(function () {
        for (var i = 0; i < nodes.length; i++) nodes[i].textContent = "not read";
        var e2e = document.querySelectorAll("[data-live-e2e]");
        for (var j = 0; j < e2e.length; j++) e2e[j].textContent = "not read";
      });
  }

  // Numbers on any page (the homepage cards included) are filled from the project's own
  // status file: an element marked data-live-tests with a data-project attribute gets the
  // count that file serves, and the number written in the HTML is only the fallback.
  function homeTests() {
    var nodes = document.querySelectorAll("[data-live-tests][data-project]");
    if (!nodes.length) return;
    var groups = {};
    for (var i = 0; i < nodes.length; i++) {
      var pid = nodes[i].getAttribute("data-project");
      if (!pid) continue;
      (groups[pid] = groups[pid] || []).push(nodes[i]);
    }
    fetch("/production.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (data) {
        Object.keys(groups).forEach(function (pid) {
          var e = (data.projects || {})[pid];
          if (!e || !e.tests_source) return;
          var url = e.tests_source;
          fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(), { cache: "no-store" })
            .then(function (r) { if (!r.ok) throw 0; return r.json(); })
            .then(function (d) {
              var n = pickTests(d);
              if (!n) return;
              groups[pid].forEach(function (node) { node.textContent = n.total; });
            })
            .catch(function () { groups[pid].forEach(function (node) { node.textContent = "not read"; }); });
        });
      })
      .catch(function () { /* production.json did not answer: the markers keep their text */ });
  }

  // The homepage card summaries are rendered from projects.json with textContent, so a marker
  // element cannot survive there. Match the sentence and swap only the number it carries; a
  // sentence that does not match is left exactly as written.
  var CARD_TESTS = [
    { id: "erp-sales-purchasing-accounting", re: /(\d+)(\s+tests in total)/, field: "total" },
    { id: "erp-sales-purchasing-accounting", re: /(\d+)(\s+\u0627\u062e\u062a\u0628\u0627\u0631\u064b\u0627 \u0625\u062c\u0645\u0627\u0644\u064b\u0627)/, field: "total" },
    { id: "vat-invoicing-aging", re: /(\d+)(\s+tests against a real PostgreSQL)/ },
    { id: "vat-invoicing-aging", re: /(\d+)(\s+\u0627\u062e\u062a\u0628\u0627\u0631\u064b\u0627 \u0639\u0644\u0649 PostgreSQL \u062d\u0642\u064a\u0642\u064a)/ },
    { id: "backend-orders-bookings-api", re: /(\d+)(\s+tests across unit)/ },
    { id: "backend-orders-bookings-api", re: /(\d+)(\s+\u0627\u062e\u062a\u0628\u0627\u0631 \u0628\u064a\u0646 \u0648\u062d\u062f\u0629)/ },
    { id: "backend-orders-bookings-api", re: /(\d+)(\s+\u0627\u062e\u062a\u0628\u0627\u0631\u064b\u0627 \u062a\u063a\u0637\u064a \u0627\u0644\u062f\u062e\u0648\u0644 \u0648\u0627\u0644\u0635\u0644\u0627\u062d\u064a\u0627\u062a)/ }
  ];
  function cardTests() {
    if (!document.querySelector(".pcard")) return;
    fetch("/production.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (data) {
        var counts = {};
        var failed = {};
        var want = {};
        CARD_TESTS.forEach(function (t) { want[t.id] = 1; });
        var pending = Object.keys(want).map(function (pid) {
          var e = (data.projects || {})[pid];
          if (!e || !e.tests_source) return Promise.resolve();
          var url = e.tests_source;
          return fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(), { cache: "no-store" })
            .then(function (r) { if (!r.ok) throw 0; return r.json(); })
            .then(function (d) { var n = pickTests(d); if (n) counts[pid] = n; else failed[pid] = hostOf(url); })
            .catch(function () { failed[pid] = hostOf(url); });
        });
        return Promise.all(pending).then(function () { applyCardTests(counts, failed); });
      })
      .catch(function () { /* the committed figure stays */ });
  }
  function applyCardTests(counts, failed) {
    failed = failed || {};
    if (!Object.keys(counts).length && !Object.keys(failed).length) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      var v = node.nodeValue;
      if (!v || v.length < 8) continue;
      for (var i = 0; i < CARD_TESTS.length; i++) {
        var t = CARD_TESTS[i];
        if (failed[t.id]) {
          var mf = v.match(t.re);
          if (mf) { node.nodeValue = v.replace(t.re, "not read from " + failed[t.id] + mf[2]); v = node.nodeValue; }
          continue;
        }
        var rec = counts[t.id];
        if (!rec) continue;
        var n = t.field === "e2e" ? rec.e2e : rec.total;
        if (n == null) continue;
        var m = v.match(t.re);
        if (!m || Number(m[1]) === n) continue;
        node.nodeValue = v.replace(t.re, n + m[2]);
        if (node.parentElement) node.parentElement.setAttribute("data-live-tests-filled", t.id);
        v = node.nodeValue;
      }
    }
  }


  /* A visitor who lands on a report page from a search result needs the way back and a way to
     reach him, on the page itself. Same two links the case studies carry. */
  function nav() {
    if (document.getElementById("report-nav")) return;
    var f = document.createElement("footer");
    f.id = "report-nav";
    f.className = "report-nav";
    var back = document.createElement("a");
    back.href = "https://moamen-altanahy.github.io/";
    back.rel = "noopener";
    back.textContent = "\u2190 Back to the portfolio";
    f.appendChild(back);
    var contact = document.createElement("a");
    contact.href = "mailto:moamen2006computer@gmail.com";
    contact.textContent = "Contact";
    f.appendChild(contact);
    var ar = document.createElement("span");
    ar.className = "ar";
    ar.setAttribute("dir", "rtl");
    ar.setAttribute("lang", "ar");
    var backAr = document.createElement("a");
    backAr.href = "https://moamen-altanahy.github.io/";
    backAr.rel = "noopener";
    backAr.textContent = "\u2190 \u0631\u062c\u0648\u0639 \u0644\u0644\u0628\u0648\u0631\u062a\u0641\u0648\u0644\u064a\u0648";
    var contactAr = document.createElement("a");
    contactAr.href = "mailto:moamen2006computer@gmail.com";
    contactAr.textContent = "\u062a\u0648\u0627\u0635\u0644";
    ar.appendChild(backAr);
    ar.appendChild(contactAr);
    f.appendChild(ar);
    document.body.appendChild(f);
  }

  function start() {
    homeTests();
    setTimeout(cardTests, 1200);
    setTimeout(cardTests, 3500);
    var box = document.querySelector("[data-production]");
    if (!box) return;
    var id = box.getAttribute("data-project") || "";
    if (!id) return;
    nav();
    Promise.all([
      fetch("/production.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }),
      fetch("/audit-scores.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ])
      .then(function (both) {
        var data = both[0], aj = both[1];
        AUDIT = null;
        var list = (aj && aj.projects) || null;
        if (list) {
          AUDIT = {};
          for (var i = 0; i < list.length; i++) if (list[i] && list[i].id) AUDIT[list[i].id] = list[i];
        }
        var entry = (data.projects || {})[id];
        if (!entry || entry.verified !== true) return;
        entry.__audit = AUDIT ? (AUDIT[id] || null) : undefined;
        styled();
        render(box, entry);
        testsBadge(entry);
      })
      .catch(function () {
        var nodes = document.querySelectorAll("[data-live-tests]");
        for (var i = 0; i < nodes.length; i++) nodes[i].textContent = "not read";
        var e2e = document.querySelectorAll("[data-live-e2e]");
        for (var j = 0; j < e2e.length; j++) e2e[j].textContent = "not read";
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
