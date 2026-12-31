/** ui-main-street.js — The Main Street screen and each place's own screen. */
function openMainStreet() {
  const dialog = dayWorkspace.open("Main Street");
  dialog.classList.add("lessons", "main-street");
  dialog.addEventListener("close", stopSpeech, { once: true });
  /** Buttons to walk down the street or open the map. */
  dialog.append(
    el("p", "Fourteen places in town. Pick one to visit, or walk there.", "vs-note"),
    (() => {
      const row = el("div", undefined, "day-actions");
      row.append(
        /** Closes this and walks down the street. */
        button("Walk down the street", () => {
          dialog.close();
          openStreet();
        }),
        /** Closes this and opens the town map. */
        button("Town map", () => {
          dialog.close();
          openTownMap();
        })
      );
      return row;
    })()
  );
  const grid = el("div", undefined, "main-street-grid");
  // A button for each place in town.
  for (const place of townPlaces.places) {
    const b = button(
      "",
      /** Closes this and opens the place. */
      () => {
        dialog.close();
        openTownPlace(place.id);
      },
      "main-street-place"
    );
    b.dataset.place = place.id;
    b.append(sceneWithPeople(place.setting, "practice-thumbnail", place.cast.slice(0, 1)), el("span", place.title));
    grid.append(b);
  }
  dialog.append(grid);
}
/** Opens one town place: its scene, a line remembered from an earlier story, who is here, Gus’s tip and ways to practice. */
function openTownPlace(id) {
  const place = townPlaces.find(id);
  if (!place) return;
  const dialog = dayWorkspace.open(place.title, { poster: "main-street" });
  dialog.classList.add("lessons", "town-place");
  dialog.dataset.place = place.id;
  dialog.addEventListener(
    "close",
    /** Leaving a place stops reading aloud and its background sounds. */
    () => {
      stopSpeech();
      soundFx.stopAmbient();
    },
    { once: true }
  );
  // Plays only if Gentle sounds is turned on in Settings.
  soundFx.ambient(place.id, { recipe: placeSounds.recipe(place.id) });
  const page = el("div");
  dialog.append(page);
  // After the window opens, so a new sticker shows on it and not behind it.
  globalThis.practiceEvents?.emit("place-visited", { id: place.id });
  /** The place’s front page, drawn again when coming back from one of its stories. */
  function home() {
    const { scene, words } = storySpread(page);
    scene.append(sceneWithPeople(place.setting, "role-scene", place.cast), photoPack.figure(place.setting));
    if (place.note) scene.append(el("p", place.note, "place-note"));
    const seen = practiceSettings.flag(townMemory.FLAG, true).get() && townMemory.says(place.id, storyEndings.load());
    if (seen) {
      const line = el("p", undefined, "place-memory");
      line.append(el("strong", seen.who + " remembers you: "), "“" + seen.text + "”");
      scene.append(line);
    }
    scene.append(el("p", "In this room: " + place.cast.join(" and ") + ".", "vs-note"), el("p", "Gus says: " + place.tip, "place-tip"));
    const stories = jobCommunity.stories.filter(s => s.group === place.id);
    const list = el("div", undefined, "lesson-choices");
    // A button for each story at this place.
    for (const s of stories)
      list.append(
        button(
          s.title,
          /** Starts one of the place's stories. */
          () =>
            storyPacks.start(
              s.id,
              /** Plays the story here, if the page is still open. */
              story =>
                page.isConnected &&
                storyPlayer(page, story, {
                  authored: true,
                  back: { label: "Back to " + place.title, fn: home },
                  onEnd: () => globalThis.practiceEvents?.emit("story-ended", { id: s.id, group: s.group })
                })
            ),
          "lesson-entry"
        )
      );
    storyPacks.warm(place.id);
    if (id === "rides") words.append(button("Book a practice ride", () => openRideBooking(), "vs-primary"));
    words.append(el("h3", "Practice here"), list);
    if (place.routine) {
      const a = dayKit.find(place.routine);
      words.append(
        button(
          "Add “" + a.label + "” to My day",
          /** Adds the place's routine to My day. */
          () => {
            dayWorkspace.addToDay(a.id);
            announce(a.label + " is on your day.");
          },
          "place-routine"
        )
      );
    }
    words.append(
      /** Back to Main Street. */
      button("Back to Main Street", () => {
        dialog.close();
        openMainStreet();
      })
    );
  }
  home();
}
