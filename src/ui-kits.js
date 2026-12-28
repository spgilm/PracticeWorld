/**
 * ui-kits.js — Hands-on activities: one window for each part of life (roadmap items 321–410). This file has the window, its
 * menu and what all activities share. The kinds of activity are in ui-kit-kinds.js, the rules in kit.js and the words in kits-*.js.
 */
"use strict";
/**
 * Opens the activities of one part of life, or one activity right away.
 * @param {string} [from] An area ("home") or one activity ("mail").
 */
function openKits(from = "home") {
  const K = kitPlay,
    area = kitAreas.areaOf(from) || kitAreas.areas[0],
    dialog = dayWorkspace.open(area.title),
    page = el("div");
  dialog.classList.add("lessons", "kits");
  dialog.addEventListener("close", stopSpeech, { once: true });
  dialog.append(page);

  /** What starts each of the seven kinds of activity. They get the parts of this window that they use. */
  function kinds() {
    const parts = { K, page, load, keep, head, actions, screen, note, live, menu, finish, sources, decide };
    return Object.assign({}, ...[kitSorting, kitReading, kitMaking, kitComparing, kitRounds, kitDay, kitLab].map(kind => kind(parts)));
  }

  /** What is kept for each activity. */
  const load = () => {
    try {
      return K.clean(JSON.parse(localStorage.getItem(K.KEY) || "null"), kitAreas.kits);
    } catch {
      return {};
    }
  };
  /** Keeps one card or list, or lets go of it when `value` is null. */
  function keep(id, value) {
    const all = load();
    if (value) all[id] = value;
    else delete all[id];
    try {
      localStorage.setItem(K.KEY, JSON.stringify(K.clean(all, kitAreas.kits)));
      return true;
    } catch {
      announce("This browser is not saving right now.");
      return false;
    }
  }
  /** A heading that can take the focus. */
  const head = text => {
    const h = el("h3", text);
    h.tabIndex = -1;
    return h;
  };
  /** A row of buttons, leaving out any that are missing. */
  const actions = (...items) => {
    const box = el("div", undefined, "day-actions");
    box.append(...items.filter(Boolean));
    return box;
  };
  /** One screen of an activity: its picture on one side, what to do on the other, and always a way out. */
  function screen(kit, title, setting, cast) {
    stopSpeech();
    const h = head(title),
      { scene, words } = storySpread(page, h);
    scene.append(sceneWithPeople(setting || kit.setting, "role-scene", cast || kit.cast, practiceSky.at()));
    page.append(actions(button("Stop and pick something else", () => menu(kit.id), "kit-stop")));
    return { h, scene, words };
  }
  const note = text => el("p", text, "place-note");
  /** A line that is read out by a screen reader when it changes. */
  function live(text = "") {
    const p = el("p", text, "kit-said");
    p.setAttribute("role", "status");
    return p;
  }

  const { sort, read, make, compare, rounds, day, lab } = kinds();
  const START = { sort, place: sort, read, make, compare, rounds, day, lab };
  const open = kit => START[kit.kind](kit);
  const KIND = {
    sort: "Sort things",
    place: "Put things where you want them",
    read: "Read and find",
    make: "Make your own",
    compare: "Compare and choose",
    rounds: "One thing at a time",
    day: "Fix a full day",
    lab: "Try it out"
  };

  /** Every activity in this part of life. `back` puts the keyboard on the one just left. */
  function menu(back) {
    stopSpeech();
    const { scene, words } = storySpread(page),
      saved = load(),
      grid = el("div", undefined, "lesson-choices kit-list");
    // One button for each kit in this area, with its name and what it is.
    for (const kit of area.kits) {
      const entry = button("", () => open(kit), "lesson-entry"),
        text = el("span", undefined, "entry-words"),
        pic = el("span", kit.pic, "kit-pic"),
        about = el("small", KIND[kit.kind] + (saved[kit.id] ? " · Kept on this device" : ""));
      pic.setAttribute("aria-hidden", "true");
      about.id = "kit-" + kit.id;
      about.setAttribute("aria-hidden", "true");
      entry.setAttribute("aria-describedby", about.id);
      entry.dataset.kit = kit.id;
      text.append(el("span", kit.title), about);
      entry.append(pic, text);
      grid.append(entry);
    }
    scene.append(sceneWithPeople(area.setting, "role-scene", area.cast, practiceSky.at()), el("p", area.about));
    if (area.group) scene.append(actions(button("Stories about this", () => openSkillsPractice(area.group))));
    words.append(grid);
    scene.parentElement.classList.add("is-menu");
    ((back && grid.querySelector('[data-kit="' + back + '"]')) || dialog.querySelector("h2")).focus();
  }

  /** The last part of every activity. */
  function finish(kit, text, ...more) {
    globalThis.practiceEvents?.emit("game-tried", { id: "kit-" + kit.id });
    const { h, words } = screen(kit, kit.title);
    words.append(
      el("p", text, "kit-done"),
      authoredLineButton("Read aloud", () => text),
      ...more.filter(Boolean),
      ...(kit.sources ? [sources(kit)] : []),
      actions(button("Do it again", () => open(kit)))
    );
    h.focus();
  }
  /** Where this kit's facts come from, as links. */
  function sources(kit) {
    const box = el("p", "Where this comes from: ", "kit-sources");
    /** Each source as a link that opens in a new tab, with commas between. */
    kit.sources.forEach(([name, url], i) => {
      const a = el("a", name);
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      box.append(...(i ? [", "] : []), a);
    });
    return box;
  }
  /** Something happens and the person decides. Every answer goes on, and another one can be tried. */
  function decide(kit, step, after) {
    const { h, words } = screen(kit, kit.title),
      box = el("div", undefined, "kit-choices"),
      text = step.ask || step.text;
    // One button for each choice at this step.
    for (const choice of step.choices)
      box.append(
        /** One choice: shows what happens next for it. */
        button(choice.label, () => {
          const next = screen(kit, kit.title);
          next.words.append(
            el("p", "You chose: " + choice.label, "kit-chose"),
            el("p", choice.say, "kit-done"),
            authoredLineButton("Read aloud", () => choice.say),
            actions(
              button("Go on", () => after(choice), "vs-primary"),
              button("Try another answer", () => decide(kit, step, after))
            )
          );
          next.h.focus();
        })
      );
    words.append(
      el("p", text, "kit-ask"),
      authoredLineButton("Read aloud", () => text + " " + step.choices.map(c => c.label).join(". ") + "."),
      box
    );
    h.focus();
  }

  const direct = area.kits.find(kit => kit.id === from);
  if (direct) open(direct);
  else menu();
}
