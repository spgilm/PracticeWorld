/** ui-chapters.js — Story chapters, Town events, the vet visit and the Photo album. Stories play in ui-story-player.js. */

const chapterProgress = {
  KEY: "practiceworld.chapters.v1",
  /** What was finished and chosen in each story so far. */
  load() {
    try {
      return storyChapters.clean(JSON.parse(localStorage.getItem(this.KEY) || "null"));
    } catch {
      return {};
    }
  },
  /** Saves the chapters reached. A browser that won't store them changes nothing. */
  save(p) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(p));
    } catch {}
  }
};

/** Which health cards have something on them: {visitCard:true, hospitalCard:true}. Only that fact is read, never the words. */
function cardsMade() {
  const out = {};
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem("practiceworld.health-cards.v1") || "{}") || {};
  } catch {}
  // A visit or hospital card counts once something on it is picked or written.
  for (const id of ["visit", "hospital"]) if (Object.values(saved[id] || {}).some(f => f?.picks?.length || f?.own)) out[id + "Card"] = true;
  return out;
}

/** Stories in parts. With an id it opens that story, and with a number that chapter. */
function openChapters(arcId, chapterIndex) {
  const dialog = dayWorkspace.open("Story chapters");
  dialog.classList.add("lessons", "story-chapters");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  dialog.append(page);
  // A window that is still closing has the same series in it. A name of our own keeps it from folding ours.
  const seriesName = "chapter-series-" + Math.random().toString(36).slice(2, 8);
  /** Every story with its chapters. `focusArc` puts the keyboard back on the one just played. */
  function list(focusArc) {
    const progress = chapterProgress.load();
    page.replaceChildren(
      el("p", "Stories in parts, with the same people each time. Later chapters remember what you chose before.", "vs-note")
    );
    // One series is open: the one you just played, the one you are in the middle of, or the first you have not finished.
    const count = arc => progress[arc.id]?.done.length || 0,
      open =
        storyChapters.arcOf(focusArc) ||
        storyChapters.arcs.find(a => count(a) && count(a) < a.chapters.length) ||
        storyChapters.arcs.find(a => !count(a)) ||
        storyChapters.arcs[0];
    // A part for each series, with its chapters and what was chosen so far.
    for (const arc of storyChapters.arcs) {
      const box = el("details", undefined, "chapter-arc"),
        summary = el("summary");
      box.open = arc === open;
      box.name = seriesName;
      const h = el("h3", arc.title);
      h.tabIndex = -1;
      h.dataset.arc = arc.id;
      const done = progress[arc.id]?.done || [];
      // Closed, a series is one row: a small picture, its name and how far along it is.
      const words = el("span", undefined, "chapter-words");
      words.append(h, el("span", done.length + " of " + arc.chapters.length + " chapters finished", "chapter-count"));
      summary.append(sceneWithPeople(arc.setting, "practice-thumbnail chapter-thumb", arc.cast), words);
      box.append(summary, sceneWithPeople(arc.setting, "chapter-scene", arc.cast), el("p", arc.blurb));
      const ol = el("ol", undefined, "chapter-list");
      /** One chapter in the list: open to play, done, or not open yet. */
      arc.chapters.forEach((ch, i) => {
        const li = el("li"),
          open = storyChapters.isOpen(progress, arc.id, i);
        if (open) {
          const entry = button(i + 1 + ". " + ch.title + (done.includes(ch.id) ? " · Finished" : ""), () => play(arc, i), "lesson-entry");
          // The words of every chapter come with this window.
          if (navigator.onLine === false) entry.append(" ", el("small", "Ready without internet"));
          li.append(entry);
        } else {
          const later = el("span", undefined, "chapter-locked");
          later.append(el("span", i + 1 + ". " + ch.title), " ", el("small", "Opens after chapter " + i));
          li.append(later);
        }
        ol.append(li);
      });
      box.append(ol);
      if (done.length) box.append(memoryOf(arc, progress));
      page.append(box);
    }
    if (Object.values(progress).some(a => a.done.length)) {
      /** Starts every series again, with Undo. */
      const all = button("Start every series again", () => {
        const old = chapterProgress.load();
        chapterProgress.save(storyChapters.fresh());
        list();
        /** Puts every series back where it was. */
        undoNote("Every series starts from chapter 1.", () => {
          chapterProgress.save(old);
          list();
        });
      });
      page.append(all);
    }
    page.querySelector('[data-arc="' + open.id + '"]')?.focus();
  }
  /** What the series remembers, in words, and a way to start it over. */
  function memoryOf(arc, progress) {
    const box = el("section", undefined, "chapter-memory"),
      h = el("h4", "What this series remembers"),
      lines = storyChapters.remembered(progress, arc.id),
      /** Asks first before starting this series again. */
      again = button("Start this series again", () => {
        const sure = el("div", undefined, "day-actions"),
          /** Keeps the series as it is. */
          no = button("Keep it", () => {
            sure.replaceWith(again);
            again.focus();
          });
        sure.append(
          /** Starts this series again from chapter 1. */
          button("Yes, start again", () => {
            chapterProgress.save(storyChapters.restart(chapterProgress.load(), arc.id));
            announce(arc.title + " starts from chapter 1 again.");
            list(arc.id);
          }),
          no
        );
        again.replaceWith(sure);
        no.focus();
      });
    h.id = "remembers-" + arc.id;
    box.setAttribute("aria-labelledby", h.id);
    if (lines.length) {
      const ul = el("ul");
      // Each thing that happened in the series so far.
      for (const line of lines) ul.append(el("li", line));
      box.append(h, ul);
    } else box.append(h, el("p", "Nothing yet. Some choices come back in a later chapter."));
    box.append(again);
    // Back to one chapter (item 239). The chapters before it stay finished.
    const finished = arc.chapters.map((ch, i) => [ch, i]).filter(([ch, i]) => i > 0 && progress[arc.id].done.includes(ch.id));
    if (finished.length) {
      const back = el("details", undefined, "chapter-rewind");
      back.append(
        el("summary", "Go back to one chapter"),
        el("p", "That chapter and the later ones start fresh. The ones before it stay as they are.", "vs-note"),
        /** Go back to a finished chapter: it and the later ones can be played again, with a way to undo. */
        ...finished.map(([ch, i]) =>
          /** Goes back to this chapter, with Undo. */
          button("Go back to chapter " + (i + 1) + ": " + ch.title, () => {
            const old = chapterProgress.load();
            chapterProgress.save(storyChapters.rewind(old, arc.id, i));
            list(arc.id);
            /** Puts the series back where it was. */
            undoNote("You are back at chapter " + (i + 1) + ".", () => {
              chapterProgress.save(old);
              list(arc.id);
            });
          })
        )
      );
      box.append(back);
    }
    return box;
  }
  /** One chapter. It starts from what the person chose in the earlier ones. */
  function play(arc, index) {
    // Cards the person made in the health tools count as remembered, so people in the story have read them.
    const chapter = arc.chapters[index],
      before = { ...chapterProgress.load()[arc.id]?.flags, ...cardsMade() };
    storyPlayer(page, chapter, {
      authored: true,
      facts: Object.keys(before).filter(name => before[name] === true),
      recall: (node, path) => (path.length === 1 ? storyChapters.recall(node, before) : null),
      back: { label: "Back to chapters", fn: () => list(arc.id) },
      /** When a chapter ends: keep what happened in it and offer the next chapter. */
      onEnd: (state, nav) => {
        const flags = storyChapters.flagsFrom(chapter, state.history);
        chapterProgress.save(storyChapters.finish(chapterProgress.load(), arc.id, chapter.id, flags));
        globalThis.practiceEvents?.emit("chapter-done", { id: chapter.id, group: arc.id });
        if (index + 1 < arc.chapters.length)
          nav.prepend(button("Next chapter: " + arc.chapters[index + 1].title, () => play(arc, index + 1), "vs-primary"));
        else nav.prepend(el("p", "You finished " + arc.title + "!", "chapter-finale"));
        // A button for each extra the chapter offers.
        for (const [label, open] of chapter.more || []) nav.append(button(label, () => globalThis[open]()));
      }
    });
  }
  const arc = arcId && storyChapters.arcOf(arcId);
  if (arc && Number.isInteger(chapterIndex) && storyChapters.isOpen(chapterProgress.load(), arc.id, chapterIndex)) play(arc, chapterIndex);
  else list();
}

