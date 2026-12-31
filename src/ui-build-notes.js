/** ui-build-notes.js — The "How it's built" switch: adds small labeled notes beside screens, each
 * linking to its source and tests on GitHub. Off by default; remembered in this browser. */
const buildNotesView = (() => {
  const KEY = "practiceworld.build-notes.v1";
  let on = false,
    stats = {},
    observer = null,
    queued = false,
    swReady = false;
  try {
    on = localStorage.getItem(KEY) === "on";
  } catch {}
  navigator.serviceWorker
    ?.getRegistration?.()
    .then(r => {
      // Some notes are only about a service worker, so they wait to know if one is running.
      swReady = !!r;
      if (on) schedule();
    })
    .catch(() => {});
  fetch("build-stats.json", { cache: "no-cache" })
    .then(r => (r.ok ? r.json() : null))
    /** Keeps the build numbers once they load, and redraws the notes if they are on. */
    .then(s => {
      if (s && typeof s === "object") {
        stats = s;
        if (on) {
          clear();
          schedule();
        }
      }
    })
    .catch(() => {});

  /** One note beside a screen: what it is built from, with links to its source and tests. */
  function noteFor(note) {
    const box = el("aside", undefined, "build-note");
    box.dataset.note = note.id;
    box.setAttribute("aria-label", "How it's built");
    const head = el("strong", "How it's built");
    const text = el("p", buildNotes.fill(note.text, stats));
    const links = el("p", undefined, "build-note-links");
    /** A link to a file of the project, opening in a new tab. */
    const add = (label, path) => {
      const a = el("a", label);
      a.href = buildNotes.link(path);
      a.target = "_blank";
      a.rel = "noopener";
      links.append(a);
    };
    note.files.forEach(path => add(path.split("/").pop(), path));
    note.tests.forEach(path => add("tests: " + path.split("/").pop(), path));
    box.append(head, text, links);
    return box;
  }
  /** Puts a note beside each screen that has one, once per change. Does nothing when the switch is off. */
  function render() {
    queued = false;
    if (!on) return;
    observer?.disconnect();
    // Each note goes next to what it explains, if that is on the screen.
    for (const note of buildNotes.notes) {
      if (note.needs === "service-worker" && !swReady) continue;
      // Every place on the screen that this note is about, skipping hidden ones and notes themselves.
      for (const target of document.querySelectorAll(note.selector)) {
        if (target.closest(".build-note") || target.getClientRects().length === 0) continue;
        // Inside the footer the note goes at the end; elsewhere right after the thing it explains.
        const inside = target.matches("footer"),
          mark = '.build-note[data-note="' + note.id + '"]';
        if (inside ? target.querySelector(mark) : target.nextElementSibling?.matches(mark)) continue;
        if (inside) target.append(noteFor(note));
        else target.after(noteFor(note));
      }
    }
    observer?.observe(document.body, { childList: true, subtree: true });
  }
  /** Draws the notes once, at the next frame, however many changes asked. Their words load the first time. */
  function schedule() {
    if (queued) return;
    queued = true;
    if (typeof buildNotes !== "undefined") requestAnimationFrame(render);
    else practiceDoors.load("buildNotes").then(ok => (ok ? render() : (queued = false)));
  }
  /** Takes every note off the screen. */
  function clear() {
    document.querySelectorAll(".build-note").forEach(n => n.remove());
  }
  /** Turns the notes on or off and remembers it in this browser. */
  function set(value) {
    on = value === true;
    try {
      localStorage.setItem(KEY, on ? "on" : "off");
    } catch {}
    document.body.classList.toggle("build-notes-on", on);
    const sw = document.querySelector(".build-notes-switch");
    if (sw) sw.setAttribute("aria-pressed", String(on));
    if (on) {
      /** Whenever something new appears on the screen, the notes are drawn again. */
      observer ||= new MutationObserver(list => {
        if (list.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !n.classList?.contains("build-note")))) schedule();
      });
      schedule();
      announce("How it's built notes are on.");
    } else {
      observer?.disconnect();
      clear();
      announce("How it's built notes are off.");
    }
  }
  /** Adds the footer switch and turns notes on if they were on last time (or #built is in the address). */
  function start() {
    const foot = document.querySelector("footer");
    if (foot && !foot.querySelector(".build-notes-switch")) {
      const sw = button("How it's built", () => set(!on), "build-notes-switch");
      sw.setAttribute("aria-pressed", String(on));
      sw.dataset.secondaryScan = "true";
      (foot.querySelector(".footer-links") || foot).append(sw);
    }
    if (on) set(true);
  }
  return { start, set, isOn: () => on };
})();
practiceSettings.register({
  id: "build-notes",
  label: "Show how it's built (notes for developers)",
  type: "toggle",
  get: () => buildNotesView.isOn(),
  set: v => buildNotesView.set(v)
});
