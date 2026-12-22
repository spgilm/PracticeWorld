"use strict";
/**
 * Offline support and "Install as an app". The service worker is skipped under automated testing
 * so tests always load fresh files, unless a test asks for it (browser-tests/offline.spec.js).
 */
let practiceInstallPrompt = null;
const practiceOffline = (() => {
  const testing = () => {
    try {
      return localStorage.getItem("pw-offline-test") === "on";
    } catch {
      return false;
    }
  };
  const supported = "serviceWorker" in navigator && /^https?:$/.test(location.protocol) && (!navigator.webdriver || testing());
  /** Asks the service worker to do a job and waits for its answer. */
  async function ask(type, onProgress = () => {}) {
    if (!supported) throw new Error("not supported");
    const { active } = await navigator.serviceWorker.ready;
    return new Promise((resolve, reject) => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = ({ data }) => {
        if (data.progress) return onProgress(data.progress);
        port1.close();
        if (data.error) reject(new Error(type));
        else resolve(data.done);
      };
      active.postMessage({ type }, [port2]);
    });
  }
  /** "waiting", "saving", "ready", "partly" or "off". */
  let state = supported ? "waiting" : "off";
  async function saveExtras() {
    // Someone saving data keeps the basic offline copy only.
    if (navigator.connection?.saveData) {
      state = "partly";
      return;
    }
    state = "saving";
    try {
      state = (await ask("extras")).failed ? "partly" : "ready";
    } catch {
      state = "partly";
    }
  }
  if (supported)
    addEventListener("load", () => {
      navigator.serviceWorker
        .register("sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => {
          if (navigator.onLine === false) {
            state = "ready";
            return;
          }
          setTimeout(() => (globalThis.requestIdleCallback || setTimeout)(saveExtras), testing() ? 0 : 4000);
        })
        .catch(() => {
          state = "off";
        });
    });
  return { supported, ask, saveExtras, state: () => state };
})();
globalThis.practiceOffline = practiceOffline;
addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  practiceInstallPrompt = event;
});
addEventListener("appinstalled", () => {
  practiceInstallPrompt = null;
});
