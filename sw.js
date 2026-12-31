"use strict";
/*
 * Offline support. Network first, so the live site always wins when online. The saved copy helps out when there is no connection,
 * when the site answers with an error, and when an answer takes too long.
 *  1. On install, the page and every script it loads are saved, so PracticeWorld opens without a connection.
 *     They are kept as one set in a place of their own. A new set is written beside the old one, and one small note says which set
 *     counts. So whatever stops halfway, the older set is still whole (item 977).
 *  2. Once the page is idle it asks for "extras": the Staff academy, state rules, translations, pictures and other pages.
 *     Only files whose hash changed in manifest.json are fetched again. Scripts that are also in a joined file are skipped.
 *     What is saved is written down along the way, so a stopped download goes on where it was (963).
 *  3. Recorded voices are bigger, so they are saved only when someone asks for them.
 *  4. Two tabs that ask for the same thing share one download, and a tab that closes doesn't stop it for the other (979).
 */
const CORE = "practiceworld-offline-v2",
  VOICES = "practiceworld-voices-v1",
  // Where the page and its first scripts are. Each set gets a number of its own after this.
  FIRST = "practiceworld-first-",
  // The fingerprint of every file that is saved, the list of everything that should be, and which first set counts.
  RECORD = "offline-record.json",
  LIST = "offline-list.json",
  SET = "offline-first.json",
  // The window "Use without internet" comes with the first set, because it is needed most when there is no connection.
  HELP = "src/bundles/offline.js";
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
/** Something as a saved file that can be read back with .json(). */
const note = data => new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } });
/** One long word that changes when any of these files change. */
const versionOf = (list, names) => names.map(name => list.find(file => file.path === name)?.sha256 || "").join(" ");
let sets = 0;
/**
 * Deletes first sets that nobody uses: the one before, and any that stopped halfway more than a day ago. A newer one may still be on its
 * way, saved by another version of this file, so it is left alone.
 */
async function dropSets(keep, before) {
  const born = name => parseInt(name.slice(FIRST.length), 36);
  // Each place that holds a first set.
  for (const name of await caches.keys())
    if (name.startsWith(FIRST) && name !== keep && (name === before || Date.now() - born(name) > 864e5)) await caches.delete(name);
}
/** Is every file of this set really there? A browser that is short of room can take some away. */
async function setIsWhole(set) {
  const here = new Set(await namesIn(set.cache || CORE));
  return set.names.every(name => here.has(name));
}
/** Downloads the page and everything it starts with into a new place, and only then lets it count. */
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
    help = list.some(file => file.path === HELP) ? [HELP] : [],
    names = ["index.html", "style.css", "manifest.webmanifest", "src/icons/icon-192.png", ...scripts, ...help],
    parts = [page, { ...page, path: "./" }, ...(await Promise.all(names.slice(1).map(whole)))],
    before = await firstSet(),
    place = FIRST + Date.now().toString(36) + "-" + sets++,
    cache = await caches.open(place),
    set = { names, version: versionOf(list, names), cache: place };
  await Promise.all(parts.map(part => cache.put(part.path, new Response(part.body, { headers: part.headers }))));
  if (!(await setIsWhole(set))) throw new Error(place);
  // One small file says which set counts. Until it is written, the older set does.
  const core = await caches.open(CORE);
  await core.put(SET, note(set));
  knownSet = set;
  await dropSets(place, before?.cache);
  // Before December 31, 2026 the first set was kept with everything else.
  if (before && !before.cache) for (const name of ["./", ...before.names]) await core.delete(name);
}

