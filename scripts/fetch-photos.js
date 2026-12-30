/**
 * fetch-photos.js — Finds photo candidates for the free photo pack (roadmap item 85).
 * Runs only in the manual "Fetch photo candidates" GitHub Actions workflow. It searches the free
 * Openverse API and Wikimedia Commons for CC0 and public-domain photos, shrinks them to WebP
 * (640 px wide, 80 KB at most) and writes candidates.json plus numbered contact sheets. Nothing here is published: a person
 * looks at every candidate before any photo is added to media/photos.
 *
 * Usage: node scripts/fetch-photos.js <outDir> [subject,subject]
 */
"use strict";
const fs = require("node:fs"),
  path = require("node:path");

const API = "https://api.openverse.org/v1/images/",
  COMMONS = "https://commons.wikimedia.org/w/api.php";
const LICENSES = Object.freeze(["cc0", "pdm"]);
const MAX_BYTES = 80 * 1024,
  WIDTH = 640,
  PER_SUBJECT = 16;
const AGENT = "PracticeWorld photo pack (https://github.com/spgilm/PracticeWorld)";

/** Subject id (a scene name in places-art.js, or a step picture) → searches to try, best first. */
const SUBJECTS = Object.freeze({
  bus: ["bus stop shelter", "city bus stop"],
  laundromat: ["laundromat washing machines", "laundromat"],
  pharmacy: ["prescription bottles", "pill bottles", "pill organizer", "pharmacy interior"],
  store: ["grocery store aisle", "supermarket aisle", "supermarket produce"],
  checkout: ["supermarket checkout", "cash register store"],
  cafe: ["cafe counter interior", "coffee shop interior"],
  kitchen: ["kitchen counter home", "home kitchen"],
  library: ["library bookshelves", "library interior"],
  office: ["office desk computer", "empty office"],
  classroom: ["empty classroom", "classroom desks"],
  bank: ["bank building", "atm machine"],
  clinic: ["examination room", "medical examination table", "waiting room chairs", "hospital corridor"],
  salon: ["barber shop chair", "hair salon interior"],
  gym: ["gym equipment", "fitness center treadmill"],
  postoffice: ["post office boxes", "letters envelopes", "mail parcels", "post office"],
  restaurant: ["restaurant table setting", "diner interior booth"],
  theater: ["movie theater seats", "cinema seats"],
  bowling: ["bowling alley lanes", "bowling pins"],
  hotelroom: ["hotel room bed", "hotel room"],
  carwash: ["car wash", "washing car"],
  kennel: ["shelter dog", "dog sitting", "dog leash", "dog"],
  warehouse: ["warehouse shelves", "warehouse boxes"],
  park: ["park bench trees", "park path"],
  garden: ["vegetable garden bed", "community garden"],
  street: ["crosswalk street", "main street shops"]
});