/** This week's event in town, or the one asked for. */
function openTownEvent(eventId) {
  const T = townEvents,
    event = T.find(eventId) || T.eventFor(new Date());
  globalThis.practiceEvents?.emit("event-joined", { id: event.id });
  const dialog = dayWorkspace.open(event.title, { poster: "event" });
  dialog.classList.add("lessons", "town-event");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  dialog.append(page);
  // The way someone picked to go: a quieter hour, or the place it moved to in the rain (757, 760).
  let way = "";
  /** The place, the people and what to join in with. */
  function home() {
    const { scene, words } = storySpread(page),
      now = townEventWays.goingTo(event, way),
      ways = townEventWays.ways[event.id],
      clock = practiceSky.now(),
      when = { phase: now.hour || clock.phase, season: now.sky || clock.season };
    way = now.way;
    scene.append(sceneWithPeople(now.setting, "role-scene", now.cast, when), el("p", now.blurb, "event-blurb"));
    if (ways) {
      const row = pickRow(
        ways.name,
        ways.list.map(w => [w.id, w.name]),
        () => [way],
        /** Shows the event this way: its picture, its words and its stories. */
        v => {
          way = v;
          home();
          page.querySelector('.event-ways [data-value="' + v + '"]').focus();
          announce(ways.list.find(w => w.id === v).blurb);
        }
      );
      row.classList.add("event-ways");
      scene.append(el("h4", ways.name), row);
    }
    const pick = el("div", undefined, "lesson-choices");
    // A button for each story at the event.
    for (const s of now.stories)
      pick.append(
        button(
          s.title,
          /** Plays the story here. */
          () =>
            storyPlayer(page, s, {
              authored: true,
              back: { label: "Back to " + event.title, fn: home },
              onEnd: () => globalThis.practiceEvents?.emit("story-ended", { id: s.id, group: "town" })
            }),
          "lesson-entry"
        )
      );
    words.append(el("h3", "Things to do"), pick);
    if (ways) words.append(button("Not today", () => dialog.close()));
    const past = T.recent(new Date()).filter(r => r.event.id !== event.id);
    if (past.length) {
      const box = el("details", undefined, "past-events");
      box.append(el("summary", "Past events"));
      const ul = el("ul");
      // A button for each past event, with how long ago it was.
      for (const r of past) {
        const li = el("li");
        li.append(
          /** Closes this and opens that event. */
          button(r.event.title + (r.weeksAgo ? " · " + r.weeksAgo + " week" + (r.weeksAgo > 1 ? "s" : "") + " ago" : ""), () => {
            dialog.close();
            openTownEvent(r.event.id);
          })
        );
        ul.append(li);
      }
      box.append(ul);
      words.append(box);
    }
  }
  home();
}

