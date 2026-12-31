/**
 * ui-day-steps.js — More help with this step, on the picture steps of My day (roadmap items 711–719): look at the next step,
 * ask for help, do a part again, keep my place, practice, my own words, hide my photos, and two steps in either order. It is
 * closed until someone opens it, so the step page stays as calm as it was. Loads with My day (group "dayPlan").
 */
const daySteps = (() => {
  "use strict";
  const kit = globalThis.dayKit,
    { desk } = dayWorkspace,
    /** Places kept in this visit: whose day and which activity, and the step. Nothing is saved. */
    places = new Map(),
    placeKey = id => dayWorkspace.profile() + " " + id;
  let helpOpen = false;
  /** Draws the steps again with something changed about them, and says what changed. */
  function again(changes, words, focus = ".step-help summary") {
    Object.assign(desk.stepping(), changes);
    desk.drawSteps();
    document.querySelector(focus)?.focus();
    announce(words);
  }
  /** A heading that can take the focus when the page of a window changes. */
  function title(text) {
    const h = el("h3", text);
    h.tabIndex = -1;
    return h;
  }
  /** A card with the picture of a step or an activity and its words. */
  function tile(picture, words, fn) {
    const b = button("", fn, "goal-tile day-tile");
    b.append(picture, el("span", words));
    return b;
  }
  /** The steps in the order they are shown in now. */
  const shown = (row, now) => (now.order ? now.order.map(i => row.steps[i]) : row.steps);

  /* ---- 714 and 717: a place to come back to ---- */
  /** Keeps the step someone is at, for this visit. */
  const keep = (id, index) => places.set(placeKey(id), index);
  /** The places kept for this person whose activities are still on the day: [activity row, step]. */
  const kept = () =>
    desk
      .day()
      .rows.filter(row => !row.completed && places.has(placeKey(row.id)))
      .map(row => [row, places.get(placeKey(row.id))]);
  /** Goes to a kept place, or to the first step. Either way the place is used up. */
  function resume(id, index) {
    places.delete(placeKey(id));
    desk.openSteps(id);
    if (index) again({ index }, "You’re back at step " + (index + 1) + ".", "#screen-title");
  }
  /** At the first step: the kept place, or a new start. */
  function placeBox({ row, page, now }) {
    const index = places.get(placeKey(row.id));
    if (index === undefined || now.index !== 0 || now.repeat || index >= row.steps.length) return;
    const box = el("section", undefined, "vs-finish step-place");
    box.setAttribute("aria-label", "Your place");
    box.append(
      el("p", "You kept your place at step " + (index + 1) + ": " + shown(row, now)[index].label + ".", "vs-finish-question"),
      button("Go on at step " + (index + 1), () => resume(row.id, index), "vs-primary"),
      button("Start at the beginning", () => resume(row.id, 0))
    );
    page.querySelector(".vs-progress").before(box);
  }

  /* ---- 711: a part again ---- */
  /** While a part is done again: which part, and a way to stop. */
  function repeatBox({ page, now }) {
    if (!now.repeat) return;
    const { from, to, back } = now.repeat,
      box = el("section", undefined, "vs-finish step-repeat");
    box.setAttribute("aria-label", "Doing a part again");
    box.append(
      el("p", "Steps " + (from + 1) + " to " + (to + 1) + " again, as often as you like.", "vs-finish-question"),
      button(
        "Stop and go back to step " + (back + 1),
        () => again({ repeat: null, index: back }, "You’re back at step " + (back + 1) + ".", "#screen-title"),
        "vs-primary"
      )
    );
    page.querySelector(".vs-progress").before(box);
  }
  /** Picks the first and the last step of the part. */
  function pickPart(row, now) {
    const dialog = dayWorkspace.open("Do a part again"),
      page = el("div"),
      steps = shown(row, now);
    /** The steps from `first` on as cards. Picking one runs `then` with its number. */
    const cards = (first, then) => {
      const grid = el("div", undefined, "goal-grid");
      steps.forEach(
        (step, i) => i >= first && grid.append(tile(desk.stepPicture(step, "vs-pic-lg"), i + 1 + ". " + step.label, () => then(i)))
      );
      return grid;
    };
    /** Where the part ends. One step alone is a part, too. */
    const end = from => {
      const h = title("Which step is the last one?");
      page.replaceChildren(
        h,
        el("p", "The part starts at step " + (from + 1) + ": " + steps[from].label + ".", "vs-note"),
        cards(from, to => {
          dialog.close();
          again(
            { repeat: { from, to, back: now.index }, index: from, finished: false },
            "Steps " + (from + 1) + " to " + (to + 1) + " again.",
            "#screen-title"
          );
        }),
        button("Pick another first step", () => begin(true))
      );
      h.focus();
    };
    /** Where the part begins. */
    const begin = focus => {
      const h = title("Which step is the first one?");
      page.replaceChildren(h, cards(0, end));
      if (focus) h.focus();
    };
    dialog.append(page);
    begin(false);
  }

  /* ---- 712: two steps in either order ---- */
  const eitherOf = row => kit.find(row.id, desk.day().custom)?.either;
  /** Asks which of the two someone does first. Then come both, and then the rest. */
  function whichFirst({ row, at, stage, nav, now }) {
    const first = eitherOf(row);
    if (!Number.isInteger(first) || at.index !== first || now.order || now.repeat) return;
    const h = title("These two can go in either order. Which one first?"),
      grid = el("div", undefined, "goal-grid step-either");
    // A card for each of the two steps.
    for (const i of [first, first + 1])
      grid.append(
        tile(desk.stepPicture(row.steps[i], "vs-pic-lg"), row.steps[i].label, () => {
          const order = row.steps.map((_, n) => n);
          if (i !== first) [order[first], order[first + 1]] = [first + 1, first];
          again(
            { order },
            "First: " + row.steps[i].label + ". Then: " + row.steps[order[first + 1]].label + ".",
            ".vs-step-nav .vs-primary"
          );
        })
      );
    stage.replaceChildren(h, grid);
    nav.querySelector(".vs-primary")?.remove();
  }
  /** Marks this step and the next one as two that can go in either order, or takes the mark away. */
  function setEither(row, real) {
    const day = desk.day(),
      on = eitherOf(row) !== real;
    desk.update({
      custom: day.custom.map(item => {
        if (item.id !== row.id) return item;
        const { either: _, ...rest } = item;
        return Object.freeze(on ? { ...rest, either: real } : rest);
      })
    });
    again({ order: null }, on ? "Steps " + (real + 1) + " and " + (real + 2) + " can go in either order." : "The steps go in order again.");
  }

  /* ---- 713: my own words ---- */
  /** Under the step: a way to see the whole words, or mine again. */
  function wordsSwitch({ row, real, stage, now }) {
    const mine = desk.day().cues[row.id + ":" + real];
    if (!mine) return;
    stage
      .querySelector(".vs-step-label")
      ?.after(
        button(
          now.full ? "Show my words" : "Show the original step",
          () => again({ full: !now.full }, now.full ? mine : row.steps[real].label, ".step-words"),
          "step-words"
        )
      );
  }
  /** A window to write short words for this step. The whole words, the photo and the video stay as they are. */
  function writeWords(row, real) {
    const dialog = dayWorkspace.open("My own words for this step", { tools: false }),
      key = row.id + ":" + real,
      cues = desk.day().cues,
      field = el("label", "Short words for this step", "vs-field"),
      input = el("input"),
      form = el("form");
    input.maxLength = kit.MAX_CUE;
    input.autocomplete = "off";
    input.value = cues[key] || "";
    field.append(input);
    /** Saves the words, or takes them away when there are none, and shows the step. */
    const save = words => {
      const { [key]: _, ...rest } = desk.day().cues;
      desk.update({ cues: words ? { ...rest, [key]: words } : rest });
      dialog.close();
      again({ full: false }, words ? "Your words are on this step." : "The original step is back.");
    };
    form.addEventListener("submit", event => {
      event.preventDefault();
      save(kit.cleanText(input.value));
    });
    const go = el("button", "Use my words", "vs-primary");
    go.type = "submit";
    form.append(field, go);
    if (cues[key]) form.append(button("Remove my words", () => save("")));
    dialog.append(
      el("p", "The step says: " + row.steps[real].label + "."),
      form,
      el("p", "Your words are saved with My day. You can still see the original step.", "vs-note")
    );
    input.focus();
  }

  /* ---- 715: the next step ---- */
  /** Shows what comes next in a small card. The step someone is at stays where it is. */
  function peek({ row, at, stage, now }) {
    document.querySelector(".step-peek")?.remove();
    const step = shown(row, now)[now.repeat && at.index === now.repeat.to ? now.repeat.from : at.index + 1],
      card = el("aside", undefined, "step-peek");
    card.setAttribute("aria-label", "The next step");
    card.append(
      desk.stepPicture(step, "vs-pic-lg"),
      el("p", "Next: " + step.label),
      button("Close", () => {
        card.remove();
        document.querySelector(".step-help summary")?.focus();
      })
    );
    stage.after(card);
    card.querySelector("button").focus();
    card.scrollIntoView({ block: "nearest" });
    announce("Next: " + step.label + ". You’re still at step " + (at.index + 1) + ".");
  }

  /* ---- 719: ask about this step ---- */
  /**
   * A large message to show or read aloud. A step from the library says which step it is. Someone's own step asks without
   * its words, because they can be private, and adds them only when asked to.
   */
  function askAbout(row, real) {
    const dialog = dayWorkspace.open("Ask about this step"),
      label = row.steps[real].label,
      own = !kit.find(row.id),
      message = el("p", undefined, "vs-help-message");
    message.setAttribute("role", "status");
    const without = "Can you help me with the step I’m at?",
      withWords = "Can you help me with this step? " + label + ".";
    message.textContent = own ? without : withWords;
    dialog.append(
      el("p", "Show this to someone you trust, or let it read aloud. Nothing is sent.", "vs-note"),
      desk.stepPicture(row.steps[real], "vs-pic-xxl"),
      message,
      button("Read aloud", () => globalThis.practiceAudio?.readText(message.textContent), "vs-primary")
    );
    if (own) dialog.querySelector(".vs-pic").hidden = true;
    const other = button(own ? "Say which step it is" : "Don’t say which step", () => {
      const all = message.textContent === without;
      message.textContent = all ? withWords : without;
      dialog.querySelector(".vs-pic").hidden = !all;
      other.textContent = all ? "Don’t say which step" : "Say which step it is";
    });
    dialog.append(other);
  }

  /* ---- 716 and 717: practice, and back ---- */
  /** Opens the practice of this activity. When it closes, this step is there again. The activity still needs its own Done. */
  async function practice(row, index, open) {
    keep(row.id, index);
    // Its files may have to load first.
    await open();
    // Practice on a page of its own took the place of the steps. My day has the way back (Where I was).
    if (!document.querySelector("dialog[open]")) return;
    /** When the last window has closed, the steps are there again, where they were. */
    const back = () =>
      setTimeout(() => {
        if (document.querySelector("dialog[open]")) return;
        document.removeEventListener("close", back, true);
        if (desk.stepping()?.id !== row.id || !document.querySelector(".vs-steps")) return;
        places.delete(placeKey(row.id));
        document.getElementById("screen-title")?.focus();
        announce("You’re back at step " + (index + 1) + " of " + row.label + ". Practice doesn’t mark it done.");
      });
    document.addEventListener("close", back, true);
  }
  /** The bus has two parts to practice alone. The other activities have one practice. */
  function startPractice(row, index) {
    if (row.id !== "bus") return practice(row, index, () => launchPractice(row.practice));
    const dialog = dayWorkspace.open("Which part do you want to practice?"),
      grid = el("div", undefined, "goal-grid");
    // The parts of the ride, and the whole trip.
    for (const [emoji, words, note, open] of [
      ["🚏", "Getting on", "You’re at the stop.", () => openRideBus("on")],
      ["🔔", "Getting off", "Your stop is next.", () => openRideBus("off")],
      ["🗺️", "The whole trip", "Pick where to go.", () => launchPractice(row.practice)]
    ]) {
      const b = pictureTile(emoji, words, () => {
        dialog.close();
        practice(row, index, open);
      });
      b.append(el("small", note));
      grid.append(b);
    }
    dialog.append(grid);
  }

  /** Whether this activity has photos or videos of someone's own. */
  function hasPhotos(id) {
    const saved = kitName => Object.keys(globalThis[kitName]?.loadMap?.() || {});
    return [...saved("photoStore"), ...saved("videoStore")].some(slot => slot.startsWith("step:" + id + ":"));
  }
  /** The closed box with everything that can help at this step. */
  function helpBox(ctx) {
    const { row, at, real, help, now } = ctx,
      locked = document.body.classList.contains("setup-locked"),
      box = el("details", undefined, "vs-group"),
      grid = el("div", undefined, "goal-grid"),
      own = !kit.find(row.id),
      more = !at.last || now.repeat;
    // What each one is for is in its words. The ones that change the steps are hidden while setup is locked.
    const tools = [
      [more, "👀", "What comes next?", () => peek(ctx)],
      [true, "🙋", "Ask about this step", () => askAbout(row, real)],
      [row.steps.length > 1 && !now.repeat, "🔁", "Do a part again", () => pickPart(row, now)],
      [
        !now.repeat,
        "📌",
        "Keep my place",
        () => {
          keep(row.id, at.index);
          dayWorkspace.openMyDay();
          announce("Your place is kept: step " + (at.index + 1) + " of " + row.label + ". It is there until you close the app.");
        }
      ],
      [row.practice && !now.repeat, "🎮", "Practice this", () => startPractice(row, at.index)],
      [!locked, "✏️", "Write my own words", () => writeWords(row, real)],
      [
        now.plain || hasPhotos(row.id),
        "🖼️",
        now.plain ? "Show my photos" : "Hide my photos",
        () => again({ plain: !now.plain }, now.plain ? "Your photos are back." : "Your photos are hidden. Only the drawn pictures show.")
      ],
      [
        own && !locked && !now.repeat && !now.order && real < row.steps.length - 1,
        "🔀",
        eitherOf(row) === real ? "Keep these two in order" : "This or the next one first",
        () => setEither(row, real)
      ]
    ];
    // A card for each one that fits this step.
    for (const [fits, emoji, words, run] of tools) if (fits) grid.append(pictureTile(emoji, words, run));
    box.open = helpOpen;
    box.addEventListener("toggle", () => (helpOpen = box.open));
    box.append(el("summary", "More help with this step"), grid);
    help.replaceChildren(box);
  }
  /** Everything this file adds to a step. */
  function draw(ctx) {
    placeBox(ctx);
    repeatBox(ctx);
    whichFirst(ctx);
    wordsSwitch(ctx);
    helpBox(ctx);
  }
  return { draw, kept, resume, title, tile };
})();
