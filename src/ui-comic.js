/** ui-comic.js — The comic maker: make up to six boxes, read, print or share them (roadmap item 178). */
/**
 * Moves in on one person, or on what someone holds (774). Only the frame changes, so the whole room is still there.
 * @param {SVGElement} svg The room with its people.
 * @param {object} b The box. `b.close` says what to show.
 */
function comicCloseUp(svg, b) {
  const folk = [...svg.querySelectorAll(".scene-person")],
    who = folk[b.close === "two" ? 1 : b.close === "hands" ? b.who.findIndex(comicKit.holds) : 0];
  if (!who) return svg;
  // Only this person is in the frame. Someone taller beside them would be there without a head.
  for (const other of folk) if (other !== who) other.remove();
  svg.dataset.near = b.close;
  const [x, y, size] = who
      .getAttribute("transform")
      .match(/-?[\d.]+/g)
      .map(Number),
    // Someone who sits, or who isn't tall, is lower in their own drawing.
    lower = /chair/.test(who.dataset.mobility) ? 182 : who.dataset.short ? 80 : 0,
    [left, top, w, h] = b.close === "hands" ? [-88, 128 + lower, 416, 260] : [-88, -34 + lower, 416, 260];
  svg.setAttribute("viewBox", [x + left * size, y + top * size, w * size, h * size].join(" "));
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  return svg;
}
/** One box as a picture with speech bubbles. The words are also given as one line for screen readers. */
function comicBox(b, i) {
  const K = comicKit,
    f = el("figure", undefined, "comic-box"),
    art = el("div", undefined, "comic-art");
  art.setAttribute("role", "img");
  art.setAttribute("aria-label", K.say(b, i));
  const scene = sceneWithPeople(
    b.place,
    "comic-scene",
    b.who.map(p => ({ name: p.n, ...(p.m ? { feeling: p.m } : {}), ...(p.d ? { doing: p.d } : {}) }))
  );
  art.append(b.close ? comicCloseUp(scene, b) : scene);
  // In a close-up the bubbles go under the picture, so they never cover the face.
  art.classList.toggle("is-close", Boolean(b.close));
  const talk = K.talkers(b);
  /** Each person's words in a bubble on their side, in the order they talk. A screen reader hears them in the picture's one-line description instead. */
  talk.forEach((p, n) => {
    const s = el("p", undefined, "comic-say is-" + (b.who.length === 1 ? "only" : b.who.indexOf(p) ? "second" : "first"));
    // When the person on the right talks first, a number shows the order.
    if (b.turn && talk.length > 1) s.append(el("span", String(n + 1), "comic-turn"));
    s.append(p.say);
    s.setAttribute("aria-hidden", "true");
    art.append(s);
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
      pictureEntry("✏️", "Start with an empty box", () => edit(K.blank())),
      // Each idea shows its first box.
      ...K.ideas.map(x => {
        const [{ place, who }] = x.comic.boxes,
          scene = sceneWithPeople(
            place,
            "practice-thumbnail",
            who.map(w => w.n)
          );
        return pictureEntry(scene, x.name, () => edit({ ...copy(x.comic), id: "" }));
      })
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
      ...(c.boxes.length > 1
        ? [c.other ? button("Pick one ending", () => endings(c, c)) : button("Try another ending", () => tryEnding(c))]
        : []),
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
  /** Starts a different last box for a comic that is kept. The kept one doesn't change until someone picks (775). */
  const tryEnding = c => edit({ ...copy(c), other: K.again(c.boxes.at(-1)) }, c);
  /**
   * Both endings side by side. Nothing is kept until someone picks.
   * @param {object} c The comic with two endings.
   * @param {object} was The comic as it is kept now.
   */
  function endings(c, was) {
    const h = title("Which ending do you like?"),
      pair = el("div", undefined, "comic-strip"),
      tools = el("div", undefined, "day-actions"),
      /** Keeps the comic with this ending, or with both. */
      keep = (which, words) => {
        const old = store(),
          next = K.endWith(c, which);
        if (
          !K.save(
            localStorage,
            old.map(x => (x.id === c.id ? next : x))
          )
        ) {
          announce("This browser is not saving right now.");
          return;
        }
        show(next);
        /** Puts the comic back as it was before. */
        undoNote(words, () => {
          K.save(localStorage, old);
          show(was);
        });
      },
      /** One ending with its own button. */
      side = (words, b, which) => {
        const box = el("section", undefined, "comic-ending");
        box.append(
          el("h4", words),
          comicBox(b, c.boxes.length - 1),
          button("Keep " + words.toLowerCase(), () => keep(which, "The comic has one ending now."), "vs-primary")
        );
        return box;
      };
    pair.append(side("The first ending", c.boxes.at(-1), "first"), side("The other ending", c.other, "other"));
    tools.append(
      button("Keep both", () => keep("both", "The comic has two endings now.")),
      button("Change the other ending", () => edit(copy(c), was)),
      button("Go back", () => show(was))
    );
    page.replaceChildren(h, el("p", "Your comic stays as it is until you pick."), pair, tools);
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
  /** Change a comic. `at` is the box being worked on. With `was`, someone tries another ending for that comic, so only the ending is here. */
  function edit(c, was) {
    let at = was ? c.boxes.length : 0;
    const h = title(was ? "Another ending" : c.id ? "Change your comic" : "Your new comic"),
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
        // The same box again, small and next to the choices that change it, because on a phone the big one is out of sight there.
        if (openMore)
          form.querySelector(".comic-mini")?.replaceChildren(comicBox(isOther() ? tidy.other : tidy.boxes[at], isOther() ? at - 1 : at));
      };
    let openMore = false;
    /** What can be special about a box (771–774): no words, who talks first, a close-up, and the same room again. */
    function special(b) {
      const more = el("details", undefined, "comic-part comic-special"),
        two = b.who.length === 2,
        [one, other] = b.who.map(p => K.nameOf(p.n)),
        mini = el("div", undefined, "comic-mini");
      mini.setAttribute("aria-hidden", "true");
      more.open = openMore;
      more.ontoggle = () => {
        openMore = more.open;
        look();
      };
      more.append(el("summary", "More for this box"), mini);
      if (b.who.length) {
        /** Only faces and hands tell this box, or words come back. */
        const quiet = button("No words in this box", () => {
          b.quiet = !b.quiet;
          changed = true;
          draw("quiet");
          note.textContent = b.quiet
            ? "Only faces and hands show. If you save it this way, the words are gone."
            : "This box can have words again.";
        });
        quiet.setAttribute("aria-pressed", String(Boolean(b.quiet)));
        quiet.dataset.focus = "quiet";
        more.append(quiet);
      }
      if (two && !b.quiet)
        more.append(
          el("h4", "Who talks first?"),
          pickRow(
            "Who talks first?",
            [
              ["", one],
              ["turn", other === one ? other + ", on the right" : other]
            ],
            () => [b.turn ? "turn" : ""],
            /** Changes the order of the bubbles. Nobody moves. */
            v => {
              b.turn = v === "turn";
              changed = true;
              look();
            }
          )
        );
      if (b.who.length)
        more.append(
          el("h4", "How close?"),
          pickRow(
            "How close?",
            [
              ["", "The whole place"],
              ["one", one + " up close"],
              ...(two ? [["two", other === one ? "The second person up close" : other + " up close"]] : []),
              ...(b.who.some(K.holds) ? [["hands", "The " + b.who.find(K.holds).d + " up close"]] : [])
            ],
            () => [K.canClose(b, b.close) ? b.close || "" : ""],
            /** Moves in, or shows the whole place again. */
            v => {
              b.close = v;
              changed = true;
              look();
            }
          )
        );
      if (!isOther() && c.boxes.length < K.BOXES)
        more.append(
          /** The next box starts with the same place and people. This box stays as it is. */
          button("Use this room again", () => {
            Object.assign(c, K.reuse(c, at));
            at++;
            changed = true;
            draw("step");
            note.textContent = "Box " + (at + 1) + " has the same room. Nobody has said anything yet.";
          })
        );
      return more;
    }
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
            c.boxes.push(K.again(c.boxes.at(-1)));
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
            c.other = K.again(c.boxes.at(-1));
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
              // What can be seen up close depends on what someone holds.
              form.querySelector(".comic-special").replaceWith(special(b));
              look();
            }
          )
        );
        // A box without words has no place to write them.
        more.open = Boolean(b.quiet);
        f.append(wl, ...(b.quiet ? [] : [sl]), more);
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
      if (!b.quiet) form.append(underLabel);
      form.append(special(b));
      if (was) {
        // Only the new ending is being made, so nothing else can be taken out here.
      } else if (isOther())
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
    if (was)
      tools.append(
        button("Compare the endings", () => endings(K.clean(c), was), "vs-primary"),
        /** Both the new ending and what was tried with it are gone. The kept comic never changed. */
        button("Go back without it", () => show(was))
      );
    else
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
    page.replaceChildren(
      h,
      ...(was ? [el("p", "Your comic stays as it is. This is only a different last box.")] : [nameLabel, steps]),
      view,
      form,
      note,
      tools
    );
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
