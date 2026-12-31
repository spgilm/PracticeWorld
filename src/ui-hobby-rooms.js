/**
 * ui-hobby-rooms.js — The hobbies that fill the page: the town bus, writing a melody, the wardrobe and the gallery. They load when one is
 * opened. Sound plays only when someone asks for it, and stops with Stop audio. The rules are in recreation.js, and the names and
 * pictures other screens need, too, are in ui-recreation.js.
 */
"use strict";
/** The scene for each recreation room, drawn from what has happened there so far. */
function recreationScene() {
  switch (recRoom) {
    case "transit":
      return sceneWithPeople("bus", "recreation-art hobby-scene", rec.riding ? [] : ["Player", "Priya"]);
    case "music":
      return hobbyStage.stage(
        "music",
        downtownReturn && townWalk.invitation === "join" ? [{ name: "Player" }, { name: "Morgan" }] : [{ name: "Player" }],
        { notes: rec.music }
      );
    case "wardrobe":
      return hobbyStage.stage("wardrobe", [{ name: "Player" }], { outfits: personalWorld.outfits.map(id => outfitColors[id]) });
    case "gallery":
      // The newest pictures and mosaics hang on the wall behind you.
      return hobbyStage.stage("gallery", [{ name: "Player", doing: myArt().length ? "wave" : undefined }, { name: "Rosa" }], {
        art: myArt()
      });
    default:
      return recreationArt("photo");
  }
}
let toneContext = null,
  toneNodes = [],
  toneGeneration = 0;
