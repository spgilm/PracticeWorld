/**
 * ui-recreation.js — Illustrated recreational activities and preference panel. Audio playback is explicitly requested, local and cancellable; movement effects respect reduced motion.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Original vector artwork and untimed recreation controls. No external image or audio requests.
const recreationTitles = {
  transit: "Town bus",
  golf: "Miniature golf",
  fishing: "Lakeside fishing",
  music: "Write a melody",
  photo: "Photography walk",
  wardrobe: "Wardrobe",
  gallery: "Artwork gallery"
};
/** A picture of a hobby or place. Pets and hobbies come from ui-hobby.js. */
function recreationArt(kind) {
  if (["pet", "dog", "rabbit"].includes(kind)) return hobbyStage.pet(kind === "pet" ? "cat" : kind);
  if (kind === "photo") return sceneWithPeople("park", "recreation-art hobby-scene", [{ name: "Player", doing: "camera" }]);
  if (hobbyArt.kinds.includes(kind)) return hobbyStage.stage(kind, ["Player"]);
  return placeArt.draw(kind, "recreation-art");
}
/** What someone made and kept: pictures from Paint studio, then mosaics. Both files load before the gallery opens. */
function myArt() {
  const paintings = typeof paintKit === "undefined" ? [] : paintKit.load(localStorage),
    mosaics = typeof mosaicKit === "undefined" ? [] : mosaicKit.load(localStorage).kept;
  return [
    ...paintings.map(({ doc }) => ({ kind: "picture", w: paintKit.W, h: paintKit.H, svg: paintKit.draw(doc), words: paintKit.say(doc) })),
    ...mosaics.map(m => ({ kind: "mosaic", w: mosaicKit.W, h: mosaicKit.H, svg: mosaicKit.draw(m), words: mosaicKit.say(m) }))
  ];
}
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
/** Something new was made in a window on top of the gallery. It hangs there when the window closes. */
function freshGallery(dialog) {
  /** When the window on top closes, the gallery is drawn again with the new art. */
  dialog.addEventListener("close", () => {
    if (mode !== "recreation" || recRoom !== "gallery") return;
    render();
    focusTitle();
  });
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
const PLAY_ACCESS = "practiceworld.play-access.v1";
/** Motion, scenery, hints and plain boards from the last visit. Anything unreadable falls back to the start values. */
function savedPlayAccess(start) {
  let state = { ...recreation.start(), access: start };
  try {
    // Each setting saved from the last visit. One that no longer exists is skipped.
    for (const [key, value] of Object.entries(JSON.parse(localStorage.getItem(PLAY_ACCESS) || "{}")))
      try {
        state = recreation.transition(state, { type: "access", key, value });
      } catch {
        /* an older or changed setting */
      }
  } catch {
    /* nothing saved */
  }
  return state.access;
}
/** Keeps the play preferences on this device. */
function savePlayAccess() {
  try {
    localStorage.setItem(PLAY_ACCESS, JSON.stringify(rec.access));
  } catch {
    /* not saved */
  }
}
/** Puts the play preferences on the page, as classes the styles read. */
function applyPlayPreferences() {
  document.body.classList.toggle("simple-play", rec.access.density === "simple");
  document.body.classList.toggle("high-contrast-play", rec.access.contrast);
  document.body.classList.toggle("no-play-motion", !rec.access.motion);
  reduceMotion = !rec.access.motion || matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/** Builds the Settings window and its button, once at the start. */
function installPlayPreferences() {
  const root = el("dialog", undefined, "shared-aac"),
    larger = el("label", "Larger text"),
    largerBox = el("input");
  // app.js turns this one on and off, so the box is made once and only moves.
  largerBox.type = "checkbox";
  largerBox.id = "large";
  larger.prepend(largerBox);
  root.append(larger);
  root.id = "play-preferences";
  root.setAttribute("aria-label", "Settings");
  /** Opens Settings, or closes them. */
  const toggle = button("Settings", () => {
    if (root.open) {
      root.close();
    } else {
      show();
      root.showModal();
      toggle.setAttribute("aria-expanded", "true");
      root.querySelector("h2").focus();
    }
  });
  toggle.dataset.secondaryScan = "true";
  toggle.setAttribute("aria-controls", root.id);
  toggle.setAttribute("aria-expanded", "false");
  // A native dialog closes on Escape too, so centralize the shared cleanup here instead of duplicating it at every close path.
  root.addEventListener("close", () => {
    toggle.setAttribute("aria-expanded", "false");
    restoreDialogFocus(root, toggle);
  });
  document.querySelector(".header-tools").append(toggle);
  document.querySelector(".screen-tools").after(root);
  const openGroups = new Set([practiceSettings.READING]);
  /** Fills the window. The other files add their settings through practiceSettings. */
  function show() {
    const h = el("h2", "Settings");
    h.tabIndex = -1;
    const header = el("div", undefined, "audio-tools-header");
    header.append(h, dialogExit(root, "Close settings"));
    root.replaceChildren(header);
    const reading = el("fieldset");
    reading.append(el("legend", practiceSettings.READING), larger);
    // A checkbox for each reading setting.
    for (const [key, label] of [
      ["text-first", "Fewer pictures"],
      ["roomy", "More space between words and lines"],
      ["wide-controls", "One column for activity choices"]
    ]) {
      const row = el("label", label),
        box = el("input");
      box.type = "checkbox";
      box.checked = document.body.classList.contains(key);
      box.onchange = () => practiceDisplay.setOption(key, box.checked);
      row.prepend(box);
      reading.append(row);
    }
    const display = el("fieldset");
    display.append(el("legend", "Visuals and play"));
    root.append(reading, display);
    // A checkbox for each play setting.
    for (const [key, label] of [
      ["motion", "Allow motion"],
      ["help", "Show recreation hints"],
      ["contrast", "Plain game boards"]
    ]) {
      const l = el("label", label),
        input = el("input");
      input.type = "checkbox";
      input.checked = rec.access[key];
      /** Saves this setting and uses it now. */
      input.addEventListener("change", () => {
        rec = recreation.transition(rec, { type: "access", key, value: input.checked });
        savePlayAccess();
        applyPlayPreferences();
        if (mode !== "home") {
          render();
        }
        input.focus();
      });
      l.prepend(input);
      display.append(l);
    }
    /** Simple or full scenery. */
    const b = button(rec.access.density === "simple" ? "Show full scenery" : "Simplify scenery", () => {
      rec = recreation.transition(rec, { type: "access", key: "density", value: rec.access.density === "simple" ? "full" : "simple" });
      savePlayAccess();
      applyPlayPreferences();
      show();
      root.querySelector(".play-density-toggle").focus();
    });
    b.classList.add("play-density-toggle");
    display.append(b);
    const saves = el("fieldset");
    saves.append(
      el("legend", practiceSettings.DEVICE),
      /** Closes Settings and opens the backup screen. */
      button("Back up or move my data", () => {
        root.close();
        openBackup();
      }),
      /** Closes Settings and opens What is saved here. */
      button("What is saved here", () => {
        root.close();
        openSavedThings();
      }),
      /** Closes Settings and opens Use without internet. */
      button("Use without internet", () => {
        root.close();
        openOffline();
      })
    );
    if (practiceInstallPrompt)
      saves.append(
        /** Asks the browser to install the app, then shows Settings again. */
        button("Install PracticeWorld as an app", async () => {
          const prompt = practiceInstallPrompt;
          practiceInstallPrompt = null;
          prompt.prompt();
          await prompt.userChoice.catch(() => {});
          show();
        })
      );
    saves.append(el("p", "After your first visit, PracticeWorld also opens without internet.", "vs-note"));
    const looks = el("fieldset");
    looks.append(el("legend", "Look and feel"));
    const themeLabel = el("label", "Theme", "vs-field"),
      themeBox = el("select");
    themeBox.id = "practice-theme";
    // Each look, as a choice in the menu.
    for (const [key, name] of practiceDisplay.themes) {
      const o = el("option", name);
      o.value = key;
      themeBox.append(o);
    }
    themeBox.value = practiceDisplay.get().theme;
    themeBox.addEventListener("change", () => practiceDisplay.setTheme(themeBox.value));
    themeLabel.append(themeBox);
    looks.append(themeLabel);
    // A checkbox for each display setting.
    for (const [key, label] of practiceDisplay.toggles) {
      const row = el("label", label),
        box = el("input");
      box.type = "checkbox";
      box.checked = practiceDisplay.get().on.includes(key);
      box.onchange = () => practiceDisplay.setOption(key, box.checked);
      row.prepend(box);
      looks.append(row);
    }
    root.append(looks);
    // Settings added by individual features (Gus, sounds, celebrations, sky…), each under its own heading.
    for (const name of practiceSettings.order) {
      const items = practiceSettings.inGroup(name).filter(x => !(x.lockable && practiceDisplay.isLocked()));
      // Two groups start with settings of their own.
      const own = { [practiceSettings.DEVICE]: saves, [practiceSettings.READING]: reading }[name],
        fun = own || el("fieldset", undefined, "setting-group");
      if (!own) {
        if (!items.length) continue;
        fun.append(el("legend", name));
      }
      if (own !== reading) root.append(fun);
      // Each setting another part of the app added: a checkbox, a menu, or a button.
      for (const item of items) {
        if (item.type === "toggle") {
          const row = el("label", item.label),
            box = el("input");
          box.type = "checkbox";
          box.id = "setting-" + item.id;
          box.checked = !!item.get();
          box.onchange = () => item.set(box.checked);
          row.prepend(box);
          fun.append(row);
        } else if (item.type === "select") {
          const row = el("label", item.label, "vs-field"),
            box = el("select");
          box.id = "setting-" + item.id;
          // Each choice in the menu.
          for (const [v, l] of item.options) {
            const o = el("option", l);
            o.value = v;
            box.append(o);
          }
          box.value = item.get();
          box.onchange = () => item.set(box.value);
          row.append(box);
          fun.append(row);
        } else if (item.type === "action") {
          /** Closes Settings and does what the button says. */
          const b = button(item.label, () => {
            root.close();
            item.run();
          });
          b.dataset.setting = item.id;
          fun.append(b);
        }
      }
    }
    const setup = el("div", undefined, "setup-lock");
    const lockNote = el("p", undefined, "vs-note");
    lockNote.setAttribute("role", "status");
    if (practiceDisplay.isLocked()) {
      lockNote.textContent = "Setup is locked. Changing My day and other setup tools are hidden.";
      const unlock = button("Hold to unlock setup", () => {}, "setup-unlock");
      let timer = null;
      /** The lock opens only after holding the button for a while, so it isn't opened by accident. */
      const startHold = () => {
        if (timer) return;
        unlock.classList.add("is-holding");
        lockNote.textContent = "Keep holding…";
        /** After three seconds, unlocks the setup. */
        timer = setTimeout(() => {
          timer = null;
          practiceDisplay.setLocked(false);
          show();
          root.querySelector("h2")?.focus();
          announce("Setup unlocked.");
        }, 3000);
      };
      /** Let go too early: the lock stays shut. */
      const stopHold = () => {
        if (!timer) return;
        clearTimeout(timer);
        timer = null;
        unlock.classList.remove("is-holding");
        lockNote.textContent = "Hold the button for 3 seconds to unlock.";
      };
      unlock.addEventListener("pointerdown", startHold);
      unlock.addEventListener("pointerup", stopHold);
      unlock.addEventListener("pointerleave", stopHold);
      /** Space or Enter held down counts as holding. */
      unlock.addEventListener("keydown", e => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      });
      /** Letting go of Space or Enter stops the hold. */
      unlock.addEventListener("keyup", e => {
        if (e.key === " " || e.key === "Enter") stopHold();
      });
      setup.append(unlock, lockNote);
    } else {
      lockNote.textContent =
        "A supporter can lock setup so My day and other settings aren’t changed by accident. Unlock by holding a button for 3 seconds.";
      setup.append(
        /** Locks the setup. */
        button("Lock setup", () => {
          practiceDisplay.setLocked(true);
          show();
          root.querySelector(".setup-lock button")?.focus();
        }),
        lockNote
      );
    }
    // The lock ends the supporters' group, which it may have to itself.
    const title = "Supporters";
    let group = [...root.querySelectorAll("fieldset")].find(f => f.querySelector("legend")?.textContent === title);
    if (!group) {
      group = el("fieldset", undefined, "setting-group");
      group.append(el("legend", title));
      root.append(group);
    }
    group.append(setup);
    // One line for each group, so nobody has to scroll through every setting to find one. The first group starts open.
    for (const box of root.querySelectorAll(":scope>fieldset")) {
      const legend = box.querySelector("legend"),
        name = legend.textContent,
        fold = el("details", undefined, "setting-fold");
      fold.open = openGroups.has(name);
      fold.addEventListener("toggle", () => openGroups[fold.open ? "add" : "delete"](name));
      legend.classList.add("only-heard");
      box.before(fold);
      fold.append(el("summary", name), box);
    }
  }
}

/** A voluntary visual break. Leave the underlying activity and drafts intact. */
function openQuietSpace() {
  stopSpeech();
  globalThis.skillSound?.stop();
  stopRecreationTone();
  globalThis.soundFx?.stopAmbient();
  const room = dayWorkspace.open("Quiet space", { tools: false });
  room.classList.add("quiet-space");
  const art = worldSticker("calm");
  const message = el("p", "Take your time. Come back when you are ready.");
  const talk = button("Use the talk board", () => openTalkBoard());
  /** Hides the picture, or shows it again. */
  const plain = button("Hide picture", () => {
    art.toggleAttribute("hidden");
    plain.textContent = art.hasAttribute("hidden") ? "Show picture" : "Hide picture";
  });
  const leave = button("Return to activity", () => room.close(), "primary");
  room.append(art, message, leave, talk, plain);
  // The room is ready right away. Calm things to look at arrive a moment later (ui-quiet-space.js).
  practiceLoader
    .loadGroup("quiet")
    .then(() => {
      if (room.open) {
        art.remove();
        plain.remove();
        fillQuietSpace(room, leave);
      }
    })
    .catch(() => {});
}
