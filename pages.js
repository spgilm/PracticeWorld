/* pages.js — Fills the About page and case study with live numbers from build-stats.json, which the
   build writes from the source and tests. If the file is missing, the numbers simply stay hidden. */
(function () {
  "use strict";
  var fmt = function (n) {
    return Number(n).toLocaleString("en-US");
  };
  /** Adds one fact to a list: a number in bold and the words after it. */
  function add(list, number, words) {
    var li = document.createElement("li"),
      b = document.createElement("strong"),
      s = document.createElement("span");
    b.textContent = number;
    s.textContent = words;
    li.append(b, s);
    list.append(li);
  }
  /** Fills the facts on the page from the build numbers. */
  function fill(stats) {
    var facts = document.getElementById("facts");
    if (facts) {
      var rows = [
        [stats.unitTests, "unit tests", "+"],
        [stats.browserTests, "browser tests", "+"],
        [stats.stories, "practice stories"],
        [stats.courses, "staff courses"],
        [stats.states.length, "states' reporting rules"],
        [stats.recordedLines, "recorded voice lines"]
      ];
      rows.forEach(function (r) {
        add(facts, fmt(r[0]) + (r[2] || ""), r[1]);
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

/* The clips on the About page. Each plays once when it's fully in view, one at a time. They never start by themselves when
   the device asks for less motion, or after someone has pressed Pause. */
(function () {
  "use strict";
  var figures = [].slice.call(document.querySelectorAll("figure.clip"));
  if (!figures.length) return;
  var calm = matchMedia("(prefers-reduced-motion: reduce)"),
    auto = !calm.matches && "IntersectionObserver" in window,
    playing = null,
    clips = [];
  /** Plays the next clip that is on the screen and hasn't played yet, one at a time, when clips may play by themselves. */
  function next() {
    if (!auto || playing) return;
    var c = clips.filter(function (x) {
      return x.seen && !x.done;
    })[0];
    if (c) start(c, true);
  }
  /** Plays a clip, pausing any other. `byItself` marks a clip that started on its own. */
  function start(c, byItself) {
    if (playing && playing !== c) playing.video.pause();
    playing = c;
    c.done = true;
    var p = c.video.play();
    if (p && p.catch)
      p.catch(function () {
        if (playing === c) playing = null;
        if (byItself) auto = false;
      });
  }
  /** The button always says what it does next: Play, Pause or Play again. */
  function label(c) {
    var on = !c.video.paused && !c.video.ended;
    c.button.textContent = on ? "Pause" : c.video.ended ? "Play again" : "Play";
    c.button.setAttribute("aria-label", c.button.textContent + ": " + c.title);
  }
  /** Sets up one clip: its play button and what it remembers. */
  figures.forEach(function (f) {
    var c = {
      video: f.querySelector("video"),
      title: f.querySelector("strong").textContent,
      button: document.createElement("button"),
      seen: false,
      done: false
    };
    c.video.controls = false;
    c.button.type = "button";
    c.button.className = "button clip-button";
    c.button.addEventListener("click", function () {
      if (c.video.paused || c.video.ended) start(c, false);
      else {
        auto = false;
        c.video.pause();
      }
    });
    ["play", "pause", "ended"].forEach(function (e) {
      c.video.addEventListener(e, function () {
        if (e !== "play" && playing === c) playing = null;
        label(c);
        if (e !== "play") next();
      });
    });
    f.insertBefore(c.button, f.querySelector("figcaption"));
    label(c);
    clips.push(c);
  });
  /** Loads a clip's first picture only when it is needed, so the page opens faster. */
  function posters(c) {
    if (c.video.dataset.poster) {
      c.video.poster = c.video.dataset.poster;
      c.video.removeAttribute("data-poster");
    }
  }
  if (!("IntersectionObserver" in window)) {
    clips.forEach(posters);
    return;
  }
  var near = new IntersectionObserver(
    /** Loads a clip's poster when it comes near the screen. */
    function (list) {
      list.forEach(function (x) {
        if (x.isIntersecting) {
          posters(
            clips.filter(function (c) {
              return c.video === x.target;
            })[0]
          );
          near.unobserve(x.target);
        }
      });
    },
    { rootMargin: "500px" }
  );
  var view = new IntersectionObserver(
    /** Notes which clips are almost all on screen, pauses ones that left, and plays the next one waiting. */
    function (list) {
      list.forEach(function (x) {
        var c = clips.filter(function (k) {
          return k.video === x.target;
        })[0];
        c.seen = x.intersectionRatio >= 0.9;
        if (!x.isIntersecting && !c.video.paused) c.video.pause();
      });
      next();
    },
    { threshold: [0, 0.9] }
  );
  clips.forEach(function (c) {
    near.observe(c.video);
    view.observe(c.video);
  });
})();
