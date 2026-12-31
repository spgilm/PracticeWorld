/** ui-scene-maker.js — The picture maker: pick a place, people and things, then keep, print or save the picture (roadmap items 421 and 425). */
/** The picture as one SVG, so what you see is what you save. */
function madeScene(s, cls = "comic-scene") {
  const M = sceneMaker,
    svg = sceneWithPeople(
      s.place,
      cls,
      s.who.map(p => ({ name: p.n, ...(p.m ? { feeling: p.m } : {}), ...(p.d ? { doing: p.d } : {}) })),
      { phase: s.time, season: s.season }
    ),
    [x0, y0, w, h] = (svg.getAttribute("viewBox") || "0 0 720 400").split(/[\s,]+/).map(Number);
  // Each thing in the picture, at its spot and size.
  for (const t of s.things) {
    const spot = M.spots.find(p => p[0] === t.at),
      size = M.sizes.find(z => z[0] === t.size)[2],
      n = document.createElementNS("http://www.w3.org/2000/svg", "text");
    n.setAttribute("x", x0 + (w * spot[2]) / 100);
    n.setAttribute("y", y0 + (h * spot[3]) / 100);
    n.setAttribute("font-size", size);
    n.setAttribute("text-anchor", "middle");
    n.setAttribute("dominant-baseline", "central");
    n.setAttribute("class", "made-thing");
    n.textContent = M.things.find(x => x[0] === t.id)[2];
    svg.append(n);
  }
  return svg;
}
/** The picture as a PNG file, made on this device. */
async function madeScenePng(s) {
  const svg = madeScene(s),
    box = (svg.getAttribute("viewBox") || "0 0 720 400").split(/[\s,]+/).map(Number),
    W = box[2] * 2,
    H = box[3] * 2;
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("width", W);
  svg.setAttribute("height", H);
  svg.querySelectorAll(".avatar-lid,.avatar-mouth-open").forEach(n => n.remove());
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const c = el("canvas");
    c.width = W;
    c.height = H;
    c.getContext("2d").drawImage(image, 0, 0, W, H);
    return await new Promise(done => c.toBlob(done, "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}
/** Make a picture: a place, people and things. It can be kept, printed or saved. */
function openSceneMaker() {
  const M = sceneMaker,
    K = comicKit,
    dialog = dayWorkspace.open("Picture maker"),
    page = el("div");
  dialog.classList.add("lessons", "comic-maker", "scene-maker");
  dialog.append(page);
  dialog.addEventListener("close", stopSpeech, { once: true });
  /** A heading that can take the focus. */
  const title = t => {
      const h = el("h3", t);
      h.tabIndex = -1;
      return h;
    },
    store = () => M.load(localStorage, K),
    /** The picture, with words for people who don't see it. */
    figure = s => {
      const f = el("div", undefined, "scene-made");
      f.setAttribute("role", "img");
      f.setAttribute("aria-label", M.say(s, K));
      f.append(madeScene(s));
      return f;
    };
  /** Start a new one, or open one that is kept here. */
  function list(focus) {
    const h = title("Make a picture"),
      start = el("div", undefined, "lesson-choices"),
      mine = el("div", undefined, "comic-list");
    start.append(
      pictureEntry(sceneWithPeople("park", "practice-thumbnail", ["Player"]), "Start with the park", () => edit(M.blank())),
      pictureEntry("🎲", "Surprise me", () => edit(M.surprise(K)))
    );
    // A card for each picture kept, with its buttons.
    for (const s of store()) {
      const box = el("section", undefined, "comic-kept");
      box.append(
        el("h4", s.title || "My picture"),
        figure(s),
        button("Open " + (s.title || "my picture"), () => show(s))
      );
      mine.append(box);
    }
    page.replaceChildren(
      h,
      el("p", "Pick a place, people and things. There’s no right way."),
      start,
      ...(mine.children.length ? [el("h3", "My pictures"), mine] : [])
    );
    if (focus) h.focus();
  }
  /** A finished picture and what can be done with it. */
  function show(s) {
    const h = title(s.title || "My picture"),
      tools = el("div", undefined, "day-actions"),
      note = el("p", undefined, "vs-note");
    note.setAttribute("role", "status");
    tools.append(
      button("Change it", () => edit(structuredClone(s))),
      button("What’s in it?", () => practiceAudio.readText(M.say(s, K))),
      /** Makes a picture file and downloads it. */
      button("Save as a picture file", async () => {
        note.textContent = "Making the file…";
        try {
          const blob = await madeScenePng(s),
            url = URL.createObjectURL(blob),
            link = el("a");
          link.href = url;
          link.download = M.fileName(s) + ".png";
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          note.textContent = "The file is on this device. It looks just like the picture here. Nothing was sent.";
        } catch {
          note.textContent = "This browser can’t make the file. You can print the picture.";
        }
      }),
      button("Print", () => printSheet(s.title || "My picture", [figure(s), el("p", M.say(s, K))])),
      /** Deletes the picture, with Undo. */
      button("Delete", () => {
        const old = store();
        M.save(
          localStorage,
          old.filter(x => x.id !== s.id)
        );
        list(true);
        /** Puts the pictures back as they were. */
        undoNote((s.title || "Your picture") + " was deleted.", () => {
          M.save(localStorage, old);
          show(s);
        });
      }),
      button("All pictures", () => list(true))
    );
    page.replaceChildren(h, figure(s), note, tools);
    h.focus();
  }
  /** Change a picture. `open` is the part being worked on. */
  function edit(s) {
    let changed = false,
      open = "place";
    const h = title(s.id ? "Change your picture" : "Your new picture"),
      name = el("input"),
      nameLabel = el("label", "Name of the picture", "vs-field"),
      view = el("div", undefined, "scene-view"),
      form = el("div", undefined, "comic-form"),
      note = el("p", undefined, "vs-note"),
      tools = el("div", undefined, "day-actions");
    note.setAttribute("role", "status");
    name.maxLength = M.TITLE;
    name.value = s.title;
    /** Keeps the name as it is typed. */
    name.oninput = () => {
      s.title = name.value;
      changed = true;
    };
    nameLabel.append(name);
    const look = () => view.replaceChildren(figure(M.clean(s, K)));
    /** One row of choices that changes one thing. */
    const row = (label, options, now, set) =>
      pickRow(label, options, now, v => {
        set(v);
        changed = true;
        look();
      });
    /** One foldable part of the choices. */
    const part = (id, label, ...inside) => {
      const d = el("details", undefined, "comic-part");
      d.dataset.part = id;
      d.open = open === id;
      d.append(el("summary", label), ...inside);
      return d;
    };
    /** The picture and its choices. `focus` puts the keyboard back. */
    function draw(focus) {
      /** The choices for each person in the picture: who, how they feel, and what they do. */
      const people = s.who.map((p, i) => {
        const who = el("select"),
          wl = el("label", "Who?", "vs-field"),
          called = p.n === "Player" ? "Me" : p.n;
        // Everyone who can be in a picture.
        for (const n of K.people) who.append(new Option(K.nameOf(n), n));
        who.value = p.n;
        /** Changes who this is. */
        who.onchange = () => {
          p.n = who.value;
          changed = true;
          open = "who" + i;
          draw("who" + i);
        };
        wl.append(who);
        return part(
          "who" + i,
          called,
          wl,
          el("h4", "Face"),
          row(
            "Face of " + called,
            K.moods,
            () => [p.m],
            v => (p.m = v)
          ),
          el("h4", "Hands"),
          row(
            "Hands of " + called,
            K.doings,
            () => [p.d],
            v => (p.d = v)
          ),
          /** Takes this person out of the picture. */
          button("Take out " + (called === "Me" ? "me" : called), () => {
            s.who.splice(i, 1);
            changed = true;
            open = "";
            draw("people");
            note.textContent = "Taken out.";
          })
        );
      });
      /** Each thing in the scene, with where it is and a way to take it out. */
      const kept = s.things.map((t, i) => {
        const called = M.name(t.id, M.things);
        return part(
          "thing" + i,
          called,
          el("h4", "Where?"),
          row(
            "Where is the " + called.toLowerCase() + "?",
            M.spots.map(p => [p[0], p[1]]),
            () => [t.at],
            v => (t.at = v)
          ),
          el("h4", "How big?"),
          row(
            "How big is the " + called.toLowerCase() + "?",
            M.sizes.map(p => [p[0], p[1]]),
            () => [t.size],
            v => (t.size = v)
          ),
          /** Takes this thing out of the picture. */
          button("Take out the " + called.toLowerCase(), () => {
            s.things.splice(i, 1);
            changed = true;
            open = "";
            draw("things");
            note.textContent = called + " taken out.";
          })
        );
      });
      const morePeople = el("div", undefined, "day-actions");
      morePeople.dataset.part = "people";
      if (s.who.length < M.PEOPLE)
        morePeople.append(
          /** Adds someone not in the picture yet. */
          button("Add a person", () => {
            const n = K.people.find(x => !s.who.some(p => p.n === x));
            s.who.push({ n, m: "happy", d: "" });
            changed = true;
            open = "who" + (s.who.length - 1);
            draw(open);
          })
        );
      else morePeople.append(el("p", "That’s three people. Take one out to add another.", "vs-note"));
      form.replaceChildren(
        part(
          "place",
          "Place and season",
          el("h4", "Place"),
          row(
            "Place",
            K.places,
            () => [s.place],
            v => (s.place = v)
          ),
          el("h4", "Season"),
          row(
            "Season",
            M.seasons,
            () => [s.season],
            v => (s.season = v)
          ),
          el("h4", "Time of day"),
          row(
            "Time of day",
            M.times,
            () => [s.time],
            v => (s.time = v)
          )
        ),
        el("h4", "People"),
        ...people,
        morePeople,
        el("h4", "Things"),
        ...kept,
        s.things.length < M.THINGS
          ? part(
              "things",
              "Add a thing",
              pickRow(
                "Add a thing",
                M.things,
                () => [],
                /** Adds this thing and opens its choices. */
                id => {
                  s.things = M.add(s, id).things;
                  changed = true;
                  open = "thing" + (s.things.length - 1);
                  draw(open);
                  note.textContent = M.name(id, M.things) + " is in the picture. You can move it.";
                }
              )
            )
          : el("p", "That’s six things. Take one out to add another.", "vs-note")
      );
      look();
      if (focus) {
        const at = form.querySelector('[data-part="' + focus + '"]');
        (at?.querySelector("summary,button") || h).focus();
      }
    }
    tools.append(
      button(
        "Keep my picture",
        /** Keeps the picture on this device, up to the most allowed. */
        () => {
          const all = store();
          if (!s.id && all.length >= M.MOST) {
            note.textContent = "You have " + M.MOST + " pictures. Delete one first.";
            return;
          }
          if (!s.id) s.id = "s" + Date.now();
          const kept = M.clean(s, K),
            next = all.some(x => x.id === s.id) ? all.map(x => (x.id === s.id ? kept : x)) : [kept, ...all];
          if (!M.save(localStorage, next)) {
            note.textContent = "This browser is not saving right now.";
            return;
          }
          show(kept);
          announce("Kept on this device.");
        },
        "vs-primary"
      ),
      /** Goes back to all pictures, asking first if there are changes not kept. */
      button("All pictures", () => {
        if (changed && !confirm("Leave without keeping your picture?")) return;
        list(true);
      })
    );
    page.replaceChildren(h, nameLabel, view, form, note, tools);
    draw();
    h.focus();
  }
  list();
}
