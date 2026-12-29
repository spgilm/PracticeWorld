"use strict";
/*
 * Offline support. Network first, so the live site always wins when online. The saved copy helps out when there is no connection,
 * when the site answers with an error, and when an answer takes too long.
 *  1. On install, the page and every script it loads are saved, so PracticeWorld opens without a connection.
 *  2. Once the page is idle it asks for "extras": the Staff academy, state rules, translations, pictures and other pages.
 *     Only files whose hash changed in manifest.json are fetched again. Scripts that are also in a joined file are skipped.
 *     The page and the scripts it starts with are kept as one set: a dropped connection leaves the whole older set, never half of each.
 *  3. Recorded voices are bigger, so they are saved only when someone asks for them.
 */
const CORE = "practiceworld-offline-v2",
  VOICES = "practiceworld-voices-v1",
  RECORD = "offline-record.json",
  DONE = "offline-done.json",
  SET = "offline-first.json";
/** Recorded voices. They are large, so each is saved only after someone hears it. */
const isVoice = path => /^src\/dialogue-(clips|extra)-\d+\.js$/.test(path);
/** What the app can do without at first: stories, pictures, fonts and the pages about the project. */
const isExtra = path =>
  !isVoice(path) &&
  (/^(src|media\/photos)\/.+\.(js|svg|png|jpg|webp|woff2|json)$/.test(path) ||
    /^(about|whats-new|case-study|credits|stats|branches)\.html$|^(pages\.(css|js)|branches\.js(on)?|dark\.css)$/.test(path));

/** Every file of the newest version and its fingerprint, always asked from the site. */
const files = async () => (await (await fetch("manifest.json", { cache: "no-cache" })).json()).filter(file => !file.joined);
/** The names in the saved first set, and which version it is. Null before the first save. */
let knownSet = null;
/** Reads the names of the saved first set once, and remembers them. */
async function firstSet() {
  if (!knownSet) {
    const saved = await (await caches.open(CORE)).match(SET);
    knownSet = saved ? await saved.json() : null;
  }
  return knownSet;
}
/** One long word that changes when any of these files change. */
const versionOf = (list, names) => names.map(name => list.find(file => file.path === name)?.sha256 || "").join(" ");
/** Downloads the page and everything it starts with, and only then puts all of it in place of the older set. */
async function saveFirstSet(list) {
  /** Fetches a file whole and makes a plain response that can be cached. */
  const whole = async path => {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(path);
    const headers = new Headers(response.headers);
    // The body is unpacked by now.
    for (const name of ["content-encoding", "content-length"]) headers.delete(name);
    return { path, body: await response.arrayBuffer(), headers };
  };
  const page = await whole("index.html"),
    scripts = [...new TextDecoder().decode(page.body).matchAll(/src="(src\/[^"]+\.js)"/g)].map(m => m[1]),
    names = ["index.html", "style.css", "manifest.webmanifest", "src/icons/icon-192.png", ...scripts],
    parts = [page, { ...page, path: "./" }, ...(await Promise.all(names.slice(1).map(whole)))],
    cache = await caches.open(CORE),
    set = { names, version: versionOf(list, names) };
  await Promise.all(parts.map(part => cache.put(part.path, new Response(part.body, { headers: part.headers }))));
  await cache.put(SET, new Response(JSON.stringify(set), { headers: { "Content-Type": "application/json" } }));
  knownSet = set;
}

