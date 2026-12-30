/* Case-study numbers, read from the project's own status file at load.
   The page names its project in the script tag; the figures it quotes in prose are rewritten
   from the source the project page uses. Nothing is stored here, and a page whose source does
   not answer keeps its last figures, each still beside the run that produced it. */
(function () {
  "use strict";
  var me = document.currentScript;
  var id = me && me.getAttribute("data-project");
  if (!id) return;

  function hostOf(u) { return String(u || "").replace(/^https?:\/\//, "").split("/")[0]; }
  function shape(j) {
    if (j && j.ci) return j.ci;
    if (j && j.data && j.data.ci) return j.data.ci;
    if (j && j.data && (j.data.tests || j.data.load || j.data.coverage)) return j.data;
    return j;
  }
  function apply(d) {
    if (!d) return;
    var t = d.tests, c = d.coverage, l = d.load, run = d.runId;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      var v = node.nodeValue, o = v;
      if (t && t.total != null) v = v.replace(/\b\d+\s+tests passing\b/g, t.total + " tests passing");
      if (t && t.unit != null && t.integration != null) v = v.replace(/\b\d+(\s+unit\/integration)/g, (t.unit + t.integration) + "$1");
      if (t && t.e2e != null) v = v.replace(/\b\d+(\s+end-to-end)/g, t.e2e + "$1");
      if (c && c.lines != null) v = v.replace(/\b\d+(?:\.\d+)?% line coverage\b/g, (Math.round(c.lines*100)/100) + "% line coverage");
      if (c && c.branches != null) v = v.replace(/\b\d+(?:\.\d+)?% branch coverage\b/g, (Math.round(c.branches*100)/100) + "% branch coverage");
      if (l && l.p95Ms != null) v = v.replace(/\bp95\s+\d+(?:\.\d+)?\s*ms\b/g, "p95 " + (Math.round(l.p95Ms*100)/100) + " ms");
      if (l && l.p95Ms != null) v = v.replace(/\b\d+(?:\.\d+)?\s*ms p95\b/g, (Math.round(l.p95Ms*100)/100) + " ms p95");
      if (l && l.p95Ms != null) v = v.replace(/p95\s+\u064a\u0633\u0627\u0648\u064a\s+\d+(?:\.\d+)?\s*\u0645\u0644\u0644\u064a\s+\u062b\u0627\u0646\u064a\u0629/g, "p95 \u064a\u0633\u0627\u0648\u064a " + (Math.round(l.p95Ms*100)/100) + " \u0645\u0644\u0644\u064a \u062b\u0627\u0646\u064a\u0629");
      if (t && t.unit != null && t.integration != null) v = v.replace(/\b\d+(\s+\u0627\u062e\u062a\u0628\u0627\u0631\s+\u0648\u062d\u062f\u0629\s+\u0648\u062a\u0643\u0627\u0645\u0644)/g, (t.unit + t.integration) + "$1");
      if (t && t.e2e != null) v = v.replace(/\b\d+(\s+\u0627\u062e\u062a\u0628\u0627\u0631\s+\u0634\u0627\u0645\u0644)/g, t.e2e + "$1");
      if (c && c.lines != null) v = v.replace(/(\u062a\u063a\u0637\u064a\u0629\s+)\d+(?:\.\d+)?%/g, "$1" + (Math.round(c.lines*100)/100) + "%");
      var dump = d.drill && d.drill.dumpBytes;
      if (dump != null) {
        var pretty = String(dump).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        v = v.replace(/\b[\d,]+-byte dump/g, pretty + "-byte dump");
        v = v.replace(/\b[\d,]+\s+\u0628\u0627\u064a\u062a/g, pretty + " \u0628\u0627\u064a\u062a");
      }
      if (run) v = v.replace(/\brun\s+\d{6,}\b/g, "run " + run);
      if (v !== o) node.nodeValue = v;
    }
    if (run) {
      var links = document.querySelectorAll('a[href*="/actions/runs/"]');
      for (var i = 0; i < links.length; i++) {
        links[i].href = links[i].href.replace(/\/actions\/runs\/\d+/, "/actions/runs/" + run);
      }
    }
  }

  var src = "";
  fetch("/production.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (data) {
      var e = (data.projects || {})[id];
      if (!e) throw 0;
      var a = e.axes || {};
      src = (a.tests && a.tests.source) || e.status_url || e.tests_source;
      if (!src) throw 0;
      return fetch(src + (src.indexOf("?") < 0 ? "?" : "&") + "b=" + Math.floor(Date.now() / 300000), { cache: "default" })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { apply(shape(j)); });
    })
    .catch(function () {
      var host = String(src || "").replace(/^https?:\/\//, "").split("/")[0] || "its source";
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var node;
      while ((node = walker.nextNode())) {
        var v = node.nodeValue, o = v;
        v = v.replace(/\b\d+\s+tests passing\b/g, "tests not read from " + host);
        v = v.replace(/\b\d+(?:\.\d+)?% line coverage\b/g, "line coverage not read from " + host);
        v = v.replace(/\b\d+(?:\.\d+)?% branch coverage\b/g, "branch coverage not read from " + host);
        v = v.replace(/\bp95\s+\d+(?:\.\d+)?\s*ms\b/g, "p95 not read from " + host);
        v = v.replace(/\b\d+(?:\.\d+)?\s*ms p95\b/g, "p95 not read from " + host);
        v = v.replace(/p95\s+\u064a\u0633\u0627\u0648\u064a\s+\d+(?:\.\d+)?/g, "p95 \u063a\u064a\u0631 \u0645\u0642\u0631\u0648\u0621 \u0645\u0646 " + host);
        v = v.replace(/\b\d+(\s+\u0627\u062e\u062a\u0628\u0627\u0631\s+\u0648\u062d\u062f\u0629\s+\u0648\u062a\u0643\u0627\u0645\u0644)/g, "\u0627\u062e\u062a\u0628\u0627\u0631\s+\u0648\u062d\u062f\u0629\s+\u0648\u062a\u0643\u0627\u0645\u0644 \u063a\u064a\u0631 \u0645\u0642\u0631\u0648\u0621 \u0645\u0646 " + host);
        v = v.replace(/\b\d+(\s+\u0627\u062e\u062a\u0628\u0627\u0631\s+\u0634\u0627\u0645\u0644)/g, "\u0627\u062e\u062a\u0628\u0627\u0631 \u0634\u0627\u0645\u0644 \u063a\u064a\u0631 \u0645\u0642\u0631\u0648\u0621 \u0645\u0646 " + host);
        v = v.replace(/(\u062a\u063a\u0637\u064a\u0629\s+)\d+(?:\.\d+)?%/g, "$1\u063a\u064a\u0631 \u0645\u0642\u0631\u0648\u0621\u0629");
        if (v !== o) node.nodeValue = v;
      }
    });
})();
