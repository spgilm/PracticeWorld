/** credits.js — Lists every photo with its creator and license on credits.html, from media/photos/credits.json. */
(function () {
  "use strict";
  var status = document.getElementById("credits-status"),
    list = document.getElementById("photo-credits");
  /** A paragraph of the credits. `cls` is how it looks. */
  function p(cls, text) {
    var e = document.createElement("p");
    if (cls) e.className = cls;
    e.textContent = text;
    return e;
  }
  /** A link to a source or a license. */
  function a(href, text) {
    var e = document.createElement("a");
    e.href = href;
    e.textContent = text;
    return e;
  }
  fetch("media/photos/credits.json")
    .then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    /** Lists each photo with its picture, title, maker, license and source. */
    .then(function (rows) {
      rows.forEach(function (c) {
        var li = document.createElement("li");
        li.id = c.id;
        var img = document.createElement("img");
        img.src = "media/photos/" + c.id + ".webp";
        img.alt = c.alt;
        img.width = 640;
        img.height = 400;
        img.loading = "lazy";
        var by = p("", c.creator === "Unknown" ? "Creator not listed. " : "By " + c.creator + ". "),
          from = p("", "");
        by.append(a(c.licenseUrl, c.license));
        from.append(a(c.source, "See the original"));
        li.append(img, p("what", c.title), by, p("", c.changes + "."), from);
        list.append(li);
      });
      status.textContent = rows.length + " photos.";
      if (location.hash) {
        var t = document.getElementById(location.hash.slice(1));
        if (t) t.scrollIntoView();
      }
    })
    .catch(function () {
      status.textContent = "The photo list couldn't load right now. Check your connection and try again.";
    });
})();
