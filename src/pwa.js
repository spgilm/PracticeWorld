"use strict";
/**
 * Offline support and "Install as an app". The service worker is skipped under automated testing
 * so tests always load fresh files, unless a test asks for it (browser-tests/offline.spec.js).
 */
let practiceInstallPrompt = null;
/** Offline support: asks the service worker to save files, and tells screens how much is saved. */
const practiceOffline = (() => {
  /** Whether the page runs under automated testing, where the service worker is skipped unless a test asks. */
  const testing = () => {
    try {
      return localStorage.getItem("pw-offline-test") === "on";
    } catch {
      return false;
    }
  };
  const supported = "serviceWorker" in navigator && /^https?:$/.test(location.protocol) && (!navigator.webdriver || testing());
  /** Asks the service worker to do a job and waits for its answer. `more` is what the job needs to know, such as {paths}. */
  async function ask(type, onProgress, more) {
    if (!supported) throw new Error("not supported");
    const { active } = await navigator.serviceWorker.ready;
    /** Sends the job through a private channel and waits for its answer, passing progress on as it comes. */
    return new Promise((resolve, reject) => {
      const { port1, port2 } = new MessageChannel();
      /** An answer from the service worker: progress, an error or the result. */
      port1.onmessage = ({ data }) => {
        if (data.progress) return onProgress?.(data.progress);
        port1.close();
        if (data.error) reject(new Error(type));
        else resolve(data.done);
      };
      active.postMessage({ type, report: !!onProgress, ...more }, [port2]);
    });
  }
  /** "waiting", "saving", "ready", "partly" or "off". Screens that show it listen for "practice-offline". */
  let state = supported ? "waiting" : "off",
    /** How far the saving is, {total, saved, failed}, and whether it stopped because the device is almost full. */
    far = null,
    full = false;
  /** Changes the offline state and tells the screens that show it. */
  const now = next => {
    state = next;
    dispatchEvent(new Event("practice-offline"));
  };
  /** The room that is left on this device, in bytes, or null when the browser doesn't say. */
  async function room() {
    const e = await navigator.storage?.estimate?.().catch(() => null);
    return e?.quota ? Math.max(0, e.quota - (e.usage || 0)) : null;
  }
  /** Saves every activity. Someone saving data keeps the basic offline copy only, unless they ask for the rest. So does a full device (964). */
  async function saveExtras(asked = false) {
    try {
      const left = asked ? null : await room();
      full = left !== null && left < 1.2 * ((await ask("size")) || 0);
      if (!asked && (full || navigator.connection?.saveData)) return now((await ask("status")).everything ? "ready" : "partly");
      now("saving");
      /** Tells the screens now and then how far it is. */
      const tell = progress => {
        far = progress;
        if (progress.saved % 10 === 0) now("saving");
      };
      now((await ask("extras", tell)).failed ? "partly" : "ready");
    } catch {
      now("partly");
    }
  }
  if (supported)
    /** Once the page has loaded, register the service worker, then save the extras when the device is idle. */
    addEventListener("load", () => {
      navigator.serviceWorker
        .register("sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(async () => {
          // Without internet, only the service worker knows what was saved earlier.
          if (navigator.onLine === false) return now((await ask("status")).everything ? "ready" : "partly");
          setTimeout(() => (globalThis.requestIdleCallback || setTimeout)(() => saveExtras()), testing() ? 0 : 4000);
        })
        .catch(() => now("off"));
    });
  // The connection is back, so what is missing can be saved now.
  addEventListener("online", () => state === "partly" && saveExtras());
  return { supported, ask, saveExtras, room, state: () => state, far: () => far, full: () => full };
})();
globalThis.practiceOffline = practiceOffline;
/** Keep the browser's install offer for the Install button, instead of showing it at once. */
addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  practiceInstallPrompt = event;
});
/** Once the app is installed, the offer is gone. */
addEventListener("appinstalled", () => {
  practiceInstallPrompt = null;
});
