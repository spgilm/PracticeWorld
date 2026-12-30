"use strict";
/**
 * Yearly rule re-check (roadmap item 100).
 *   node scripts/rule-recheck.js            print what is due and which source links look broken
 *   node scripts/rule-recheck.js --issues   also open or update GitHub issues (needs GITHUB_TOKEN and GITHUB_REPOSITORY)
 *   LOOK="https://site/page :: word|word" node scripts/rule-recheck.js
 *                                           only list the links and lines on those pages that match, to find where a source moved
 * State rules and benefits facts must be re-read against their sources every 12 months. This warns 30 days ahead;
 * tests/staff-academy.test.js fails once a date is actually too old.
 */
const DAY = 24 * 60 * 60 * 1000;
const YEAR_DAYS = 365,
  WARN_DAYS = 30;
const LINKS_TITLE = "Source links to fix";

/** Everything with a checked date: [{id, name, checked, links:[[title,url]]}]. */
function topics() {
  const { list, loaded } = require("../src/states/index.js");
  const benefits = require("../src/benefits.js");
  return [
    ...list.map(s => ({ id: s.code, name: s.name + " staff rules", checked: s.checked, links: Object.values(loaded[s.code].refs) })),
    { id: "benefits", name: "Work and benefits facts", checked: benefits.checked, links: Object.values(benefits.sources) }
  ];
}

/** Whole days until a checked date turns 12 months old. Negative when it is already past. */
const daysLeft = (checked, now) => Math.ceil((Date.parse(checked + "T00:00:00Z") + YEAR_DAYS * DAY - now) / DAY);

/** Topics that need a re-check within WARN_DAYS, soonest first. */
const due = (all, now) =>
  all
    .map(t => ({ ...t, left: daysLeft(t.checked, now) }))
    .filter(t => t.left <= WARN_DAYS)
    .sort((a, b) => a.left - b.left || a.id.localeCompare(b.id));

/** The title of the issue for one topic. It has the date, so each check gets its own issue. */
const issueTitle = t => "Re-check " + t.name + " (last checked " + t.checked + ")";

/** Issues to open: one per due topic, skipping titles that are already open. */
function dueIssues(all, openTitles, now) {
  return due(all, now)
    .filter(t => !openTitles.includes(issueTitle(t)))
    .map(t => ({
      title: issueTitle(t),
      body: [
        t.name +
          " were last checked on " +
          t.checked +
          ". " +
          (t.left > 0
            ? "They turn 12 months old in " + t.left + (t.left === 1 ? " day." : " days.")
            : "They are more than 12 months old, so the date check in the tests fails."),
        "",
        "Open each source, compare it with the rules in the app, fix what changed, then update the checked date:",
        "",
        ...t.links.map(([title, url]) => "- [ ] [" + title + "](" + url + ")")
      ].join("\n")
    }));
}

/** Every source address once, with the topics that use it. */
function links(all, extra = []) {
  const map = new Map();
  /** Adds a link once, with every place that uses it. */
  const add = (url, title, where) => {
    const row = map.get(url) || { url, title, where: [] };
    if (!row.where.includes(where)) row.where.push(where);
    map.set(url, row);
  };
  // The links of every rule.
  for (const t of all) for (const [title, url] of t.links) add(url, title, t.name);
  // The links in the staff courses.
  for (const [title, url] of extra) add(url, title, "Staff academy courses");
  return [...map.values()];
}

/** "ok", "broken" (the page is gone) or "unsure" (the site refused a robot or timed out, so a person should look). */
function verdict(status) {
  if (status >= 200 && status < 400) return "ok";
  return status === 404 || status === 410 ? "broken" : "unsure";
}

/** Asks for a page and says whether it is still there. */
async function checkLink(url, get = fetch) {
  /** One request, with 25 seconds to answer. */
  const ask = method =>
    get(url, {
      method,
      redirect: "follow",
      signal: AbortSignal.timeout(25000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; PracticeWorld link check; +https://github.com/spgilm/PracticeWorld)",
        Accept: "*/*"
      }
    });
  let last = "no answer";
  // Some sites refuse HEAD or answer it wrongly, so only a good HEAD is trusted. Everything else gets a GET.
  // A page has to be missing on both GETs, because some state sites drop in and out.
  for (const method of ["HEAD", "GET", "GET"]) {
    try {
      const res = await ask(method);
      if (res.body && method === "GET") await res.body.cancel().catch(() => {});
      last = res.status;
      if (verdict(res.status) === "ok") return { url, status: res.status, verdict: "ok" };
    } catch (error) {
      last = error.cause?.code || error.name;
    }
  }
  return { url, status: last, verdict: last === "ENOTFOUND" ? "broken" : typeof last === "number" ? verdict(last) : "unsure" };
}

/** Check links a few at a time, keeping order. */
async function checkAll(rows, size = 6, get = fetch) {
  const out = [];
  // A few at a time, so no site gets a crowd of requests.
  for (let i = 0; i < rows.length; i += size)
    out.push(...(await Promise.all(rows.slice(i, i + size).map(async r => ({ ...r, ...(await checkLink(r.url, get)) })))));
  return out;
}

/** The text of the issue about broken links. */
const linksBody = broken =>
  [
    "These source pages are gone. Find where each one moved, and update the link in the app:",
    "",
    ...broken.map(r => "- [ ] [" + r.title + "](" + r.url + ") (" + r.status + ") · " + r.where.join(", "))
  ].join("\n");

/** The words of a page without its code. */
const plain = html =>
  html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;|&rsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