/** Text from another site made short, on one line. */
const clean = v =>
  String(v || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
/** Keeps only results whose license is really CC0 or public domain and that carry a source link. */
function usable(r) {
  return (
    !!r && LICENSES.includes(r.license) && /^https:\/\//.test(r.url || "") && /^https?:\/\//.test(r.foreign_landing_url || "") && !r.mature
  );
}
/** One photo candidate: where it came from, who made it, its license and links. */
const record = (subject, n, r) => ({
  subject,
  n,
  id: r.id,
  title: clean(r.title) || "Untitled",
  creator: clean(r.creator) || "Unknown",
  license: r.license,
  licenseUrl: r.license_url || "",
  source: clean(r.source),
  page: r.foreign_landing_url,
  url: r.url,
  width: r.width || 0,
  height: r.height || 0
});

/** Waits a moment, so the sites don't get too many requests. */
const sleep = ms => new Promise(r => setTimeout(r, ms));
/** Asks a site for data. It gets 30 seconds. */
const getJson = async url => {
  const r = await fetch(url, { headers: { "User-Agent": AGENT, Accept: "application/json" }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
};

// Openverse allows only a few anonymous searches in a row, so the first refusal switches it off for this run.
let openverse = true;
/** Searches Openverse for photos with a free license. Returns nothing when it isn't set up or fails. */
async function searchOpenverse(q) {
  if (!openverse) return [];
  try {
    return (
      (await getJson(API + "?" + new URLSearchParams({ q, license: LICENSES.join(","), category: "photograph", page_size: "20" })))
        .results || []
    );
  } catch (e) {
    console.log("Openverse off:", e.message);
    openverse = false;
    return [];
  }
}
/** Turns a Wikimedia Commons file into the same shape, or null when its license isn't CC0 or public domain. */
function fromCommons(p) {
  const info = p?.imageinfo?.[0],
    m = info?.extmetadata || {},
    name = String(m.LicenseShortName?.value || "");
  const license = /^CC0/i.test(name) ? "cc0" : /^public domain/i.test(name) ? "pdm" : null;
  if (!license || !/^image\/jpeg$/.test(info.mime || "")) return null;
  /** Text without tags. */
  const text = v =>
    String(v || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&[a-z#0-9]+;/gi, " ");
  return {
    id: "commons-" + p.pageid,
    title: text(p.title)
      .replace(/^File:/, "")
      .replace(/\.jpe?g$/i, ""),
    creator: text(m.Artist?.value),
    license,
    license_url:
      m.LicenseUrl?.value ||
      (license === "cc0" ? "https://creativecommons.org/publicdomain/zero/1.0/" : "https://commons.wikimedia.org/wiki/Help:Public_domain"),
    source: "wikimedia",
    foreign_landing_url: info.descriptionurl,
    url: info.thumburl || info.url,
    width: info.width,
    height: info.height
  };
}
/** Searches Wikimedia Commons for photos with a free license. */
async function searchCommons(q) {
  try {
    const data = await getJson(
      COMMONS +
        "?" +
        new URLSearchParams({
          action: "query",
          format: "json",
          generator: "search",
          gsrnamespace: "6",
          gsrlimit: "30",
          gsrsearch: q + " filetype:bitmap haslicense:unrestricted",
          prop: "imageinfo",
          iiprop: "url|size|mime|extmetadata",
          iiurlwidth: "1280",
          iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist"
        })
    );
    return Object.values(data.query?.pages || {})
      .sort((a, b) => a.index - b.index)
      .map(fromCommons)
      .filter(Boolean);
  } catch (e) {
    console.log("Commons:", e.message);
    return [];
  }
}

/** Searches every subject (or only the ones asked for), saves small copies and writes the list of candidates. */
async function main(out, only) {
  const sharp = require("sharp");
  fs.mkdirSync(out, { recursive: true });
  const all = [];
  // Each subject we need photos of.
  for (const [subject, queries] of Object.entries(SUBJECTS)) {
    if (only.length && !only.includes(subject)) continue;
    const seen = new Set(),
      thumbs = [];
    // Search with each phrase until there are enough.
    for (const q of queries) {
      if (thumbs.length >= PER_SUBJECT) break;
      const found = [...(await searchOpenverse(q)), ...(await searchCommons(q))];
      // Each photo with a license we can use.
      for (const r of found.filter(usable)) {
        if (thumbs.length >= PER_SUBJECT) break;
        if (seen.has(r.id) || (r.width && r.width < 640) || (r.width && r.height && r.height > r.width * 1.1)) continue;
        seen.add(r.id);
        try {
          await sleep(700);
          let res = await fetch(r.url, { headers: { "User-Agent": AGENT }, signal: AbortSignal.timeout(30000) });
          if (res.status === 429) {
            await sleep(20000);
            res = await fetch(r.url, { headers: { "User-Agent": AGENT }, signal: AbortSignal.timeout(30000) });
          }
          if (!res.ok) {
            console.log(subject, "skipped, HTTP", res.status);
            continue;
          }
          const input = Buffer.from(await res.arrayBuffer());
          let webp = null;
          // Make it smaller until it fits, a little less sharp each time.
          for (const quality of [78, 68, 58, 48]) {
            webp = await sharp(input).rotate().resize({ width: WIDTH, height: 400, fit: "cover" }).webp({ quality }).toBuffer();
            if (webp.length <= MAX_BYTES) break;
          }
          if (webp.length > MAX_BYTES) continue;
          const n = thumbs.length + 1;
          fs.writeFileSync(path.join(out, subject + "-" + n + ".webp"), webp);
          thumbs.push(
            await sharp(webp)
              .resize(320, 200)
              .composite([
                {
                  input: Buffer.from(
                    '<svg width="320" height="200"><rect width="44" height="34" fill="#000"/><text x="8" y="26" font-size="24" font-family="sans-serif" fill="#fff">' +
                      n +
                      "</text></svg>"
                  )
                }
              ])
              .png()
              .toBuffer()
          );
          all.push({ ...record(subject, n, r), bytes: webp.length });
        } catch (e) {
          console.log(subject, r.id, e.message);
        }
      }
      await sleep(1000);
    }
    if (thumbs.length)
      await sharp({ create: { width: 1280, height: 200 * Math.ceil(thumbs.length / 4), channels: 3, background: "#fff" } })
        .composite(thumbs.map((input, i) => ({ input, left: (i % 4) * 320, top: Math.floor(i / 4) * 200 })))
        .jpeg({ quality: 72 })
        .toFile(path.join(out, "sheet-" + subject + ".jpg"));
    console.log(subject, thumbs.length);
    fs.writeFileSync(path.join(out, "candidates.json"), JSON.stringify(all, null, 1));
  }
}

module.exports = { SUBJECTS, LICENSES, MAX_BYTES, WIDTH, usable, record, fromCommons };
if (require.main === module)
  main(process.argv[2] || "photo-candidates", (process.argv[3] || "").split(",").filter(Boolean)).catch(e => {
    console.error(e);
    process.exit(1);
  });
