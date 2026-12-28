/** ui-comic.js — The comic maker: make up to six boxes, read, print or share them (roadmap item 178). */
/** One box as a picture with speech bubbles. The words are also given as one line for screen readers. */
function comicBox(b, i) {
  const K = comicKit,
    f = el("figure", undefined, "comic-box"),
    art = el("div", undefined, "comic-art");
  art.setAttribute("role", "img");
  art.setAttribute("aria-label", K.say(b, i));
  art.append(
    sceneWithPeople(
      b.place,
      "comic-scene",
      b.who.map(p => ({ name: p.n, ...(p.m ? { feeling: p.m } : {}), ...(p.d ? { doing: p.d } : {}) }))
    )
  );
  /** Each person's words in a bubble: one bubble alone, or first and second. A screen reader hears them in the picture's one-line description instead. */
  b.who.forEach((p, n) => {
    if (p.say) {
      const s = el("p", p.say, "comic-say is-" + (b.who.length === 1 ? "only" : n ? "second" : "first"));
      s.setAttribute("aria-hidden", "true");
      art.append(s);
    }
  });
  f.append(art);
  if (b.text) f.append(el("figcaption", b.text));
  return f;
}
/** The other ending, with its own heading. */
function comicOther(c) {
  const box = el("section", undefined, "comic-other");
  box.append(el("h4", "Or it could end like this"), comicBox(c.other, c.boxes.length - 1));
  return box;
}
/** Make a comic of up to six boxes, then read, print or share it. */
function openComicMaker() {
  const K = comicKit,
    dialog = dayWorkspace.open("Comic maker"),
    page = el("div");
  dialog.classList.add("lessons", "comic-maker");
  dialog.append(page);
  dialog.addEventListener("close", stopSpeech, { once: true });
  /** A heading that can take the focus. */
  const title = t => {
      const h = el("h3", t);
      h.tabIndex = -1;
      return h;
    },
    store = () => K.load(localStorage),
    copy = c => JSON.parse(JSON.stringify(c));
  /** The whole comic, drawn. */
  const strip = c => {
    const s = el("div", undefined, "comic-strip");
    c.boxes.forEach((b, i) => s.append(comicBox(b, i)));
    if (c.other) s.append(comicOther(c));
    return s;
  };
  /** Start a new one, or open one that is kept here. */
  function list(focus) {
    const h = title("Make a comic"),
      start = el("div", undefined, "lesson-choices"),
      mine = el("div", undefined, "comic-list");
    start.append(
      button("Start with an empty box", () => edit(K.blank()), "lesson-entry"),
      ...K.ideas.map(x => button(x.name, () => edit({ ...copy(x.comic), id: "" }), "lesson-entry"))
    );
    // A card for each comic kept, with its buttons.
    for (const c of store()) {
      const box = el("section", undefined, "comic-kept");
      box.append(
        el("h4", c.title || "My comic"),
        comicBox(c.boxes[0], 0),
        button("Open " + (c.title || "my comic"), () => show(c))
      );
      mine.append(box);
    }
    page.replaceChildren(
      h,
      el("p", "Tell what happened, tell a joke, or show how you’d like something to go."),
      start,
      ...(mine.children.length ? [el("h3", "My comics"), mine] : [])
    );
    if (focus) h.focus();
  }
  /** A finished comic and what can be done with it. */
  function show(c) {
    const h = title(c.title || "My comic"),
      tools = el("div", undefined, "day-actions");
    tools.append(
      button("Read aloud", () => practiceAudio.readText(K.read(c))),
      button("Change it", () => edit(copy(c))),
      button("Print", () => printSheet(c.title || "My comic", [strip(c)])),
      button("Share", () => share(c)),
      button("Turn it into a story", () => toStory(c)),
      /** Deletes this comic, with Undo. */
      button("Delete", () => {
        const old = store();
        K.save(
          localStorage,
          old.filter(x => x.id !== c.id)
        );
        list(true);
        /** Puts the comics back as they were. */
        undoNote((c.title || "Your comic") + " was deleted.", () => {
          K.save(localStorage, old);
          show(c);
        });
      }),
      button("All comics", () => list(true))
    );
    page.replaceChildren(h, strip(c), tools);
    h.focus();
  }
  /** Makes the comic into a story to practice. The story maker loads first. */
  const toStory = c => practiceDoors.bring("storyMaker", () => makeStory(c));
  /** Turns the comic into a story in the story maker and opens it there. */
  async function makeStory(c) {
    const s = storyMaker.clean(
        K.toStory(
          c,
          storyMaker.places.map(p => p[0]),
          storyMaker.people
        )
      ),
      all = storyMaker.load(localStorage);
    if (all.length >= storyMaker.MAX) {
      announce("There is no room. Delete one of your stories first.");
      return;
    }
    storyMaker.save(localStorage, [{ ...s, id: storyMaker.newId() }, ...all]);
    dialog.close();
    await openStoryMaker();
    announce("Your comic is a story now. Add things to do in each part.");
  }
  /** A link that holds the whole comic, so nothing is uploaded. */
  async function share(c) {
    const code = await linkCode.pack({ v: 1, comic: { ...c, id: undefined } }),
      h = title("Share “" + (c.title || "My comic") + "”");
    if (!code) {
      page.replaceChildren(
        h,
        el("p", "This comic is too long for a link. You can print it."),
        button("Back", () => show(c))
      );
      h.focus();
      return;
    }
    const link = location.origin + location.pathname + "#comic=" + code,
      box = el("input"),
      label = el("label", "The link", "vs-field"),
      note = el("p", undefined, "vs-note");
    note.setAttribute("role", "status");
    box.readOnly = true;
    box.value = link;
    label.append(box);
    page.replaceChildren(
      h,
      el(
        "p",
        "Anyone with this link can read the comic. Leave out last names and private things. The comic is inside the link and isn’t kept on a server."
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
      button("Back", () => show(c))
    );
    h.focus();
  }
  /** Change a comic. `at` is the box being worked on. */
  function edit(c) {
    let at = 0;
    const h = title(c.id ? "Change your comic" : "Your new comic"),
      name = el("input"),
      nameLabel = el("label", "Name of the comic", "vs-field"),
      steps = el("div", undefined, "comic-steps"),
      view = el("div"),
      form = el("div", undefined, "comic-form"),
      note = el("p", undefined, "vs-note"),
      tools = el("div", undefined, "day-actions");
    let changed = false;
    note.setAttribute("role", "status");
    steps.setAttribute("role", "group");
    steps.setAttribute("aria-label", "Boxes");
    name.maxLength = K.TITLE;
    name.value = c.title;
    /** Keeps the name as it is typed. */
    name.oninput = () => {
      c.title = name.value;
      changed = true;
    };
    nameLabel.append(name);
    // The other ending is edited just like a box. It comes after the last one.
    const isOther = () => at === c.boxes.length,
      look = () => {
        const tidy = K.clean(c);
        view.replaceChildren(isOther() ? comicOther(tidy) : comicBox(tidy.boxes[at], at));
      };
    /** The box in hand and its choices. `focus` puts the keyboard back. */
    function draw(focus) {
      steps.replaceChildren(
        ...c.boxes.map((_, i) => {
          // A button for each box of the comic, to change it.
          const b = button("Box " + (i + 1), () => {
            at = i;
            draw("step");
          });
          b.setAttribute("aria-pressed", String(i === at));
          return b;
        })
      );
      if (c.other) {
        /** Changes the other ending. */
        const b = button("Other ending", () => {
          at = c.boxes.length;
          draw("step");
        });
        b.setAttribute("aria-pressed", String(isOther()));
        steps.append(b);
      }
      if (c.boxes.length < K.BOXES)
        steps.append(
          /** Adds a box after the last, in the same place with the same people saying nothing yet. */
          button("Add a box", () => {
            c.boxes.push({ ...K.box(c.boxes.at(-1).place), who: c.boxes.at(-1).who.map(p => ({ ...p, say: "" })) });
            at = c.boxes.length - 1;
            changed = true;
            draw("step");
            note.textContent = "Box " + (at + 1) + " added.";
          })
        );
      if (c.boxes.length > 1 && !c.other)
        steps.append(
          /** Adds another ending, starting from the last box. */
          button("Add another ending", () => {
            c.other = copy({ ...c.boxes.at(-1), text: "", who: c.boxes.at(-1).who.map(p => ({ ...p, say: "" })) });
            at = c.boxes.length;
            changed = true;
            draw("step");
            note.textContent = "Show another way it could end.";
          })
        );
      const b = isOther() ? c.other : c.boxes[at],
        place = el("details", undefined, "comic-part"),
        under = el("input"),
        underLabel = el("label", "Words under the box", "vs-field");
      place.open = !c.title && at === 0;
      place.append(
        el("summary", "Where is it?"),
        pickRow(
          "Place",
          K.places,
          () => [b.place],
          /** Moves this box to another place. */
          v => {
            b.place = v;
            changed = true;
            look();
          }
        )
      );
      under.maxLength = K.LINE;
      under.value = b.text;
      /** Keeps the words under the box as they are typed. */
      under.oninput = () => {
        b.text = under.value;
        changed = true;
        look();
      };
      underLabel.append(under);
      /** The people in one panel: who, how they feel and what they say. */
      const people = b.who.map((p, i) => {
        const f = el("fieldset", undefined, "comic-person"),
          who = el("select"),
          wl = el("label", "Who?", "vs-field"),
          say = el("input"),
          sl = el("label", "What " + (p.n === "Player" ? "I" : p.n) + " say" + (p.n === "Player" ? "" : "s"), "vs-field");
        f.append(el("legend", i ? "Second person" : "First person"));
        // Everyone who can be in a comic.
        for (const n of K.people) who.append(new Option(K.nameOf(n), n));
        who.value = p.n;
        /** Changes who this is. */
        who.onchange = () => {
          p.n = who.value;
          changed = true;
          draw("who" + i);
        };
        who.dataset.focus = "who" + i;
        wl.append(who);
        say.maxLength = K.SAY;
        say.value = p.say;
        /** Keeps what this person says as it is typed. */
        say.oninput = () => {
          p.say = say.value;
          changed = true;
          look();
        };
        sl.append(say);
        const more = el("details", undefined, "comic-part");
        more.append(
          el("summary", "Face and hands"),
          el("h4", "Face"),
          pickRow(
            "Face",
            K.moods,
            () => [p.m],
            /** Changes how this person feels. */
            v => {
              p.m = v;
              changed = true;
              look();
            }
          ),
          el("h4", "Hands"),
          pickRow(
            "Hands",
            K.doings,
            () => [p.d],
            /** Changes what this person is doing. */
            v => {
              p.d = v;
              changed = true;
              look();
            }
          )
        );
        f.append(wl, sl, more);
        if (b.who.length > 1 || i)
          f.append(
            /** Takes this person out of the box. */
            button("Take this person out", () => {
              b.who.splice(i, 1);
              changed = true;
              draw("form");
            })
          );
        return f;
      });
      form.replaceChildren(place, ...people);
      if (b.who.length < 2)
        form.append(
          /** Adds a second person to the box. */
          button("Add a person", () => {
            b.who.push(K.person(b.who[0]?.n === "Morgan" ? "Player" : "Morgan"));
            changed = true;
            draw("who" + (b.who.length - 1));
          })
        );
      form.append(underLabel);
      if (isOther())
        form.append(
          /** Takes the other ending out. */
          button("Take out the other ending", () => {
            delete c.other;
            at = c.boxes.length - 1;
            changed = true;
            draw("step");
            note.textContent = "The other ending is gone.";
          })
        );
      else if (c.boxes.length > 1)
        form.append(
          /** Takes this box out of the comic. */
          button("Take out this box", () => {
            c.boxes.splice(at, 1);
            at = Math.max(0, at - 1);
            changed = true;
            draw("step");
            note.textContent = "Box taken out.";
          })
        );
      look();
      if (focus === "step") steps.children[at].focus();
      else if (focus === "form") form.querySelector("select,button,summary").focus();
      else if (focus) form.querySelector('[data-focus="' + focus + '"]')?.focus();
    }
    tools.append(
      button(
        "Keep my comic",
        /** Keeps the comic on this device, up to the most allowed. */
        () => {
          const clean = K.clean(c),
            all = store();
          if (!c.id && all.length >= K.MOST) {
            note.textContent = "You have " + K.MOST + " comics. Delete one first.";
            return;
          }
          if (!c.id) c.id = "c" + Date.now();
          const kept = { ...clean, id: c.id },
            next = all.some(x => x.id === c.id) ? all.map(x => (x.id === c.id ? kept : x)) : [kept, ...all];
          if (!K.save(localStorage, next)) {
            note.textContent = "This browser is not saving right now.";
            return;
          }
          changed = false;
          show(kept);
          announce("Kept on this device.");
        },
        "vs-primary"
      ),
      /** Back to all comics, asking first if there are changes not kept. */
      button("All comics", () => {
        if (changed && !confirm("Leave without keeping your comic?")) return;
        list(true);
      })
    );
    page.replaceChildren(h, nameLabel, steps, view, form, note, tools);
    draw();
    h.focus();
  }
  list();
}
/** Opens a comic someone shared as a link. Nothing is kept unless the person says so. */
async function openSharedComic(hash) {
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch {}
  const got = await linkCode.unpack(String(hash).replace(/^#?comic=/, "")),
    c = comicKit.clean(got?.comic);
  if (!c) {
    announce("That comic link is not complete. Ask for a new one.");
    return;
  }
  const dialog = dayWorkspace.open("A shared comic"),
    h = el("h3", c.title || "A comic"),
    strip = el("div", undefined, "comic-strip");
  dialog.classList.add("lessons", "comic-maker");
  h.tabIndex = -1;
  c.boxes.forEach((b, i) => strip.append(comicBox(b, i)));
  if (c.other) strip.append(comicOther(c));
  dialog.append(
    h,
    el("p", "Someone made this comic and shared it. It isn’t from PracticeWorld."),
    strip,
    button("Read aloud", () => practiceAudio.readText(comicKit.read(c))),
    /** Keeps a shared comic on this device, if there is room. */
    button("Keep it on this device", () => {
      const all = comicKit.load(localStorage);
      announce(
        all.length < comicKit.MOST && comicKit.save(localStorage, [{ ...c, id: "c" + Date.now() }, ...all])
          ? "Kept. You can find it in the Comic maker."
          : "There is no room for it."
      );
    })
  );
  h.focus();
}