/** Taking a pet to the vet, as a story. */
function openVetVisit() {
  const dialog = dayWorkspace.open("Vet visit");
  dialog.classList.add("lessons", "vet-visit");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  dialog.append(page);
  storyPlayer(page, petCare.vetVisit, {
    authored: true,
    onEnd: () => globalThis.practiceEvents?.emit("story-ended", { id: petCare.vetVisit.id, group: "town" })
  });
}

/** Pictures kept from stories and events. They are drawings, not real photos. */
function openPhotoAlbum() {
  const dialog = dayWorkspace.open("Photo album");
  dialog.classList.add("lessons", "photo-album");
  let photos = photoAlbum.load();
  if (!photos.length) {
    dialog.append(el("p", "No photos yet. Try Photography walk, a town event, a story chapter or a visit to a place.", "vs-note"));
    return;
  }
  const PER = 6;
  let page = 0;
  const shelf = el("div", undefined, "album-page"),
    nav = el("div", undefined, "day-actions"),
    where = el("p", undefined, "vs-note");
  where.setAttribute("aria-live", "polite");
  dialog.append(where, shelf, nav);
  /** One page of the album. */
  function show() {
    const pages = Math.ceil(photos.length / PER),
      slice = photos.slice(page * PER, page * PER + PER);
    where.textContent = "Page " + (page + 1) + " of " + pages + " · " + photos.length + " photo" + (photos.length > 1 ? "s" : "");
    shelf.replaceChildren(
      /** One photo on the page, with Remove photo when it is in a frame. */
      ...slice.map(photo => {
        const card = photoCard(photo);
        if (photo.frame) {
          /** Removes the photo, and shows the album again with focus where it makes sense. */
          const remove = button("Remove photo", () => {
            photos = photoAlbum.load().filter(p => p.key !== photo.key);
            photoAlbum.save(photos);
            page = Math.max(0, Math.min(page, Math.ceil(photos.length / PER) - 1));
            if (!photos.length) {
              shelf.replaceChildren(el("p", "No photos yet."));
              where.textContent = "0 photos";
              nav.replaceChildren();
              dialog.querySelector("h2").focus();
            } else {
              show();
              (shelf.querySelector("button") || dialog.querySelector("h2")).focus();
            }
          });
          remove.setAttribute("aria-label", "Remove photo: " + photo.caption);
          card.append(remove);
        }
        return card;
      })
    );
    /** The page before. */
    const prev = button("Previous page", () => {
        page--;
        show();
      }),
      /** The next page. */
      next = button("Next page", () => {
        page++;
        show();
      });
    prev.disabled = page === 0;
    next.disabled = page >= pages - 1;
    nav.replaceChildren(
      prev,
      next,
      button("Read captions aloud", () => practiceAudio.readText(slice.map(p => p.caption).join(". "))),
      button("Print this page", () => printSheet("Photo album", [...shelf.cloneNode(true).children]))
    );
  }
  show();
}
/** One picture with its caption and date. */
function photoCard(photo) {
  const fig = el("figure", undefined, "album-photo");
  const art = photo.frame
    ? sceneWithPeople(
        photo.setting,
        "album-scene",
        photo.cast.map(name => ({ name })),
        { phase: "day", season: "none" }
      )
    : sceneWithPeople(photo.setting, "album-scene", photo.cast);
  if (photo.frame) {
    art.querySelectorAll(".scene-pet").forEach(pet => pet.remove());
    art.setAttribute("viewBox", ["left", "center", "right"].indexOf(photo.frame) * 240 + " 0 240 360");
    art.setAttribute("preserveAspectRatio", "xMidYMid meet");
    art.classList.add("album-framed");
  }
  fig.append(art, el("figcaption", photo.caption + " · " + photoAlbum.when(photo.date)));
  return fig;
}