self.addEventListener("install", event => {
  event.waitUntil(files().then(saveFirstSet));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(
    firstSet()
      .then(async set => {
        // Places from older versions.
        for (const name of await caches.keys()) if (![CORE, VOICES].includes(name) && !name.startsWith(FIRST)) await caches.delete(name);
        await dropSets(set?.cache);
      })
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
/** What is saved in a cache: the fingerprint of each file, read once and then kept up to date here. */
const records = new Map();
const recordOf = name => {
  if (!records.has(name))
    records.set(
      name,
      caches
        .open(name)
        .then(cache => cache.match(RECORD))
        .then(old => (old ? old.json() : {}))
    );
  return records.get(name);
};
/** Writes the fingerprints down, so a download that stops goes on from here. */
const keepRecord = async name => (await caches.open(name)).put(RECORD, note(await recordOf(name)));
/** Files on their way right now. Two jobs, or two tabs, that want the same file wait for the same download. */
const coming = new Map();
let since = 0;
/** Makes sure one file is saved in its newest form. Someone who waits for it gets it `now`, before the page's own requests are done. */
function saveFile(name, file, now) {
  const key = name + " " + file.path;
  if (!coming.has(key))
    coming.set(
      key,
      (async () => {
        const cache = await caches.open(name),
          record = await recordOf(name);
        if (record[file.path] === file.sha256 && (await cache.match(file.path))) return;
        if (!now) await pageFirst();
        delete record[file.path];
        const response = await fetch(file.path, { cache: "no-cache", priority: now ? "high" : "low" });
        if (!response.ok) throw new Error(file.path);
        await cache.put(file.path, response);
        record[file.path] = file.sha256;
        // Now and then, so a visit that ends halfway loses almost nothing.
        if (++since % 8 === 0) await keepRecord(name);
      })().finally(() => coming.delete(key))
    );
  return coming.get(key);
}
/** Saves these files, three at a time, and says how far it is. Returns {total, saved, failed}. */
async function saveFiles(name, list, report = () => {}, now = false) {
  let saved = 0,
    failed = 0,
    at = 0;
  /** Takes the next file from the list until there are none. */
  const worker = async () => {
    while (at < list.length) {
      try {
        await saveFile(name, list[at++], now);
        saved++;
      } catch {
        failed++;
      }
      report({ total: list.length, saved, failed });
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker));
  await keepRecord(name);
  return { total: list.length, saved, failed };
}
/** The newest list of files. The first set is brought up to date on the way, and the list of what should be saved is written down. */
async function freshList() {
  const all = await files(),
    set = await firstSet();
  // If this stops halfway, the older set stays, and the next visit tries again.
  if (set && (set.version !== versionOf(all, set.names) || !(await setIsWhole(set)))) await saveFirstSet(all).catch(() => {});
  const inSet = new Set((await firstSet())?.names),
    list = all.filter(file => isExtra(file.path) && !inSet.has(file.path));
  await (await caches.open(CORE)).put(LIST, note(list));
  return { all, list };
}
/** The names of the files in a cache. */
const namesIn = async name => (await (await caches.open(name)).keys()).map(request => pathOf(request.url));
/** Which files should be saved and aren't, or are older. Null before the first list. It looks at what is really there (980). */
async function missing() {
  const set = await firstSet(),
    saved = await (await caches.open(CORE)).match(LIST);
  if (!saved) return null;
  // Without a whole first set nothing opens, whatever else is there.
  if (set && !(await setIsWhole(set))) return [{ path: "index.html" }];
  const record = await recordOf(CORE),
    here = new Set(await namesIn(CORE));
  return (await saved.json()).filter(file => record[file.path] !== file.sha256 || !here.has(file.path));
}
/** How many voice files are saved on this device. */
const voiceCount = async () => (await namesIn(VOICES)).filter(isVoice).length;

/** Jobs that are running, each with everyone who wants to hear how far it is. */
const running = new Map();
/** Starts a job, or joins it when another tab started it already. */
function shared(kind, start, report) {
  if (!running.has(kind)) {
    const listeners = new Set(),
      job = start(now => listeners.forEach(tell => tell(now))).finally(() => running.delete(kind));
    running.set(kind, { job, listeners });
  }
  if (report) running.get(kind).listeners.add(report);
  return running.get(kind).job;
}

/** Answers the page: save files for use without internet, or say what is saved. */
self.addEventListener("message", event => {
  const port = event.ports[0],
    { type: kind, report, paths } = event.data || {},
    // Only names of files. Anything else a page sends is left out.
    asked = (Array.isArray(paths) ? paths : []).filter(path => typeof path === "string").slice(0, 200),
    tell = now => port.postMessage({ progress: now }),
    progress = report ? tell : undefined;
  const jobs = {
    /** Everything but the voices. Saved voices follow a new release too. */
    extras: () =>
      shared(
        "extras",
        async say => {
          const { all, list } = await freshList(),
            done = await saveFiles(CORE, list, say);
          if (await voiceCount())
            await saveFiles(
              VOICES,
              all.filter(file => isVoice(file.path))
            );
          return done;
        },
        progress
      ),
    voices: () =>
      shared(
        "voices",
        async say =>
          saveFiles(
            VOICES,
            (await files()).filter(file => isVoice(file.path)),
            say
          ),
        tell
      ),
    /** Some files first, for one activity, without waiting for the rest (962). */
    async some() {
      const { list } = await freshList();
      return saveFiles(
        CORE,
        list.filter(file => asked.includes(file.path)),
        tell,
        true
      );
    },
    /** Which of these files aren't saved (961). A file of the first set is always there. */
    async lacking() {
      const here = new Set([...((await firstSet())?.names || []), ...(await namesIn(CORE)), ...(await namesIn(VOICES))]);
      return asked.filter(path => !here.has(path));
    },
    /** How many bytes are still to come: for these files, or for everything, or for the voices (964). Null when the list has no sizes. */
    async size() {
      const { all, list } = await freshList(),
        voices = event.data.of === "voices",
        place = voices ? VOICES : CORE,
        record = await recordOf(place),
        // A file that was saved once can be gone again, so what is really there counts.
        here = new Set(await namesIn(place)),
        want = (voices ? all.filter(file => isVoice(file.path)) : list).filter(
          file => (record[file.path] !== file.sha256 || !here.has(file.path)) && (!asked.length || asked.includes(file.path))
        );
      return want.every(file => file.bytes >= 0) ? want.reduce((sum, file) => sum + file.bytes, 0) : null;
    },
    async "remove-voices"() {
      await caches.delete(VOICES);
      records.delete(VOICES);
      return {};
    },
    async status() {
      const gone = await missing();
      return { voices: await voiceCount(), everything: gone?.length === 0, missing: gone && gone.map(file => file.path) };
    }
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
/** The name of a file from its address: "src/app.js", or "index.html" for the app itself. */
const pathOf = address =>
  new URL(address).pathname.slice(new URL("./", self.location.href || self.location.origin + "/").pathname.length) || "index.html";
/** The saved copy of what was asked for. The first set comes from its own place. A page nobody saved opens the app. */
async function copyOf(request) {
  const set = await firstSet(),
    first = set && (await caches.open(set.cache || CORE)),
    path = pathOf(request.url);
  if (first && set.names.includes(path)) {
    const own = await first.match(path);
    if (own) return own;
  }
  return (await caches.match(request, { ignoreSearch: true })) || (request.mode === "navigate" ? first?.match("index.html") : undefined);
}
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
  const path = pathOf(request.url),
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
