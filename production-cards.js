/* Nine-item standard, compact form: one dot per item on each project card.
   The score and the item states come from /audit-scores.json, the independent audit's own file.
   Nothing here counts the items itself, and a project the audit file does not list gets no score.
   The numbers beside the score are read from the project's own status file at load. */
(function () {
  var ITEM_KEYS = [
    ["database_api", "Database and API", "\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u0648\u0627\u0644\u0640API"],
    ["tests_coverage", "Tests and coverage", "\u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631\u0627\u062a \u0648\u0627\u0644\u062a\u063a\u0637\u064a\u0629"],
    ["ci_staging", "CI and staging", "\u0627\u0644\u0646\u0634\u0631 \u0627\u0644\u0622\u0644\u064a \u0648\u0628\u064a\u0626\u0629 \u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631"],
    ["security", "Security and audit", "\u0627\u0644\u0623\u0645\u0627\u0646 \u0648\u0627\u0644\u062a\u062f\u0642\u064a\u0642"],
    ["performance", "Performance", "\u0627\u0644\u0623\u062f\u0627\u0621"],
    ["monitoring", "Monitoring and restore", "\u0627\u0644\u0645\u0631\u0627\u0642\u0628\u0629 \u0648\u0627\u0644\u0627\u0633\u062a\u0639\u0627\u062f\u0629"],
    ["docs", "Documentation", "\u0627\u0644\u062a\u0648\u062b\u064a\u0642"],
    ["seed_data", "Seed data", "\u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0628\u062f\u0627\u064a\u0629"],
    ["video_case_study", "Video and case study", "\u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0648\u062f\u0631\u0627\u0633\u0629 \u0627\u0644\u062d\u0627\u0644\u0629"]
  ];
  var AR_NAME = {};
  ITEM_KEYS.forEach(function (it) { AR_NAME[it[0]] = it[2]; });

  /* The card is bilingual like the rest of the page: the two spans carry the same claim in
     English and Arabic and the site's own lang rules show one of them. */
  function bi(en, ar, cls) {
    var box = document.createElement("span");
    box.className = cls || "pcard-line";
    var e = document.createElement("span"); e.className = "en"; e.textContent = en;
    var a = document.createElement("span"); a.className = "ar"; a.setAttribute("dir", "rtl"); a.setAttribute("lang", "ar"); a.textContent = ar;
    box.appendChild(e); box.appendChild(a);
    return box;
  }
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
      box.appendChild(auditOk
        ? bi("no audit score for this project", "\u0645\u0641\u064a\u0634 \u062f\u0631\u062c\u0629 \u0641\u064a \u0645\u0644\u0641 \u0627\u0644\u0645\u062f\u0642\u0642 \u0644\u0644\u0645\u0634\u0631\u0648\u0639 \u062f\u0647", "pcard-line pcard-why")
        : bi("score not read: audit-scores.json did not answer", "\u0627\u0644\u062f\u0631\u062c\u0629 \u063a\u064a\u0631 \u0645\u0642\u0631\u0648\u0621\u0629: \u0645\u0644\u0641 \u0627\u0644\u0645\u062f\u0642\u0642 \u0645\u0627\u0631\u062f\u0651\u0634", "pcard-line pcard-why"));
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

      var pend = (rec.pending || []).length;
      var link = document.createElement("a");
      link.className = "pcard-line";
      link.href = entry.report || "#";
      var b = document.createElement("b");
      b.textContent = rec.score + " of " + rec.of;
      var en = document.createElement("span"); en.className = "en";
      en.appendChild(b);
      en.appendChild(document.createTextNode(pend ? " done, " + pend + " pending - independent audit" : " done - independent audit"));
      var ar = document.createElement("span"); ar.className = "ar"; ar.setAttribute("dir", "rtl"); ar.setAttribute("lang", "ar");
      ar.textContent = rec.score + " \u0645\u0646 " + rec.of + (pend ? "\u060c \u0648" + pend + " \u0644\u0633\u0647" : "") + " - \u0645\u0631\u0627\u062c\u0639\u0629 \u0645\u0633\u062a\u0642\u0644\u0629";
      link.appendChild(en); link.appendChild(ar);
      box.appendChild(link);

      if (pend) {
        box.appendChild(bi(
          "Waiting on: " + rec.pending.map(function (k) { return String(k).replace(/_/g, " "); }).join(", "),
          "\u0627\u0644\u0645\u0633\u062a\u0646\u064a: " + rec.pending.map(function (k) { return AR_NAME[k] || String(k).replace(/_/g, " "); }).join("\u060c "),
          "pcard-line pcard-why"));
      }
    }

    var meta = document.createElement("span");
    meta.className = "pcard-line pcard-meta";
    meta.textContent = "numbers not read yet";
    box.appendChild(meta);
    var src = (entry.axes && entry.axes.tests && entry.axes.tests.source) || entry.status_url || entry.tests_source;
    if (src) {
      fetch(src + (src.indexOf("?") < 0 ? "?" : "&") + "b=" + Math.floor(Date.now() / 300000), { cache: "default" })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) {
          var d = (j && j.data && (j.data.tests || j.data.coverage || j.data.load)) ? j.data
            : (j && (j.tests || j.coverage || j.load) ? j
            : (j && j.ci ? j.ci : (j && j.data && j.data.ci ? j.data.ci : j)));
          var t = d && d.tests, c = d && d.coverage, l = d && d.load;
          var bits = [];
          if (t && t.total != null) bits.push(t.total + " tests");
          if (c && c.lines != null) bits.push((Math.round(c.lines * 100) / 100) + "% lines");
          if (l && l.p95Ms != null) bits.push("p95 " + (Math.round(l.p95Ms * 100) / 100) + " ms");
          var sha = j && j.commit ? String(j.commit).slice(0, 7) : "";
          if (sha) bits.push("measured at " + sha);
          meta.textContent = bits.length ? bits.join(" · ") + " · " : "";
          var st = document.createElement("a");
          st.href = (j && j.runUrl) ? j.runUrl : src.replace(/status\.json.*$/, "status");
          st.textContent = (j && j.runUrl) ? "run" : "status";
          st.target = "_blank"; st.rel = "noopener";
          meta.appendChild(st);
          // The numbers belong to one commit. If the repository head has moved past it, the
          // card says so rather than showing an older run as if it were the current one.
          if (sha && entry.head_url) {
            fetch(entry.head_url, { cache: "no-store" })
              .then(function (r) { if (!r.ok) throw 0; return r.json(); })
              .then(function (h) {
                var head = (h && (h.sha || (h.commit && h.commit.sha))) || "";
                if (!head) return;
                if (String(head).slice(0, 7) === sha) return;
                meta.appendChild(document.createTextNode(" · the code has moved to " + String(head).slice(0, 7) + " since this run, so these numbers are older than the current commit"));
              })
              .catch(function () {});
          }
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
        // A project whose production block is not verified still shows its score when the
        // independent audit file lists it: the number comes from that file, and the items it
        // leaves pending are named beside it. No audit entry means no score block at all.
        if (!entry) return;
        if (entry.verified !== true && !audit[entry.__id]) return;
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
