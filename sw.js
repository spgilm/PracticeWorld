"use strict";
/*
 * Offline support. Network first, so the live site always wins when online; the saved copy is the fallback.
 *  1. On install, the page and every script it loads are saved, so PracticeWorld opens without a connection.
 *  2. Once the page is idle it asks for "extras": the Staff academy, state rules, translations, pictures and other pages.
 *     Only files whose hash changed in manifest.json are fetched again. Scripts that are also in a joined file are skipped.
 *  3. Recorded voices are bigger, so they are saved only when someone asks for them.
 */
const CORE = "practiceworld-offline-v2",
  VOICES = "practiceworld-voices-v1",
  RECORD = "offline-record.json";
const isVoice = path => /^src\/dialogue-(clips|extra)-\d+\.js$/.test(path);
const isExtra = path =>
  !isVoice(path) &&
  (/^(src|media\/photos)\/.+\.(js|svg|png|jpg|webp|woff2|json)$/.test(path) ||
    /^(about|whats-new|case-study|credits|stats|branches)\.html$|^(pages\.(css|js)|branches\.js(on)?|dark\.css)$/.test(path));

self.addEventListener("install", event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CORE);
      const page = await fetch("index.html", { cache: "no-cache" });
      const html = await page.clone().text();
      await cache.put("index.html", page);
      const scripts = [...html.matchAll(/src="(src\/[^"]+\.js)"/g)].map(m => m[1]);
      await cache.addAll(["./", "style.css", "manifest.webmanifest", "src/icons/icon-192.png", ...scripts]);
    })()
  );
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

/** Saves every wanted file into a cache, skipping ones that have not changed. Returns {total, saved, failed}. */
async function save(name, wanted, report = () => {}) {
  const cache = await caches.open(name);
  const list = (await (await fetch("manifest.json", { cache: "no-cache" })).json()).filter(file => !file.joined && wanted(file.path));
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
          const response = await fetch(file.path, { cache: "no-cache" });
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
  await Promise.all(Array.from({ length: 6 }, worker));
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
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CORE).then(cache => cache.put(request, copy)));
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
