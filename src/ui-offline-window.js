/**
 * ui-offline-window.js — The window "Use without internet": what is saved, checking or saving one activity first, how much a download
 * needs, and the recorded voices (roadmap items 95, 961 to 965, 979 and 980). It works without internet, too.
 */
function openOffline() {
  const O = practiceOffline,
    K = offlineKit,
    H = offlineHelp,
    dialog = dayWorkspace.open("Use without internet", { tools: false });
  dialog.classList.add("offline-tools");
  const words = {
    ready: "Saved on this device. Every activity opens without internet.",
    saving: "Saving a copy on this device now. You can keep playing. Until it is done, some activities need internet.",
    waiting: "Saving starts a few seconds after PracticeWorld opens.",
    partly: "Home, My day and the talk board open without internet. Some activities aren't saved yet, so they need it.",
    off: "This browser can't save a copy, so PracticeWorld needs internet here."
  };
  const about = el("p"),
    bar = el("progress"),
    gone = el("p", undefined, "offline-gone"),
    ask = el("div", undefined, "offline-ask"),
    rest = button("Save every activity now", () => withRoom({}, () => O.saveExtras(true), ask), "vs-primary");
  about.setAttribute("role", "status");
  bar.max = 1;
  bar.setAttribute("aria-label", "Saving every activity");
  /** What is true right now. It changes while the window is open. */
  const tell = async () => {
    const state = O.state(),
      far = O.far();
    about.textContent =
      words[state] + (state === "partly" && O.full() ? " This device is almost full, so saving didn’t start by itself." : "");
    bar.hidden = state !== "saving" || !far;
    if (far) {
      bar.value = far.total ? far.saved / far.total : 0;
      bar.textContent = far.saved + " of " + far.total;
    }
    rest.hidden = state !== "partly" || navigator.onLine === false;
    if (state === "saving" || !O.supported) {
      gone.textContent = "";
      return;
    }
    // Look at what is really there. The browser can take files away when it is short of room (980).
    const { missing } = await O.ask("status").catch(() => ({ missing: null }));
    const names = missing?.length ? K.affected(missing, practiceDoors.tiles, H.filesOf).map(a => a.label) : [];
    gone.textContent = names.length ? "Not complete: " + K.some(names) + "." : "";
    if (missing?.length && state === "ready") {
      about.textContent =
        "Most of PracticeWorld is saved. " + (missing.length === 1 ? "1 file is" : missing.length + " files are") + " gone.";
      rest.hidden = navigator.onLine === false;
    }
    rest.textContent = missing?.length ? "Save what is missing" : "Save every activity now";
  };
  dialog.append(el("h3", "Activities"), about, bar, gone, rest, ask);
  tell();
  // Hear about the internet coming and going while this is open.
  for (const type of ["practice-offline", "online", "offline"]) addEventListener(type, tell);
  /** Stop listening once the window closes. */
  dialog.addEventListener("close", () => {
    // Each event this window listened for.
    for (const type of ["practice-offline", "online", "offline"]) removeEventListener(type, tell);
  });
  if (!O.supported) return;
  // Another tab may be saving already. This one then shows how far it is, and closing either tab doesn't stop it (979).

  /**
   * Starts a download at once when there is room. When there isn't, or the browser doesn't say, it tells how much it is and asks (964).
   * @param {{of?: string, paths?: string[]}} what What to download. @param {() => any} go Starts it. @param {Element} spot Where to ask.
   */
  async function withRoom(what, go, spot) {
    const need = await O.ask("size", null, what).catch(() => null),
      left = await O.room(),
      fits = K.fits(need, left);
    spot.replaceChildren();
    if (fits === "yes") return go();
    /** Starts it after all, or something smaller. */
    const start = run => () => {
        spot.replaceChildren();
        run();
      },
      row = el("div", undefined, "day-actions");
    if (fits === "unknown") row.append(button("Save it anyway", start(go), "vs-primary"));
    if (!what.paths && !what.of) row.append(button("Only the four I use most", start(saveMostUsed)));
    row.append(
      button(
        "Cancel",
        start(() => rest.focus())
      )
    );
    spot.append(
      el(
        "p",
        (need === null ? "The browser doesn’t say how much this is" : "This needs about " + K.size(need)) +
          (left === null ? ", and it doesn’t say how much room is left." : ", and about " + K.size(left) + " is left on this device.")
      ),
      row
    );
    row.querySelector("button").focus();
    return undefined;
  }

  /* ---- One activity (961 and 962) ---- */
  const one = el("div", undefined, "offline-one"),
    answer = el("p"),
    act = el("div", undefined, "day-actions");
  answer.setAttribute("role", "status");
  const tiles = playCorner.tiles.filter(tile => H.filesOf(tile.id).length),
    most = mostUsed.order(tiles, tile => myUse.of(tile.id, "home")).slice(0, 4),
    all = el("select"),
    label = el("label", "Another activity", "vs-field");
  /** Saves the files of some activities before everything else, and says when they can be used. */
  async function saveSome(chosen, name) {
    const paths = [...new Set(chosen.flatMap(tile => H.filesOf(tile.id)))];
    act.replaceChildren();
    answer.textContent = "Saving " + name + "…";
    let done = null;
    try {
      done = await O.ask("some", now => (answer.textContent = "Saving " + name + ": " + now.saved + " of " + now.total + " files."), {
        paths
      });
    } catch {
      /* told below */
    }
    const lacks = await H.lacking(paths);
    answer.textContent = !lacks.length
      ? name + ": ready to use without internet. The rest can still be saving."
      : "Some of it didn’t arrive. What did is kept, so trying again is quicker.";
    if (lacks.length || !done) act.append(button("Try again", () => saveSome(chosen, name)));
    tell();
  }
  /** The four activities someone uses most, or the first four of the menu. */
  const saveMostUsed = () => saveSome(most, "Your four activities");
  /** Says whether one activity can be used, and offers to save it first. */
  async function check(tile) {
    const files = H.filesOf(tile.id),
      state = K.standing(files, await H.lacking(files)),
      online = navigator.onLine !== false;
    answer.textContent = K.words(tile.label, state, online);
    act.replaceChildren();
    if (state === "ready")
      act.append(
        button("Open it", () => {
          dialog.close();
          tile.open();
        })
      );
    else if (online)
      act.append(button("Save it first", () => withRoom({ paths: files }, () => saveSome([tile], tile.label), act), "vs-primary"));
  }
  const row = el("div", undefined, "find-picks offline-most");
  // The pictures someone uses most.
  for (const tile of most) {
    const b = button("", () => check(tile), "find-pick");
    b.append(pictureTiles.figure(tile.id), el("span", tile.label));
    row.append(b);
  }
  all.append(
    new Option("Pick one", ""),
    ...[...tiles].sort((a, b) => a.label.localeCompare(b.label)).map(tile => new Option(tile.label, tile.id))
  );
  all.addEventListener("change", () => {
    const tile = tiles.find(t => t.id === all.value);
    if (tile) check(tile);
  });
  label.append(all);
  one.append(el("h3", "Check one activity"), row, label, answer, act);

  /* ---- Recorded voices (965) ---- */
  const status = el("p", "Checking…"),
    progress = el("progress"),
    voiceAsk = el("div", undefined, "offline-ask"),
    actions = el("div", undefined, "vs-actions");
  status.setAttribute("role", "status");
  progress.hidden = true;
  progress.max = 1;
  progress.setAttribute("aria-label", "Voice download");
  dialog.append(
    one,
    el("h3", "Recorded voices"),
    el("p", "Recorded voices are about 4 MB. Without them, your device's own voice reads the words.", "vs-note"),
    status,
    progress,
    voiceAsk,
    actions
  );
  const get = button("Download voices for offline", () => withRoom({ of: "voices" }, download, voiceAsk), "vs-primary"),
    /** Deletes the saved voices, and says what still reads the words. */
    drop = button("Remove saved voices", async () => {
      await O.ask("remove-voices");
      await voices();
      const own = globalThis.speechSynthesis?.getVoices?.().length;
      status.textContent =
        "Voices are not saved yet. With internet, the recorded voices still play. Without it, " +
        (own ? "your device’s own voice reads the words." : "you can read the words on the screen.") +
        " Your own recordings, and everything you saved, are still here.";
      get.focus();
    });
  /** Says whether the voices are saved on this device, and which buttons make sense now. */
  async function voices() {
    const { voices: n } = await O.ask("status"),
      whole = n >= practiceLoader.lazy.dialogue.length;
    status.textContent = whole ? "Voices are saved on this device." : "Voices are not saved yet.";
    actions.replaceChildren(...(whole ? [drop] : [get]));
  }
  /** Downloads the recorded voices for offline use, with a progress bar and a message when it is done or fails. */
  async function download() {
    get.disabled = true;
    progress.hidden = false;
    progress.value = 0;
    status.textContent = "Downloading voices…";
    let ok = false;
    try {
      // Ask for every voice; the bar moves as each is saved. It worked if none failed.
      ok = !(
        await O.ask("voices", now => {
          progress.value = (now.saved + now.failed) / now.total;
        })
      ).failed;
    } catch {
      /* told below */
    }
    get.disabled = false;
    progress.hidden = true;
    if (ok) {
      await voices();
      drop.focus();
    } else status.textContent = "Some voices did not download. What arrived is kept. Check your internet, then try again.";
  }
  /** If the check fails, says so. */
  voices().catch(() => {
    status.textContent = "Voices can't be checked right now.";
  });
}
