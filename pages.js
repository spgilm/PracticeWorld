/* pages.js — Fills the About page and case study with live numbers from build-stats.json, which the
   build writes from the source and tests. If the file is missing, the numbers simply stay hidden. */
(function () {
  "use strict";
  var fmt = function (n) {
    return Number(n).toLocaleString("en-US");
  };
  function add(list, number, words) {
    var li = document.createElement("li"),
      b = document.createElement("strong"),
      s = document.createElement("span");
    b.textContent = number;
    s.textContent = words;
    li.append(b, s);
    list.append(li);
  }
  function fill(stats) {
    var facts = document.getElementById("facts");
    if (facts) {
      var rows = [
        [stats.unitTests, "unit tests"],
        [stats.browserTests, "browser tests in Chromium and WebKit"],
        [stats.stories, "practice stories"],
        [stats.courses, "staff courses"],
        [stats.states.length, "states' reporting rules"],
        [stats.recordedLines, "recorded voice lines"]
      ];
      rows.forEach(function (r) {
        add(facts, fmt(r[0]), r[1]);
      });
      if (stats.firstLoadKB) rows.length && add(facts, stats.firstLoadKB + " KB", "of code on the first load, before compression");
      facts.hidden = false;
      if (stats.counted) {
        var when = document.createElement("p");
        when.className = "quiet counted";
        when.textContent =
          "Counted from the source code on " +
          new Date(stats.counted + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) +
          ", when this version was built.";
        facts.after(when);
      }
    }
    document.querySelectorAll("[data-stat]").forEach(function (node) {
      var v = stats[node.getAttribute("data-stat")];
      if (Array.isArray(v)) v = v.length;
      if (v !== undefined) node.textContent = fmt(v);
    });
  }
  fetch("build-stats.json", { cache: "no-cache" })
    .then(function (r) {
      return r.ok ? r.json() : null;
    })
    .then(function (s) {
      if (s) fill(s);
    })
    .catch(function () {});
})();