self.addEventListener("install", event => {
  event.waitUntil(files().then(saveFirstSet));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== CORE && k !== VOICES).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/** Someone who opens something right away shouldn't wait behind the offline copy, so saving pauses while the page asks for a file. */
let asking = 0;
/** Lets the page's own requests go first, so saving in the background never slows it down. */
async function pageFirst() {
  // At most ten seconds, in case a request never ends.
  for (let i = 0; asking && i < 50; i++) await new Promise(done => setTimeout(done, 200));
}
/** Saves every wanted file into a cache, skipping ones that have not changed. Returns {total, saved, failed}. */
async function save(name, wanted, report = () => {}) {
  const cache = await caches.open(name),
    all = await files(),
    set = name === CORE ? await firstSet() : null;
  // If this stops halfway, the older set stays, and the next visit tries again.
  if (set && set.version !== versionOf(all, set.names)) await saveFirstSet(all).catch(() => {});
  const inSet = new Set((await firstSet())?.names),
    list = all.filter(file => wanted(file.path) && !(name === CORE && inSet.has(file.path)));
  const old = await cache.match(RECORD),
    record = old ? await old.json() : {};
  let saved = 0,
    failed = 0,
    at = 0,
    changing = null;
  /** Whether everything is here, so the page only promises what is true. A visit that ends halfway leaves "not yet". */
  const tell = whole => cache.put(DONE, new Response(JSON.stringify({ whole }), { headers: { "Content-Type": "application/json" } }));
  /** Saves files one at a time from the list, skipping ones already cached with the same hash. */
  const worker = async () => {
    // Several of these run at once and take the next file from one list, so no file is fetched twice.
    while (at < list.length) {
      const file = list[at++];
      try {
        if (record[file.path] !== file.sha256 || !(await cache.match(file.path))) {
          if (name === CORE) await (changing ||= tell(false));
          await pageFirst();
          const response = await fetch(file.path, { cache: "no-cache", priority: "low" });
          if (!response.ok) throw new Error(file.path);
          await cache.put(file.path, response);
          record[file.path] = file.sha256;
        }
        saved++;
      } catch {
        delete record[file.path];
        failed++;
      }
      report({ total: list.length, saved, failed });
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker));
  await cache.put(RECORD, new Response(JSON.stringify(record), { headers: { "Content-Type": "application/json" } }));
  if (name === CORE) await tell(!failed);
  return { total: list.length, saved, failed };
}
/** Whether every activity is saved on this device. */
async function everything() {
  const done = await (await caches.open(CORE)).match(DONE);
  return !!done && (await done.json()).whole;
}
/** How many voice files are saved on this device. */
const voiceCount = async () =>
  (await (await caches.open(VOICES)).keys()).filter(r => isVoice(new URL(r.url).pathname.replace(/^.*\/src\//, "src/"))).length;

/** Answers the page: save the extras for offline use, or say what is saved. */
self.addEventListener("message", event => {
  const port = event.ports[0],
    kind = event.data && event.data.type;
  const jobs = {
    async extras() {
      const done = await save(CORE, isExtra, event.data.report ? now => port.postMessage({ progress: now }) : undefined);
      // Saved voices follow a new release too.
      if (await voiceCount()) await save(VOICES, isVoice);
      return done;
    },
    voices: () => save(VOICES, isVoice, now => port.postMessage({ progress: now })),
    async "remove-voices"() {
      await caches.delete(VOICES);
      return {};
    },
    status: async () => ({ voices: await voiceCount(), everything: await everything() })
  };
  if (!port || !Object.hasOwn(jobs, kind)) return;
  event.waitUntil(
    jobs[kind]().then(
      done => port.postMessage({ done }),
      () => port.postMessage({ error: true })
    )
  );
});

/** After this long without an answer, a saved copy opens. The download goes on, for next time. */
const WAIT = 7000;
/** When a page came from the saved copy, its scripts do, too, for a minute. A page and scripts of two versions don't fit together. */
let copyUntil = 0;
/** The saved copy of what was asked for. A page nobody saved opens the app. */
const copyOf = async request =>
  (await caches.match(request, { ignoreSearch: true })) || (request.mode === "navigate" ? caches.match("index.html") : undefined);
/** Network first. When the network fails, the site has trouble or nothing comes for a while, the saved copy answers. */
async function answer(request, path, network) {
  const page = request.mode === "navigate",
    starts = !page && (await firstSet())?.names.includes(path);
  if (starts && Date.now() < copyUntil) {
    const saved = await copyOf(request);
    if (saved) return saved;
  }
  try {
    const late = {},
      // The scripts a page starts with wait for the network when the page itself came from there.
      first = starts ? await network : await Promise.race([network, new Promise(done => setTimeout(done, WAIT, late))]);
    if (first !== late && first.status < 500) return first;
    const saved = await copyOf(request);
    if (saved && page) copyUntil = Date.now() + 60000;
    return saved || (await network);
  } catch {
    return (await copyOf(request)) || Response.error();
  }
}
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  // The tour video streams in parts, which can't be saved here.
  if (request.method !== "GET" || url.origin !== self.location.origin || /\.(mp4|webm)$/.test(url.pathname)) return;
  asking++;
  const path = url.pathname.slice(new URL("./", self.location.href || self.location.origin + "/").pathname.length) || "index.html",
    network = fetch(request).finally(() => asking--);
  event.respondWith(answer(request, path, network));
  // Keeps what arrived, also when the saved copy has answered already. The first set is saved as a whole, never here.
  event.waitUntil(
    network
      .then(async response => {
        if (!response.ok) return;
        const copy = response.clone();
        if (!(await firstSet())?.names.includes(path)) await (await caches.open(CORE)).put(request, copy);
      })
      .catch(() => {})
  );
});