/** Stops the melody. A higher `toneGeneration` tells a melody that hasn't started yet to stay quiet. */
function stopRecreationTone() {
  toneGeneration++;
  // Stop each note playing now. One that has already stopped is fine.
  for (const n of toneNodes) {
    try {
      n.stop();
    } catch {}
  }
  toneNodes = [];
}
/** Plays the person's melody, one note after another. It only runs when they press Play. */
function playRecreationNotes(notes) {
  stopRecreationTone();
  if (!notes.length) return;
  const owner = toneGeneration;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    toneContext = toneContext || new AC();
    /** Plays the notes one after another, unless newer notes have started. */
    const run = () => {
      if (owner !== toneGeneration || toneContext.state !== "running") return;
      const f = { C: 261.63, D: 293.66, E: 329.63, G: 392, A: 440 };
      /** Each note, a quarter second after the one before, fading out quickly. */
      notes.forEach((note, i) => {
        const o = toneContext.createOscillator(),
          g = toneContext.createGain(),
          t = toneContext.currentTime + i * 0.24;
        o.frequency.value = f[note];
        g.gain.setValueAtTime(0.065, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        o.connect(g).connect(toneContext.destination);
        toneNodes.push(o);
        /** When a note ends, it lets go of its sound parts. */
        o.onended = () => {
          o.disconnect();
          g.disconnect();
          toneNodes = toneNodes.filter(n => n !== o);
        };
        o.start(t);
        o.stop(t + 0.21);
      });
    };
    if (toneContext.state === "running") run();
    else Promise.resolve(toneContext.resume()).then(run, () => {});
  } catch {
    announce("Music audio is unavailable. You can still arrange notes.");
  }
}
/** Opens one hobby or place, such as fishing or the photo walk. */
function openRecreation(id) {
  if (!Object.hasOwn(recreationTitles, id)) return;
  // These hobbies are windows of their own.
  if (id === "fishing") return openFishing();
  if (id === "golf") return openMiniGolf();
  if (id === "photo") return openPhotographyWalk();
  /** Opens the hobby in the page. */
  const show = () => {
    recRoom = id;
    recPaused = false;
    mode = "recreation";
    render();
    focusTitle();
  };
  // The gallery hangs what was made in Paint studio and in Make a mosaic.
  if (id === "gallery") {
    const wanted = practiceDoors.pick();
    return Promise.allSettled(["paint", "mosaic"].map(name => practiceLoader.loadGroup(name))).then(() => wanted() && show());
  }
  show();
}
/** Draws the hobby in `recRoom`. The rules are in recreation.js; each button sends one action there. */
function renderRecreation() {
  const p = panel(recreationTitles[recRoom]),
    /** Leaves the hobby: off the bus if riding, then back where it was opened from. */
    back = () => {
      recPaused = false;
      if (recRoom === "transit") rec = recreation.transition(rec, { type: "leave" });
      returnFromVenue();
    },
    /** Sends one action to the rules, then draws the result. */
    act = (type, id, extra = {}) => {
      rec = recreation.transition(rec, { type, id, ...extra });
      if (type === "accessory") syncAvatar(avatarKit.update(avatarProfile, "accessory", id));
      render();
      focusTitle();
      if (!reduceMotion && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        if (type === "advance") screen.querySelector(".recreation-art")?.animate([{ opacity: 0.7 }, { opacity: 1 }], { duration: 250 });
      }
    };
  if (recPaused) {
    p.append(
      el("p", "Take as much time as you need."),
      button(
        "Resume recreation",
        /** Goes on after a break. */
        () => {
          recPaused = false;
          render();
          focusTitle();
        },
        "primary"
      ),
      button("Return to town", back)
    );
    return;
  }
  if (recRoom === "music") p.append(el("p", "Pick notes one at a time. Then play your melody."));
  const scene = el("section", undefined, "recreation-scene");
  scene.append(recreationScene());
  const board = el("div", undefined, "grid play-board");
  /** One more choice on the board. `pressed` marks a choice that is on. */
  const add = (label, fn, pressed) => {
    const b = button(label[0].toUpperCase() + label.slice(1), fn, "play-choice");
    b.dataset.scan = "true";
    if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
    board.append(b);
    return b;
  };
  if (recRoom === "transit") {
    scene.append(el("p", "Current stop: " + recreation.stops[rec.stop]), el("p", "Destination: " + (rec.destination || "not picked yet")));
    // A button to choose each bus stop as where to go.
    for (const id of recreation.stops) add("Choose " + id, () => act("destination", id), rec.destination === id).disabled = rec.riding;
    add("Board bus", () => act("board")).disabled = rec.riding || !rec.destination || rec.destination === recreation.stops[rec.stop];
    add("Next stop", () => act("advance")).disabled = !rec.riding;
    add("Leave bus", () => act("leave"));
    if (!rec.riding && rec.destination === recreation.stops[rec.stop]) {
      const stop = recreation.stops[rec.stop];
      /** Gets off at the stop and visits it: the garden, the lake, the arts center, or back. */
      add("Visit " + stop, () => {
        rec = recreation.transition(rec, { type: "leave" });
        if (exploration && exploreKit.current(exploration).id === "bus") {
          exploration = exploreKit.move(exploration, "street");
          spatial = null;
          sceneSelection = null;
        }
        if (stop === "Garden") openPottedPlants();
        else if (stop === "Lakeside") openRecreation("fishing");
        else if (stop === "Arts center") openMosaic();
        else back();
      });
    }
    if (rec.access.help) p.append(el("p", "Choose a destination, board, then move one stop at a time."));
  }
  if (recRoom === "music") {
    if (downtownReturn && townWalk.invitation === "join") {
      scene.append(el("p", "Morgan: We can make a melody together, or you can play on your own."));
      /** Adds Morgan's three notes to the melody. */
      add("Add Morgan’s three notes", () => {
        // C, E and G.
        for (const id of ["C", "E", "G"]) rec = recreation.transition(rec, { type: "note", id });
        render();
        focusTitle();
      });
      /** Plays music alone instead of with Morgan. */
      add("Play on my own", () => {
        townWalk = downtown.transition(townWalk, { type: "invite", id: null });
        render();
        focusTitle();
      });
    }
    scene.append(el("p", "Your melody: " + (rec.music.join(" · ") || "no notes yet")));
    // A button to add each note.
    for (const id of recreation.notes) add("Add note " + id, () => act("note", id));
    const play = add("Play my melody", () => playRecreationNotes(rec.music));
    play.dataset.explicitAudio = "true";
    play.disabled = !rec.music.length;
    add("Stop melody", stopRecreationTone);
    add("Clear melody", () => act("clearMusic"));
  }
  if (recRoom === "wardrobe") {
    add("Customize my avatar", openAvatarEditor);
    scene.append(el("p", "Accessory: " + rec.accessory));
    // A button for each outfit.
    for (const id of personalWorld.outfits)
      add(
        id + " outfit",
        /** Puts on this outfit. */
        () => {
          personal = personalWorld.transition(personal, { type: "outfit", id });
          syncAvatar(avatarKit.update(avatarProfile, "outfit", id));
          render();
          focusTitle();
        },
        personal.outfit === id
      );
    // A button for each accessory.
    for (const id of ["none", "hat", "scarf", "bag", "headphones"])
      add("Accessory: " + id, () => act("accessory", id), rec.accessory === id);
  }
  if (recRoom === "gallery") {
    const count = { picture: 0, mosaic: 0 },
      wall = el("div", undefined, "gallery-wall");
    // Each painting and mosaic, hung in a frame with a description.
    for (const { kind, w, h, svg, words } of myArt()) {
      const n = ++count[kind],
        frame = el("figure", undefined, "gallery-frame"),
        art = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      frame.dataset.kind = kind;
      art.setAttribute("viewBox", "0 0 " + w + " " + h);
      art.setAttribute("role", "img");
      art.setAttribute("aria-label", "Your " + kind + " " + n + ". " + words);
      art.innerHTML = svg;
      frame.append(art);
      wall.append(frame);
      if (kind === "mosaic")
        /** Takes this mosaic down, with Undo. */
        add("Take down mosaic " + n, () => {
          const was = mosaicKit.load(localStorage),
            /** Draws the gallery again. */
            again = () => {
              render();
              focusTitle();
            };
          mosaicKit.save(localStorage, mosaicKit.takeDown(was, n - 1));
          again();
          /** Puts the mosaic back. */
          undoNote("Mosaic " + n + " was taken down.", () => {
            mosaicKit.save(localStorage, was);
            again();
          });
        });
    }
    if (wall.childElementCount) scene.append(wall);
    else scene.append(el("p", "Nothing of yours yet. Keep a picture in Paint studio or hang a mosaic, and it shows here."));
    add("Make a mosaic", () => openMosaic());
    add("Paint something", () => openPaint());
  }
  p.append(
    playSpread(scene, board),
    // Another way to make music: tap boxes and it loops.
    ...(recRoom === "music" ? [button("Make a beat instead", () => openMusicMaker())] : []),
    /** Takes a break. */
    button("Take a break", () => {
      recPaused = true;
      render();
      focusTitle();
    }),
    button("Return to town", back),
    ...manualScanControls(board),
    guidance("Fictional play only. No timer or required response.")
  );
}
