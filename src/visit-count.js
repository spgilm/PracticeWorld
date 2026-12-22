/**
 * visit-count.js — Private visit counts (roadmap item 84). Once per browser session, it sends the names
 * of the features opened (from a fixed allowlist) to pw_bump, which adds 1 per name for today.
 * No user id, cookie, device fingerprint or IP address is stored. Never sent when Do Not Track or
 * Global Privacy Control is on, when "Don't count my visits" is on, or under automated testing.
 */
const visitKit = (() => {
  "use strict";
  const ALLOW = Object.freeze([
    "visit",
    "page-home",
    "page-places",
    "page-play",
    "page-skills",
    "page-staff",
    "place",
    "routine",
    "story",
    "game",
    "course",
    "chapter",
    "town-event",
    "sticker",
    "demo",
    "account"
  ]);
  const OFF = "practiceworld.no-count.v1",
    SENT = "pw-count-sent";
  const EVENTS = Object.freeze({
    "place-visited": "place",
    "routine-done": "routine",
    "story-ended": "story",
    "game-tried": "game",
    "course-done": "course",
    "chapter-done": "chapter",
    "event-joined": "town-event",
    "sticker-earned": "sticker"
  });
  /** May this visit be counted? */
  function allowed({ dnt, gpc, off, automated }) {
    return !(dnt === "1" || dnt === "yes" || gpc === true || off === true || automated === true);
  }
  /**
   * @param {{send:(features:string[])=>void,session:Storage,privacy:()=>{dnt:any,gpc:any,off:boolean,automated:boolean}}} deps
   */
  function create(deps) {
    const seen = new Set(["visit"]);
    let sent = false;
    try {
      sent = deps.session.getItem(SENT) === "1";
    } catch {}
    return {
      note(feature) {
        if (ALLOW.includes(feature)) seen.add(feature);
      },
      seen: () => [...seen],
      /** Send at most once per session. Returns true when it sent. */
      flush() {
        if (sent || !allowed(deps.privacy())) return false;
        sent = true;
        try {
          deps.session.setItem(SENT, "1");
        } catch {}
        try {
          deps.send([...seen].slice(0, 40));
        } catch {}
        return true;
      }
    };
  }
  return { ALLOW, OFF, SENT, EVENTS, allowed, create };
})();
if (typeof module === "object" && module.exports) module.exports = visitKit;
else globalThis.visitKit = visitKit;

if (typeof window !== "undefined") {
  const off = practiceSettings.flag(visitKit.OFF, false);
  practiceSettings.register({ id: "no-count", label: "Don't count my visits", type: "toggle", get: off.get, set: off.set });
  const counter = visitKit.create({
    session: sessionStorage,
    privacy: () => ({
      dnt: navigator.doNotTrack || window.doNotTrack,
      gpc: navigator.globalPrivacyControl,
      off: off.get(),
      automated: navigator.webdriver === true && !window.__pwCountTest
    }),
    send: features =>
      fetch(accountKit.CONFIG.url + "/rest/v1/rpc/pw_bump", {
        method: "POST",
        keepalive: true,
        credentials: "omit",
        referrerPolicy: "no-referrer",
        headers: { apikey: accountKit.CONFIG.key, "Content-Type": "application/json" },
        body: JSON.stringify({ features })
      }).catch(() => {})
  });
  globalThis.visitCounter = counter;
  practiceEvents.on("*", (detail, type) => counter.note(visitKit.EVENTS[type]));
  document.addEventListener(
    "click",
    e => {
      const page = e.target.closest?.("button[data-page]")?.dataset.page;
      if (page) counter.note("page-" + page);
    },
    true
  );
  try {
    if (localStorage.getItem("practiceworld.demo.v1")) counter.note("demo");
  } catch {}
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") counter.flush();
  });
  addEventListener("pagehide", () => counter.flush());
}
