"use strict";
/*
 * Offline support. Network first, so the live site always wins when online; the saved copy is the fallback.
 *  1. On install, the page and every script it loads are saved, so PracticeWorld opens without a connection.
 *  2. Once the page is idle it asks for "extras": the Staff academy, state rules, translations, pictures and other pages.
 *     Only files whose hash changed in manifest.json are fetched again. Scripts that are also in a joined file are skipped.
 *     The page and the scripts it starts with are kept as one set: a dropped connection leaves the whole older set, never half of each.
 *  3. Recorded voices are bigger, so they are saved only when someone asks for them.
 */
const CORE = "practiceworld-offline-v2",
  VOICES = "practiceworld-voices-v1",
  RECORD = "offline-record.json",
  SET = "offline-first.json";
const isVoice = path => /^src\/dialogue-(clips|extra)-\d+\.js$/.test(path);
const isExtra = path =>
  !isVoice(path) &&
  (/^(src|media\/photos)\/.+\.(js|svg|png|jpg|webp|woff2|json)$/.test(path) ||
    /^(about|whats-new|case-study|credits|stats|branches)\.html$|^(pages\.(css|js)|branches\.js(on)?|dark\.css)$/.test(path));

const files = async () => (await (await fetch("manifest.json", { cache: "no-cache" })).json()).filter(file => !file.joined);
/** The names in the saved first set, and which version it is. Null before the first save. */
let knownSet = null;
async function firstSet() {
  if (!knownSet) {
    const saved = await (await caches.open(CORE)).match(SET);
    knownSet = saved ? await saved.json() : null;
  }
  return knownSet;
}
const versionOf = (list, names) => names.map(name => list.find(file => file.path === name)?.sha256 || "").join(" ");
/** Downloads the page and everything it starts with, and only then puts all of it in place of the older set. */
async function saveFirstSet(list) {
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
    at = 0;
  const worker = async () => {
    while (at < list.length) {
      const file = list[at++];
      try {
        if (record[file.path] !== file.sha256 || !(await cache.match(file.path))) {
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
  return { total: list.length, saved, failed };
}
/** How many voice files are saved on this device. */
const voiceCount = async () =>
  (await (await caches.open(VOICES)).keys()).filter(r => isVoice(new URL(r.url).pathname.replace(/^.*\/src\//, "src/"))).length;

self.addEventListener("message", event => {
  const port = event.ports[0],
    kind = event.data && event.data.type;
  const jobs = {
    async extras() {
      const done = await save(CORE, isExtra);
      // Saved voices follow a new release too.
      if (await voiceCount()) await save(VOICES, isVoice);
      return done;
    },
    voices: () => save(VOICES, isVoice, now => port.postMessage({ progress: now })),
    async "remove-voices"() {
      await caches.delete(VOICES);
      return {};
    },
    status: async () => ({ voices: await voiceCount() })
  };
  if (!port || !Object.hasOwn(jobs, kind)) return;
  event.waitUntil(
    jobs[kind]().then(
      done => port.postMessage({ done }),
      () => port.postMessage({ error: true })
    )
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  // The tour video streams in parts, which can't be saved here.
  if (request.method !== "GET" || url.origin !== self.location.origin || /\.(mp4|webm)$/.test(url.pathname)) return;
  asking++;
  event.respondWith(
    fetch(request)
      .finally(() => asking--)
      .then(response => {
        if (response.ok) {
          const copy = response.clone(),
            path = url.pathname.slice(new URL("./", self.location.href || self.location.origin + "/").pathname.length) || "index.html";
          event.waitUntil(
            firstSet().then(async set => {
              if (!set?.names.includes(path)) await (await caches.open(CORE)).put(request, copy);
            })
          );
        }
        return response;
      })
      .catch(
        async () =>
          (await caches.match(request, { ignoreSearch: true })) ||
          (request.mode === "navigate" ? caches.match("index.html") : Response.error())
      )
  );
});
