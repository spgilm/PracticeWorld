"use strict";
/**
 * Offline support and "Install as an app". The service worker is skipped under automated testing
 * so tests always load fresh files.
 */
let practiceInstallPrompt = null;
if ("serviceWorker" in navigator && !navigator.webdriver && /^https?:$/.test(location.protocol)) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
addEventListener("beforeinstallprompt", event => { event.preventDefault(); practiceInstallPrompt = event; });
addEventListener("appinstalled", () => { practiceInstallPrompt = null; });
