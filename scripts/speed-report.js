"use strict";
/** Prints the main numbers from Lighthouse result files as a table for the Actions summary. */
const fs = require("node:fs");
const rows = process.argv
  .slice(2)
  .filter(f => fs.existsSync(f))
  .map(file => {
    const r = JSON.parse(fs.readFileSync(file, "utf8")),
      score = id => (r.categories[id] ? Math.round(r.categories[id].score * 100) : "–"),
      value = id => r.audits[id]?.displayValue || "–";
    return [
      new URL(r.finalDisplayedUrl || r.finalUrl).pathname,
      score("performance"),
      score("accessibility"),
      score("best-practices"),
      score("seo"),
      value("first-contentful-paint"),
      value("largest-contentful-paint"),
      value("total-blocking-time"),
      value("total-byte-weight")
    ];
  });
const head = ["Page", "Speed", "Accessibility", "Best practices", "Search", "First paint", "Main content", "Blocked", "Size"];
console.log(
  "| " + head.join(" | ") + " |\n|" + head.map(() => "---").join("|") + "|\n" + rows.map(r => "| " + r.join(" | ") + " |").join("\n")
);
if (!rows.length) process.exitCode = 1;
