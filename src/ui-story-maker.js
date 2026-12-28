/** ui-story-maker.js — Make, play, share and print your own practice stories. Stories stay on this device unless someone shares a link. */
function openStoryMaker() {
  const M = storyMaker,
    dialog = dayWorkspace.open("Make a story"),
    page = el("div");
  dialog.classList.add("lessons", "story-maker");
  dialog.append(page);
  dialog.addEventListener("close", stopSpeech, { once: true });
  let changed = false;
  const store = () => M.load(localStorage);
  /** Saves my stories on this device. Returns false, with a note, when the browser won't store them. */
  function keep(list) {
    try {
      M.save(localStorage, list);
      return true;
    } catch {
      announce("This browser is not saving right now.");
      return false;
    }
  }
  /** My stories and the templates to start one from. */
  function list(focusId) {
    changed = false;
    const mine = store(),
      start = el("div", undefined, "maker-templates");
    // A button for each ready-made start, with its place and people.
    for (const t of M.templates) {
      const b = button("", () => edit({ ...M.clean(t.story), id: M.newId() }), "maker-template");
      b.append(sceneWithPeople(t.story.place, "practice-thumbnail", t.story.cast), el("strong", t.name), el("span", t.about));
      start.append(b);
    }
    const blank = button("", () => edit({ ...M.blank(), id: M.newId() }), "maker-template");
    blank.append(el("strong", "Start from nothing"), el("span", "Write every part yourself."));
    start.append(blank);
    const h = el("h3", "Start a new story");
    h.tabIndex = -1;
    page.replaceChildren(
      el("p", "Make a story about something in your own life. Practice it, change it, and share it if you want to.", "vs-note")
    );
    if (mine.length) {
      const box = el("section");
      box.append(el("h3", "My stories"));
      // A row for each story of my own, with its buttons and whether it is ready to play.
      for (const s of mine) {
        const row = el("div", undefined, "maker-row");
        row.dataset.story = s.id;
        const ready = !M.problems(s).length;
        row.append(sceneWithPeople(s.place, "practice-thumbnail", s.cast), el("strong", s.title || "A story without a name"));
        const tools = el("div", undefined, "day-actions");
        if (ready) tools.append(button("Play " + s.title, () => play(s), "vs-primary"));
        tools.append(button("Change " + (s.title || "it"), () => edit(s)));
        if (ready)
          tools.append(
            button("Share " + s.title, () => share(s)),
            button("Print " + s.title, () => print(s))
          );
        tools.append(button("Delete " + (s.title || "it"), () => remove(s)));
        row.append(tools);
        box.append(row);
      }
      page.append(box);
    }
    page.append(h);
    if (mine.length >= M.MAX) page.append(el("p", "There is room for " + M.MAX + " stories. Delete one to make another."));
    else page.append(start);
    ((focusId && page.querySelector('[data-story="' + focusId + '"] button')) || dialog.querySelector("h2")).focus();
  }
  /** Deletes a story, with a way to undo it. */
  function remove(s) {
    const old = store();
    if (!keep(old.filter(x => x.id !== s.id))) return;
    list();
    /** Puts the story back. */
    undoNote((s.title || "The story") + " was deleted.", () => {
      if (keep(old)) list(s.id);
    });
    document.querySelector(".undo-go").focus();
  }
  /** Plays a story of my own. */
  function play(s, back = { label: "Back to my stories", fn: () => list(s.id) }) {
    storyPlayer(page, M.compile(s), { back });
  }
  /** A story laid out for printing: each part with its picture and choices. */
  function print(s) {
    /** Each part, with its picture and choices, for printing. */
    const parts = s.parts.map((p, i) => {
      const box = el("section", undefined, "maker-print");
      box.append(sceneWithPeople(s.place, "practice-thumbnail", s.cast), el("p", i + 1 + ". " + p.text));
      const ul = el("ul");
      // Each choice in the part.
      for (const c of p.choices.filter(c => c.label)) ul.append(el("li", c.label));
      box.append(ul);
      return box;
    });
    printSheet(s.title, [...parts, el("p", s.ending)]);
  }
  /** Share a story as a link and a QR code. Nothing goes to a server: the story is packed into the link. */
  async function share(s) {
    const code = await linkCode.pack({ v: 1, story: { ...s, id: undefined } });
    const h = el("h3", "Share “" + s.title + "”");
    h.tabIndex = -1;
    if (!code) {
      page.replaceChildren(
        h,
        el("p", "This story is too long for a link. Print it, or make it a little shorter."),
        button("Back to my stories", () => list(s.id))
      );
      h.focus();
      return;
    }
    const link = location.origin + location.pathname + "#story=" + code,
      box = el("input"),
      label = el("label", "The link", "vs-field"),
      note = el("p", undefined, "vs-note"),
      qr = el("div", undefined, "maker-qr");
    box.readOnly = true;
    box.value = link;
    label.append(box);
    note.setAttribute("role", "status");
    page.replaceChildren(
      h,
      el(
        "p",
        "Anyone with this link can read the story. Use first names only, and leave out private things. The story is inside the link and isn’t kept on a server."
      ),
      label,
      button(
        "Copy the link",
        /** Copies the share link, or says to copy it by hand. */
        async () => {
          try {
            await navigator.clipboard.writeText(link);
            note.textContent = "Copied.";
          } catch {
            box.focus();
            box.select();
            note.textContent = "Copy the selected link.";
          }
        },
        "vs-primary"
      ),
      note,
      qr,
      button("Back to my stories", () => list(s.id))
    );
    h.focus();
    if (link.length < 1200)
      practiceLoader
        .loadGroup("qr")
        /** Draws the QR code once the QR library has loaded. A long link gets no QR code. */
        .then(() => {
          const code = qrcode(0, "L");
          code.addData(link);
          code.make();
          qr.innerHTML = code.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
          const svg = qr.querySelector("svg");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", "A code to open the story with a phone camera");
        })
        .catch(() => {});
  }
  /** Edit a story: title, place, people and parts, each part with its own choices. */
  function edit(original) {
    let s = M.clean(original) || { ...M.blank(), id: original.id };
    s.id = original.id;
    const note = el("p", undefined, "vs-note");
    note.setAttribute("role", "status");
    /** Marks the story changed and clears the note. */
    const touch = () => {
      changed = true;
      note.textContent = "";
    };
    /** A labeled box to type in. `set` gets every change. */
    const field = (text, value, max, set, area) => {
      const label = el("label", text, "vs-field"),
        box = el(area ? "textarea" : "input");
      if (area) box.rows = 2;
      box.maxLength = max;
      box.value = value;
      /** Keeps what is typed. */
      box.addEventListener("input", () => {
        set(box.value);
        touch();
      });
      label.append(box);
      return label;
    };
    /** The whole story to change. `focus` puts the keyboard back. */
    function draw(focus) {
      const h = el("h3", store().some(x => x.id === s.id) ? "Change your story" : "Your new story");
      h.tabIndex = -1;
      const scene = sceneWithPeople(s.place, "role-scene", s.cast),
        place = el("select"),
        placeLabel = el("label", "Where does it happen?", "vs-field");
      // Each place, as a choice in the menu.
      for (const [id, name] of M.places) {
        const o = el("option", name);
        o.value = id;
        place.append(o);
      }
      place.value = s.place;
      /** Changes the place. */
      place.onchange = () => {
        s.place = place.value;
        touch();
        draw("place");
      };
      place.dataset.field = "place";
      placeLabel.append(place);
      const who = el("fieldset", undefined, "maker-cast");
      who.append(el("legend", "Who is there? Pick up to two."));
      /** Two people menus for the story's cast. */
      const chosen = [0, 1].map(i => {
        const box = el("select"),
          l = el("label", i ? "Another person" : "A person", "vs-field");
        box.append(new Option("Nobody", ""));
        // Each person, as a choice in the menu.
        for (const n of M.people) box.append(new Option(n, n));
        box.value = s.cast[i] || "";
        box.dataset.field = "cast" + i;
        /** Changes who is in the story, once each. */
        box.onchange = () => {
          s.cast = [...new Set(chosen.map(b => b.value).filter(Boolean))];
          touch();
          draw("cast" + i);
        };
        l.append(box);
        who.append(l);
        return box;
      });
      const parts = el("div", undefined, "maker-parts");
      s.parts.forEach((p, i) => parts.append(partBox(p, i)));
      /** Adds a part. If the last part ended the story, it now leads to the new part. */
      const add = button("Add another part", () => {
        s.parts.push(M.blankPart());
        const before = s.parts[s.parts.length - 2].choices.find(c => c.next === M.END);
        if (before) before.next = s.parts.length - 1;
        touch();
        draw("part" + (s.parts.length - 1));
      });
      add.disabled = s.parts.length >= M.PARTS;
      const actions = el("div", undefined, "day-actions");
      actions.append(
        button(
          "Try it",
          /** Plays the story to try it, if it is ready. */
          () => {
            if (check()) {
              play(s, { label: "Back to changing it", fn: () => draw() });
            }
          },
          "vs-primary"
        ),
        /** Saves the story. */
        button("Save", () => {
          if (save()) note.textContent = "Saved on this device.";
        }),
        /** Back to my stories, saving first. */
        button("Back to my stories", () => {
          if (changed && !save()) return;
          list(s.id);
        })
      );
      page.replaceChildren(
        h,
        scene,
        field("Name of the story", s.title, 60, v => (s.title = v)),
        placeLabel,
        who,
        parts,
        add,
        field("How does it end?", s.ending, 200, v => (s.ending = v), true),
        note,
        actions
      );
      page.querySelector("input").dataset.field = "title";
      [...page.querySelectorAll("textarea")].at(-1).dataset.field = "ending";
      ((focus && page.querySelector('[data-field="' + focus + '"]')) || h).focus();
    }
    /** One part of the story: what happens, and the choices. */
    function partBox(p, i) {
      const box = el("fieldset", undefined, "maker-part");
      box.append(el("legend", "Part " + (i + 1)));
      const text = field("What happens?", p.text, 220, v => (p.text = v), true);
      text.querySelector("textarea").dataset.field = "part" + i;
      box.append(text);
      /** One choice in a part: its words and which later part it goes to. */
      p.choices.forEach((c, j) => {
        const row = el("div", undefined, "maker-choice"),
          next = el("select"),
          nextLabel = el("label", "Then go to", "vs-field");
        // Each later part this answer can lead to, then The end.
        for (let k = i + 1; k < s.parts.length; k++) next.append(new Option("Part " + (k + 1), String(k)));
        next.append(new Option("The end", M.END));
        next.value = String(c.next);
        /** Changes where this answer leads. */
        next.onchange = () => {
          c.next = next.value === M.END ? M.END : Number(next.value);
          touch();
        };
        nextLabel.append(next);
        row.append(
          field("Something you can do or say (" + (j + 1) + ")", c.label, 90, v => (c.label = v)),
          field("What happens then?", c.result, 160, v => (c.result = v)),
          nextLabel
        );
        if (j === 2)
          row.append(
            /** Removes this answer, with Undo. */
            button("Remove this answer", () => {
              const [gone] = p.choices.splice(j, 1);
              touch();
              draw("part" + i);
              /** Puts the answer back. */
              undoNote("The answer was removed.", () => {
                p.choices.splice(j, 0, gone);
                touch();
                draw("part" + i);
              });
            })
          );
        box.append(row);
      });
      const tools = el("div", undefined, "day-actions");
      if (p.choices.length < M.CHOICES)
        tools.append(
          /** Adds a third answer. */
          button("Add a third answer to part " + (i + 1), () => {
            p.choices.push(M.blankChoice());
            touch();
            draw("part" + i);
          })
        );
      if (s.parts.length > 1)
        tools.append(
          /** Removes this part, with Undo. Answers that led to it now end the story. */
          button("Remove part " + (i + 1), () => {
            const old = JSON.stringify(s.parts);
            s.parts.splice(i, 1);
            // Fix every answer that leads to a part after this one.
            for (const q of s.parts)
              // An answer to the removed part now ends the story; one to a later part moves down by one.
              for (const c of q.choices)
                if (c.next !== M.END) {
                  if (c.next === i) c.next = M.END;
                  else if (c.next > i) c.next--;
                }
            touch();
            draw("part" + Math.max(0, i - 1));
            /** Puts the parts back as they were. */
            undoNote("Part " + (i + 1) + " was removed.", () => {
              s.parts = JSON.parse(old);
              touch();
              draw("part" + i);
            });
          })
        );
      box.append(tools);
      return box;
    }
    /** Looks for gaps, such as a part without a choice, and says what to add. */
    function check() {
      const now = M.clean({ ...s }),
        wrong = M.problems(now);
      if (!wrong.length) {
        s = { ...now, id: s.id };
        return true;
      }
      const first = wrong[0];
      note.textContent = first.text + (wrong.length > 1 ? " (" + (wrong.length - 1) + " more to finish.)" : "");
      page.querySelector('[data-field="' + (first.part < 0 ? first.field : "part" + first.part) + '"]')?.focus();
      return false;
    }
    /** Keeps the story on this device. */
    function save() {
      const now = { ...M.clean({ ...s }), id: s.id },
        all = store(),
        at = all.findIndex(x => x.id === s.id);
      if (at < 0) all.unshift(now);
      else all[at] = now;
      const ok = keep(all);
      if (ok) changed = false;
      return ok;
    }
    draw();
  }
  list();
  return { play, list, keep, store };
}
/** Opens a story someone shared as a link. Nothing is kept unless the person says so. */
async function openSharedStory(hash) {
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch {}
  const got = await linkCode.unpack(String(hash).replace(/^#?story=/, "")),
    story = storyMaker.clean(got?.story);
  if (!story || storyMaker.problems(story).length) {
    announce("That story link is not complete. Ask for a new one.");
    return;
  }
  const dialog = dayWorkspace.open("A shared story"),
    page = el("div");
  dialog.classList.add("lessons", "story-maker");
  dialog.append(page);
  const h = el("h3", story.title);
  h.tabIndex = -1;
  /** The cover of a shared story: who is in it, where, and a note that someone else made it. */
  function cover() {
    page.replaceChildren(
      h,
      sceneWithPeople(story.place, "role-scene", story.cast),
      el("p", "Someone made this story and shared it. It isn’t from PracticeWorld."),
      button(
        "Play the story",
        () => storyPlayer(page, storyMaker.compile(story), { back: { label: "Back to the cover", fn: cover } }),
        "vs-primary"
      ),
      /** Keeps a shared story on this device, if there is room. */
      button("Keep it on this device", () => {
        try {
          const all = storyMaker.load(localStorage);
          if (all.length >= storyMaker.MAX) {
            announce("There is no room. Delete one of your stories first.");
            return;
          }
          storyMaker.save(localStorage, [{ ...story, id: storyMaker.newId() }, ...all]);
          announce("Saved. You can find it under Make a story.");
        } catch {
          announce("This browser is not saving right now.");
        }
      })
    );
    h.focus();
  }
  cover();
}
