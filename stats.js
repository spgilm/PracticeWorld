/** stats.js — Draws the anonymous daily counts on stats.html. It reads totals only; there is nothing personal to read. */
(function () {
  "use strict";
  var URL = "https://ktxrgsszizdzkijzmxuy.supabase.co",
    KEY = "sb_publishable_6lJ8wZDrfOiCogga3_VkjQ_QPbxHk06";
  var NAMES = {
    visit: "Any visit",
    "page-home": "Home",
    "page-places": "Places",
    "page-play": "Play",
    "page-skills": "Life skills",
    "page-staff": "Staff page",
    place: "A place",
    routine: "A My day routine",
    story: "A finished story",
    game: "A game",
    course: "A finished staff course",
    chapter: "A story chapter",
    "town-event": "A town event",
    sticker: "A new sticker",
    demo: "Demo mode",
    account: "The Account screen"
  };
  var status = document.getElementById("stats-status");
  /** Adds a row of two cells to a table. */
  function row(tbody, a, b) {
    var tr = document.createElement("tr"),
      x = document.createElement("td"),
      y = document.createElement("td");
    x.textContent = a;
    y.textContent = String(b);
    y.className = "n";
    tr.append(x, y);
    tbody.append(tr);
  }
  fetch(URL + "/rest/v1/rpc/pw_totals", {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ days: 30 })
  })
    .then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    /** Shows the last 30 days of visit counts: a bar chart, a table by day and a table of the features used. */
    .then(function (rows) {
      if (!Array.isArray(rows) || !rows.length) {
        status.textContent = "No visits counted in the last 30 days yet.";
        return;
      }
      var byDay = {},
        byFeature = {};
      rows.forEach(function (r) {
        if (r.feature === "visit") byDay[r.day] = r.n;
        byFeature[r.feature] = (byFeature[r.feature] || 0) + r.n;
      });
      var days = Object.keys(byDay).sort(),
        max = Math.max.apply(
          null,
          days
            .map(function (d) {
              return byDay[d];
            })
            .concat([1])
        );
      // Always 30 day-wide slots ending on the newest day, so a few days of data don't become giant bars.
      var svg = document.getElementById("stats-chart"),
        SLOTS = 30,
        last = days.length ? Date.parse(days[days.length - 1] + "T00:00:00Z") : 0;
      svg.setAttribute("viewBox", "0 0 " + SLOTS * 24 + " 120");
      /** One bar of the chart for a day. */
      days.forEach(function (d) {
        var i = SLOTS - 1 - Math.round((last - Date.parse(d + "T00:00:00Z")) / 864e5);
        if (i < 0) return;
        var h = Math.max(2, Math.round((byDay[d] / max) * 110)),
          r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        r.setAttribute("x", i * 24 + 4);
        r.setAttribute("y", 116 - h);
        r.setAttribute("width", 16);
        r.setAttribute("height", h);
        var t = document.createElementNS("http://www.w3.org/2000/svg", "title");
        t.textContent = d + ": " + byDay[d];
        r.append(t);
        svg.append(r);
      });
      var dt = document.querySelector("#days-table tbody");
      days
        .slice()
        .reverse()
        .forEach(function (d) {
          row(dt, d, byDay[d]);
        });
      var ft = document.querySelector("#features-table tbody");
      Object.keys(byFeature)
        .sort(function (a, b) {
          return byFeature[b] - byFeature[a];
        })
        .forEach(function (f) {
          row(ft, NAMES[f] || f, byFeature[f]);
        });
      document.getElementById("stats-days").hidden = !days.length;
      document.getElementById("stats-features").hidden = false;
      status.textContent = "Counts for the last 30 days.";
    })
    .catch(function () {
      status.textContent = "The counts couldn't load right now. Check your connection and try again.";
    });
})();
