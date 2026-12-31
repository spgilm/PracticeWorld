/**
 * offline-help.js — More help when something could not load: another activity that is saved (roadmap item 968), a newer version of the
 * app (976 and 978), and which chapters are here (971). Nothing opens by itself. Loaded by doors.js, ui-offline.js and ui-chapters.js.
 */
const offlineHelp = (() => {
  "use strict";
  const K = offlineKit;
  /** The files behind a picture of the menu. An activity that is always here needs none. */
  function filesOf(id) {
    const group = K.groupOf(id, practiceDoors.tiles, practiceDoors.groups);
    return group ? practiceLoader.filesOf(group) : [];
  }
  /** Which of these files aren't on this device. Without a saved copy, all of them. */
  const lacking = paths => (paths.length ? practiceOffline.ask("lacking", null, { paths }).catch(() => paths) : Promise.resolve([]));
  /** Is this activity here, from the saved copy or because it was opened already? */
  async function ready(id) {
    const group = K.groupOf(id, practiceDoors.tiles, practiceDoors.groups);
    return !group || practiceLoader.ready(group) || !(await lacking(practiceLoader.filesOf(group))).length;
  }
  /** The newest version on the site, when it isn't this one. Null without internet. */
  async function newest() {
    const mine = globalThis.practiceBuild?.commit;
    if (!mine) return null;
    try {
      const text = await (await fetch("src/build-info.js", { cache: "no-cache" })).text(),
        commit = /commit:\s*"([0-9a-f]{40})"/.exec(text)?.[1];
      return commit && commit !== mine ? commit : null;
    } catch {
      return null;
    }
  }
  /** Opens the app again in its newest version, on the same activity when there is one. The address has only its public name. */
  function openNewest(id) {
    try {
      history.replaceState(null, "", location.pathname + location.search + (id ? deepLink.href("open", id) : ""));
    } catch {}
    location.reload();
  }
  /** Adds what can help to the note "That could not load". */
  async function more(note, words, what) {
    if (navigator.onLine !== false) {
      // An older page can ask for a file that a newer version doesn't have any more.
      if (!(await newest()) || !note.isConnected) return;
      words.textContent = "PracticeWorld has a newer version, and this page is still the older one. Your place here is safe.";
      const go = button(
        what?.id ? "Open " + what.label + " in the newest version" : "Open the newest version",
        () => openNewest(what?.id),
        "vs-primary"
      );
      note.querySelector("button").before(go);
      announce(words.textContent);
      return;
    }
    if (!what?.id) return;
    // One other activity from the same page that is saved. It is an offer, and it only opens when someone presses it.
    for (const id of K.sameTopic(what.id, [...pageTopics.practice, ...pageTopics.play, pageTopics.town])) {
      const tile = playCorner.tiles.find(t => t.id === id);
      if (!tile || !(await ready(id))) continue;
      if (!note.isConnected) return;
      note.append(
        el("p", "This one is saved on this device:", "load-other"),
        button(tile.label, () => {
          note.remove();
          tile.open();
        })
      );
      return;
    }
  }
  /** A newer version is ready, and nothing is open. Someone can take it now or go on with this one (976). */
  function offerNewest() {
    document.querySelector(".newest-offer")?.remove();
    const note = el("aside", undefined, "load-retry newest-offer"),
      text = "A newer PracticeWorld is ready.";
    note.setAttribute("aria-label", "A newer version");
    note.append(
      el("p", text + " Everything you saved stays."),
      button("Open it now", () => openNewest(), "vs-primary"),
      button("Later", () => {
        note.remove();
        document.getElementById("screen-title")?.focus({ preventScroll: true });
      })
    );
    document.body.append(note);
    announce(text);
  }
  /**
   * Says next to each chapter whether it is here, while there is no internet. A chapter that isn't here says nothing about the others.
   * @param {[Element, string][]} chapters Where to say it, and the file with the words of the chapter's story.
   */
  async function mark(chapters) {
    const gone = await lacking([...new Set(chapters.map(([, path]) => path))].filter(Boolean));
    // Each chapter that is still on the screen.
    for (const [place, path] of chapters)
      if (place.isConnected) place.append(" ", el("small", gone.includes(path) ? "Needs internet" : "Ready without internet"));
  }
  return { filesOf, lacking, ready, newest, openNewest, more, offerNewest, mark };
})();
