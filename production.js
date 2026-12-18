/* Production block for project pages.
   Reads /production.json and renders one project's verified production facts.
   Rule: nothing is rendered unless the entry says verified and the value carries
   evidence. A project with no entry, or an unverified one, shows nothing at all. */
(function () {
  "use strict";

  var AXES = [
    { key: "tests", en: "Tests", ar: "اختبارات" },
    { key: "ci_cd", en: "CI and staging", ar: "تكامل ونشر وبيئة اختبار" },
    { key: "security", en: "Security and audit log", ar: "أمان وسجل تدقيق" },
    { key: "performance", en: "Measured performance", ar: "أداء مقاس" },
    { key: "monitoring", en: "Monitoring and backup", ar: "مراقبة ونسخ احتياطي" },
    { key: "docs", en: "Documentation", ar: "توثيق" },
    { key: "seed_data", en: "Seed data", ar: "بيانات تشغيل واقعية" }
  ];

  var CSS =
    ".prod{margin:26px 0 8px;padding:18px 18px 14px;border:1px solid #dbe3e6;border-radius:14px;background:#fff;font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif;color:#1f2a30}" +
    ".prod[hidden]{display:none}" +
    ".prod h2{margin:0 0 2px;font-size:1.15rem;line-height:1.3}" +
    ".prod .prod-ar{display:block;font-size:.95rem;font-weight:600;color:#52636d;margin:2px 0 0}" +
    ".prod .prod-when{color:#52636d;font-size:.82rem;margin:6px 0 14px}" +
    ".prod .prod-tests{display:flex;align-items:baseline;gap:8px;margin:0 0 14px}" +
    ".prod .prod-tests b{font-size:1.6rem;line-height:1}" +
    ".prod .prod-tests span{color:#52636d;font-size:.88rem}" +
    ".prod ul.prod-axes{list-style:none;margin:0 0 14px;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}" +
    ".prod ul.prod-axes li{display:flex;align-items:flex-start;gap:7px;font-size:.88rem;line-height:1.35;padding:8px 10px;border:1px solid #e4ecee;border-radius:10px;background:#f8fbfb}" +
    ".prod ul.prod-axes li i{flex:0 0 auto;width:16px;height:16px;margin-top:1px;border-radius:50%;background:#0f766e;color:#fff;font-style:normal;font-size:11px;line-height:16px;text-align:center}" +
    ".prod ul.prod-axes li small{display:block;color:#52636d;font-size:.78rem}" +
    ".prod .prod-links{display:flex;flex-wrap:wrap;gap:8px;margin:0}" +
    ".prod .prod-links a{display:inline-block;padding:7px 12px;border-radius:9px;border:1px solid #0f766e;color:#0f766e;text-decoration:none;font-size:.86rem}" +
    ".prod .prod-links a.primary{background:#0f766e;color:#fff}" +
    ".prod .prod-src{margin:12px 0 0;color:#52636d;font-size:.78rem}" +
    ".prod .prod-src a{color:#52636d}";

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

  function verified(axis) {
    return axis && axis.status === "verified" && axis.evidence;
  }

  function render(box, id, entry) {
    var frag = document.createDocumentFragment();

    var h = el("h2", null, "Built to a production standard");
    var hAr = el("span", "prod-ar", "مبني بمعايير الإنتاج");
    hAr.setAttribute("dir", "rtl");
    hAr.setAttribute("lang", "ar");
    h.appendChild(hAr);
    frag.appendChild(h);

    var when = el("p", "prod-when", "Checked against the live deployment" + (entry.verified_at ? " on " + entry.verified_at.slice(0, 10) : "") + ".");
    frag.appendChild(when);

    var axes = entry.axes || {};
    if (axes.tests && verified(axes.tests) && entry.tests && typeof entry.tests.count === "number") {
      var t = el("p", "prod-tests");
      t.appendChild(el("b", null, String(entry.tests.count)));
      t.appendChild(el("span", null, "automated tests, all passing" + (entry.tests.command ? " (" + entry.tests.command + ")" : "")));
      frag.appendChild(t);
    }

    var list = el("ul", "prod-axes");
    var any = false;
    AXES.forEach(function (a) {
      var ax = axes[a.key];
      if (!verified(ax)) return;
      any = true;
      var li = el("li");
      li.appendChild(el("i", null, "\u2713"));
      var wrap = el("span");
      wrap.appendChild(document.createTextNode(a.en));
      var ar = el("small", null, a.ar);
      ar.setAttribute("dir", "rtl");
      ar.setAttribute("lang", "ar");
      wrap.appendChild(ar);
      if (ax.note) wrap.appendChild(el("small", null, ax.note));
      li.appendChild(wrap);
      list.appendChild(li);
    });
    if (any) frag.appendChild(list);

    var links = el("div", "prod-links");
    if (entry.staging && entry.staging.url && verified(axes.ci_cd)) {
      var st = el("a", "primary", "Try the staging build");
      st.href = entry.staging.url;
      st.rel = "noopener";
      links.appendChild(st);
    }
    if (entry.video && entry.video.url) {
      var v = el("a", null, "Watch the walkthrough");
      v.href = entry.video.url;
      v.rel = "noopener";
      links.appendChild(v);
    }
    if (entry.case_study && entry.case_study.url) {
      var c = el("a", null, "Read the case study");
      c.href = entry.case_study.url;
      links.appendChild(c);
    }
    if (links.children.length) frag.appendChild(links);

    var src = el("p", "prod-src");
    var evidence = [];
    AXES.forEach(function (a) {
      if (verified(axes[a.key])) evidence.push(axes[a.key].evidence);
    });
    if (evidence.length) {
      src.appendChild(document.createTextNode("Evidence: "));
      evidence.slice(0, 3).forEach(function (u, i) {
        if (i) src.appendChild(document.createTextNode(", "));
        var a = el("a", null, u.replace(/^https?:\/\//, "").slice(0, 48));
        a.href = u;
        a.rel = "noopener";
        src.appendChild(a);
      });
      frag.appendChild(src);
    }

    box.textContent = "";
    box.appendChild(frag);
    box.hidden = false;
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
        render(box, id, entry);
      })
      .catch(function () { /* leave the block hidden */ });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
