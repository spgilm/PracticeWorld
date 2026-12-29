"use strict";
/**
 * Makes one small page for each feature in feature-pages.json: go/<id>.html (roadmap item 107). Each has its own picture and words
 * for link previews, and one button that opens that screen in the app. No script runs on these pages.
 */
const fs = require("node:fs");
const path = require("node:path");
const SITE = "https://practiceworld.onrender.com/";
/** The features that have a page of their own. */
const list = () => JSON.parse(fs.readFileSync(path.join(__dirname, "feature-pages.json"), "utf8"));
/** Text made safe to put in a page. */
const safe = text => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** One page. `hasPicture` is false until the Screenshots workflow has taken that picture; the town picture stands in. */
function page(feature, others, hasPicture = true) {
  const picture = hasPicture ? "screenshots/" + feature.shot + ".jpg" : "screenshots/share.jpg";
  const alt = hasPicture
    ? feature.alt
    : "Three people on a small-town street in the evening. The words say: Practice everyday life at your own pace.";
  const size = hasPicture ? 'width="390" height="844"' : 'width="1200" height="630"';
  const next = others.map(o => '<li><a href="' + o.id + '.html">' + safe(o.title) + "</a></li>").join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self' data:; font-src 'self'; base-uri 'self'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safe(feature.title)} · PracticeWorld</title>
<meta name="description" content="${safe(feature.text[0])}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="PracticeWorld">
<meta property="og:title" content="${safe(feature.title)}">
<meta property="og:description" content="${safe(feature.text[0])}">
<meta property="og:url" content="${SITE}go/${feature.id}.html">
<meta property="og:image" content="${SITE}${picture}">
<meta property="og:image:alt" content="${safe(alt)}">
<meta name="twitter:card" content="${hasPicture ? "summary" : "summary_large_image"}">
<link rel="icon" href="../src/icons/icon-192.png">
<link rel="stylesheet" href="../pages.css">
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
<header class="bar"><a class="home" href="../about.html">PracticeWorld</a><nav aria-label="Pages"><a href="../about.html">About</a><a href="../case-study.html">Case study</a></nav></header>
<main id="main" class="feature">
  <div>
    <h1>${safe(feature.title)}</h1>
    ${feature.text.map(t => "<p>" + safe(t) + "</p>").join("\n    ")}
    <p><a class="start-visit" href="../#go=${feature.open}">Open it in the app</a></p>
    <p class="quiet">Free, with no account. Everything in it is fictional practice.</p>
  </div>
  <figure class="phone"><img src="../${picture}" alt="${safe(alt)}" ${size}></figure>
  <nav class="more" aria-labelledby="more"><h2 id="more">More to look at</h2><ul class="jumps">${next}</ul></nav>
</main>
</body>
</html>
`;
}
/** Every page as {path, html}. Each one links to the next four features. */
function pages(root) {
  const all = list();
  return all.map((f, i) => ({
    path: "go/" + f.id + ".html",
    html: page(
      f,
      [1, 2, 3, 4].map(k => all[(i + k) % all.length]),
      fs.existsSync(path.join(root, "screenshots", f.shot + ".jpg"))
    )
  }));
}
module.exports = { list, page, pages };