/** Links and short lines on a page that match a pattern, to find where a source moved. */
function matches(html, base, pattern) {
  const want = new RegExp(pattern, "i"),
    found = new Map();
  // Each link on the page whose address or words fit.
  for (const [, , href, label] of html.matchAll(/<a\b[^>]*?href\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi)) {
    const text = plain(label);
    if (!want.test(href) && !want.test(text)) continue;
    try {
      found.set(new URL(href.replace(/&amp;/g, "&"), base).href, text.slice(0, 120));
    } catch {
      /* not a usable address */
    }
  }
  const text = plain(html),
    lines = [];
  // Up to six places in the text, not too close together.
  for (const m of text.matchAll(new RegExp(pattern, "gi"))) {
    if (lines.length === 6) break;
    if (!lines.length || m.index > lines.at(-1).at + 150)
      lines.push({ at: m.index, text: text.slice(Math.max(0, m.index - 110), m.index + 200) });
  }
  return { links: [...found].slice(0, 40), lines: lines.map(l => l.text) };
}
/** Text of a PDF, when pdftotext is installed (the workflow installs it for look-ups). */
function pdfText(buffer) {
  const file = require("node:path").join(require("node:os").tmpdir(), "look.pdf");
  require("node:fs").writeFileSync(file, buffer);
  try {
    return require("node:child_process").execFileSync("pdftotext", ["-q", file, "-"], { maxBuffer: 64e6 }).toString().replace(/[<>]/g, " ");
  } catch {
    return "";
  }
}
/** Reads a few pages and prints what they say, for checking a rule by hand. */
async function look(list) {
  // One page to look at on each line.
  for (const row of list
    .split(/[\n;]+/)
    .map(r => r.trim())
    .filter(Boolean)) {
    const [url, pattern] = row.split("::").map(x => x.trim());
    try {
      const res = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(25000),
        headers: { "User-Agent": "Mozilla/5.0 (compatible; PracticeWorld link check; +https://github.com/spgilm/PracticeWorld)" }
      });
      console.log("LOOK " + res.status + " " + res.url + " [" + (res.headers.get("content-type") || "") + "]");
      const type = res.headers.get("content-type") || "";
      const body =
        /pdf/.test(type) || /\.pdf($|[?#])/i.test(res.url)
          ? pdfText(Buffer.from(await res.arrayBuffer()))
          : /html|text/.test(type)
            ? await res.text()
            : "";
      const hit = matches(body, res.url, pattern || ".");
      if (process.env.LOOK_LINKS !== "no") for (const [href, text] of hit.links) console.log("  LINK " + text + " → " + href);
      // The lines that were found.
      for (const line of hit.lines) console.log("  TEXT …" + line + "…");
    } catch (error) {
      console.log("LOOK failed " + url + " " + (error.cause?.code || error.name));
    }
  }
}

/** A call to GitHub for this repository. */
async function github(path, options = {}) {
  const res = await fetch("https://api.github.com/repos/" + process.env.GITHUB_REPOSITORY + path, {
    ...options,
    headers: {
      Authorization: "Bearer " + process.env.GITHUB_TOKEN,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    }
  });
  if (!res.ok) throw new Error("GitHub " + path + " → " + res.status);
  return res.json();
}

/** Prints which state rules are due for a re-check and which source links look broken. With --issues it opens issues. */
async function main() {
  if (process.env.LOOK) return look(process.env.LOOK);
  const all = topics(),
    now = Date.now(),
    write = process.argv.includes("--issues");
  const soon = due(all, now);
  console.log(
    soon.length
      ? soon.map(t => t.name + ": " + t.left + " days left").join("\n")
      : "Nothing is due. Next: " +
          all
            .map(t => [daysLeft(t.checked, now), t.name])
            .sort((a, b) => a[0] - b[0])[0]
            .join(" days, ")
  );
  const rows = links(
    all,
    Object.values(require("../src/staff-academy.js").sources).filter(([, url]) => !all.some(t => t.links.some(l => l[1] === url)))
  );
  const checked = await checkAll(rows);
  // First the pages that are gone, then the ones a person should look at.
  for (const kind of ["broken", "unsure"])
    // Each of them, with where it is used.
    for (const r of checked.filter(x => x.verdict === kind))
      console.log(kind.toUpperCase() + " " + r.status + " " + r.url + " (" + r.where.join(", ") + ")");
  const broken = checked.filter(r => r.verdict === "broken");
  console.log(
    checked.length +
      " links: " +
      checked.filter(r => r.verdict === "ok").length +
      " ok, " +
      broken.length +
      " broken, " +
      checked.filter(r => r.verdict === "unsure").length +
      " to look at by hand"
  );
  if (!write) return;
  const open = (await github("/issues?state=open&per_page=100")).filter(i => !i.pull_request);
  // Open an issue for each topic that is due.
  for (const issue of dueIssues(
    all,
    open.map(i => i.title),
    now
  )) {
    await github("/issues", { method: "POST", body: JSON.stringify(issue) });
    console.log("Opened: " + issue.title);
  }
  if (broken.length) {
    const old = open.find(i => i.title === LINKS_TITLE),
      body = linksBody(broken);
    if (!old) await github("/issues", { method: "POST", body: JSON.stringify({ title: LINKS_TITLE, body }) });
    else if (old.body !== body) await github("/issues/" + old.number, { method: "PATCH", body: JSON.stringify({ body }) });
  }
}

module.exports = {
  topics,
  daysLeft,
  due,
  dueIssues,
  issueTitle,
  links,
  verdict,
  checkLink,
  checkAll,
  linksBody,
  matches,
  WARN_DAYS,
  LINKS_TITLE
};
if (require.main === module)
  main().catch(error => {
    console.error(error);
    process.exit(1);
  });
