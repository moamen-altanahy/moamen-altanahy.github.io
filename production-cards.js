/* Nine-item standard, compact form: one dot per item on each project card.
   The score and the item states come from /audit-scores.json, the independent audit's own file.
   Nothing here counts the items itself, and a project the audit file does not list gets no score.
   The numbers beside the score are read from the project's own status file at load. */
(function () {
  var ITEM_KEYS = [
    ["database_api", "Database and API"],
    ["tests_coverage", "Tests and coverage"],
    ["ci_staging", "CI and staging"],
    ["security", "Security and audit"],
    ["performance", "Performance"],
    ["monitoring", "Monitoring and restore"],
    ["docs", "Documentation"],
    ["seed_data", "Seed data"],
    ["video_case_study", "Video and case study"]
  ];
  var CSS =
    ".pcard{margin:10px 0 0;font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif}" +
    ".pcard .pcard-dots{display:flex;gap:5px;align-items:center}" +
    ".pcard .pcard-dot{width:11px;height:11px;border-radius:50%;background:#0f766e;display:inline-block}" +
    ".pcard .pcard-dot.pend{background:#fff;border:1px solid #b9a05a}" +
    ".pcard .pcard-dot.na{background:#c9d4d8}" +
    ".pcard .pcard-line{display:block;margin-top:5px;font-size:.76rem;color:#52636d;text-decoration:none}" +
    ".pcard .pcard-line b{color:#0f766e;font-weight:600}";
  function styled() {
    if (document.getElementById("pcard-css")) return;
    var st = document.createElement("style");
    st.id = "pcard-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function build(entry, rec, auditOk) {
    var box = document.createElement("div");
    box.className = "pcard";

    if (!rec) {
      var none = document.createElement("span");
      none.className = "pcard-line pcard-why";
      none.textContent = auditOk ? "no audit score for this project" : "score not read: audit-scores.json did not answer";
      box.appendChild(none);
    }
    if (rec) {
      var row = document.createElement("div");
      row.className = "pcard-dots";
      ITEM_KEYS.forEach(function (it) {
        var s = rec.items ? rec.items[it[0]] : null;
        var d = document.createElement("span");
        d.className = "pcard-dot" + (s === "done" ? "" : " pend");
        d.title = it[1] + ": " + (s || "not in the audit file");
        row.appendChild(d);
      });
      box.appendChild(row);

      var link = document.createElement("a");
      link.className = "pcard-line";
      link.href = entry.report || "#";
      var b = document.createElement("b");
      b.textContent = rec.score + " of " + rec.of;
      link.appendChild(b);
      var pend = (rec.pending || []).length;
      link.appendChild(document.createTextNode(pend ? " done, " + pend + " pending - independent audit" : " done - independent audit"));
      box.appendChild(link);

      if (pend) {
        var why = document.createElement("span");
        why.className = "pcard-line pcard-why";
        why.textContent = "Waiting on: " + rec.pending.map(function (k) { return String(k).replace(/_/g, " "); }).join(", ");
        box.appendChild(why);
      }
    }

    var meta = document.createElement("span");
    meta.className = "pcard-line pcard-meta";
    meta.textContent = "numbers not read yet";
    box.appendChild(meta);
    var src = (entry.axes && entry.axes.tests && entry.axes.tests.source) || entry.status_url || entry.tests_source;
    if (src) {
      fetch(src + (src.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now(), { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) {
          var d = j && j.ci ? j.ci : (j && j.data && j.data.ci ? j.data.ci : (j && j.data && (j.data.tests || j.data.coverage || j.data.load) ? j.data : j));
          var t = d && d.tests, c = d && d.coverage, l = d && d.load;
          var bits = [];
          if (t && t.total != null) bits.push(t.total + " tests");
          if (c && c.lines != null) bits.push((Math.round(c.lines * 100) / 100) + "% lines");
          if (l && l.p95Ms != null) bits.push("p95 " + (Math.round(l.p95Ms * 100) / 100) + " ms");
          meta.textContent = bits.length ? bits.join(" · ") + " · " : "";
          var st = document.createElement("a");
          st.href = src.replace(/status\.json.*$/, "status");
          st.textContent = "status";
          st.target = "_blank"; st.rel = "noopener";
          meta.appendChild(st);
        })
        .catch(function () {
          meta.textContent = "numbers not read: " + String(src).replace(/^https?:\/\//, "").split("/")[0] + " did not answer · ";
          var st = document.createElement("a");
          st.href = src.replace(/status\.json.*$/, "status");
          st.textContent = "status";
          st.target = "_blank"; st.rel = "noopener";
          meta.appendChild(st);
        });
    }
    return box;
  }
  function start(attempt) {
    attempt = attempt || 0;
    var cards = document.querySelectorAll("article.card, .card");
    if (!cards.length) {
      if (attempt < 40) setTimeout(function () { start(attempt + 1); }, 250);
      return;
    }
    Promise.all([
      fetch("/production.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }),
      fetch("/audit-scores.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
    ]).then(function (both) {
      var projects = (both[0] && both[0].projects) || {};
      var audit = {};
      var auditOk = !!(both[1] && both[1].projects);
      var list = (both[1] && both[1].projects) || [];
      for (var i = 0; i < list.length; i++) if (list[i] && list[i].id) audit[list[i].id] = list[i];
      var any = false;
      var byApp = {};
      var byReport = {};
      Object.keys(projects).forEach(function (id) {
        var e = projects[id];
        if (!e) return;
        e.__id = id;
        if (e.app && e.app.url) byApp[e.app.url.replace(/\/$/, "")] = e;
        if (e.report) byReport[String(e.report).replace(/^https?:\/\/[^/]+/, "").replace(/\/$/, "")] = e;
      });
      Array.prototype.forEach.call(cards, function (card) {
        if (card.querySelector(".pcard")) return;
        var entry = null;
        Array.prototype.forEach.call(card.querySelectorAll("a[href]"), function (a) {
          if (entry) return;
          var raw = a.getAttribute("href") || "";
          var h = raw.replace(/\/$/, "");
          if (byApp[h]) { entry = byApp[h]; return; }
          var key = raw.replace(/^https?:\/\/[^/]+/, "").replace(/\/$/, "");
          if (byReport[key]) entry = byReport[key];
        });
        if (!entry || entry.verified !== true) return;
        any = true;
        card.appendChild(build(entry, audit[entry.__id] || null, auditOk));
      });
      if (any) styled();
    }).catch(function () {});
  }
  function tick() { try { start(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick);
  else tick();
  var n = 0;
  var iv = setInterval(function () { tick(); if (++n > 30) clearInterval(iv); }, 500);
})();
