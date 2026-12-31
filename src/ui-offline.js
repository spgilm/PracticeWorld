/**
 * ui-offline.js — A small note when the connection drops (roadmap item 95), and the newest version for a page that was left open. The
 * window "Use without internet" is in ui-offline-window.js and comes when someone opens it.
 */
(() => {
  "use strict";
  let note = null;
  function show() {
    // Only promise it works once a copy is saved on this device.
    const away = navigator.onLine === false && practiceOffline.supported && !!navigator.serviceWorker.controller;
    if (!away) {
      note?.remove();
      note = null;
      return;
    }
    const text =
      "No internet right now. " +
      (practiceOffline.state() === "ready" ? "PracticeWorld still works." : "What is saved on this device still opens.");
    if (!note) {
      note = el("p", undefined, "offline-note");
      note.setAttribute("role", "status");
      document.querySelector("main").before(note);
    }
    if (note.textContent !== text) note.textContent = text;
  }
  addEventListener("offline", show);
  addEventListener("online", show);
  addEventListener("load", show);
  addEventListener("practice-offline", show);

  /**
   * A phone can keep this page open for days, and then nobody sees what is new. When someone comes back to Home after 20 minutes
   * or more, and the site has a newer version, the page opens again. Never in the middle of something: only on Home, with no window open.
   * Someone who is in the middle of something gets a quiet offer when they are done with it (976).
   */
  let left = 0,
    waiting = false;
  const atRest = () => mode === "home" && !document.querySelector("dialog[open]");
  /** The activity is over: offer the newer version once. "Later" keeps everything as it is. */
  const offer = () =>
    setTimeout(() => {
      if (!waiting || !atRest()) return;
      waiting = false;
      practiceLoader
        .loadGroup("offline")
        .then(() => offlineHelp.offerNewest())
        .catch(() => {});
    }, 300);
  document.addEventListener("close", offer, true);
  document.addEventListener("click", e => waiting && e.target.closest?.(".main-menu") && offer());
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) {
      left = Date.now();
      return;
    }
    const mine = globalThis.practiceBuild?.commit;
    if (!mine || !left || Date.now() - left < 20 * 60 * 1000) return;
    try {
      const text = await (await fetch("src/build-info.js", { cache: "no-cache" })).text(),
        newest = /commit:\s*"([0-9a-f]{40})"/.exec(text)?.[1];
      if (!newest || newest === mine) return;
      if (atRest()) location.reload();
      else waiting = true;
    } catch {
      /* No internet. The version that is here keeps working. */
    }
  });
})();
