/* Nine-item standard, compact form: one dot per item on each project card.
   Reads production.json, which production.js also renders in full on the report page. */
(function () {
  var ITEMS = [
    ["tests", "Tests"], ["coverage", "Coverage"], ["ci_cd", "CI"], ["staging", "Staging"],
    ["security", "Security and audit"], ["performance", "Performance"], ["monitoring", "Monitoring and restore"],
    ["docs", "Documentation"], ["seed_data", "Seed data"]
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
  function build(entry) {
    var box = document.createElement("div");
    box.className = "pcard";
    var row = document.createElement("div");
    row.className = "pcard-dots";
    var axes = entry.axes || {};
    var done = 0, pend = 0;
    ITEMS.forEach(function (it) {
      var a = axes[it[0]] || {};
      var d = document.createElement("span");
      var cls = "pcard-dot";
      var state = a.status === "verified" ? "done" : (a.status === "not_applicable" ? "not applicable" : "pending");
      if (a.status !== "verified") cls += (a.status === "not_applicable" ? " na" : " pend");
      if (a.status === "verified") done++; else if (a.status !== "not_applicable") pend++;
      d.className = cls;
      d.title = it[1] + ": " + state + (a.note ? " - " + a.note : "");
      row.appendChild(d);
    });
    box.appendChild(row);
    var link = document.createElement("a");
    link.className = "pcard-line";
    link.href = entry.report || "#";
    var b = document.createElement("b");
    b.textContent = done + " of 9";
    link.appendChild(b);
    link.appendChild(document.createTextNode(pend ? " done, " + pend + " pending - nine-item standard" : " done - nine-item standard"));
    box.appendChild(link);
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
    fetch("/production.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (data) {
        var projects = data.projects || {};
        var any = false;
        var byApp = {};
        var byReport = {};
        Object.keys(projects).forEach(function (id) {
          var e = projects[id];
          if (e && e.app && e.app.url) byApp[e.app.url.replace(/\/$/, "")] = e;
          if (e && e.report) byReport[String(e.report).replace(/^https?:\/\/[^/]+/, "").replace(/\/$/, "")] = e;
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
          card.appendChild(build(entry));
        });
        if (any) styled();
      })
      .catch(function () {});
  }
  function tick() { try { start(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick);
  else tick();
  var n = 0;
  var iv = setInterval(function () { tick(); if (++n > 30) clearInterval(iv); }, 500);
})();
