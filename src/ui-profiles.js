/**
 * ui-profiles.js — The "Who's playing?" window. Big picture buttons, no passwords. What was open before is covered and stays quiet
 * (item 941), a switch says what would close (943), and a guest can play without leaving anything behind (944). Switching is blocked
 * while the supporter setup lock is on or the demo is running.
 */
const startAgain = () => location.replace(location.pathname + location.search);

/** What is open right now and would close without being saved. It looks at what is there, never at the words in it. */
function whatWouldClose(picker) {
  const outside = selector => [...document.querySelectorAll(selector)].filter(n => !picker.contains(n));
  return profileTools.wouldClose({
    activity: outside("dialog[open]").length > 0 || !["home", "my-day", "my-tools"].includes(mode),
    typed: outside("textarea,input:not([type=checkbox],[type=radio],[type=range],[type=file])").some(
      box => box.dataset.typed === "" && box.value
    ),
    talk: Boolean(typed || [tokens, customWords, sharedDraft].some(words => words.length)),
    camera: outside("video").some(v => v.srcObject)
  });
}

/** Deletes interview recordings a guest made. Looked for at the start of a visit, too, in case the last one ended without internet. */
async function dropGuestRecordings() {
  // Nothing to load when nobody ever recorded here. A browser that can't tell gets the longer way.
  const stores = await globalThis.indexedDB?.databases?.();
  if (!globalThis.indexedDB || (stores && !stores.some(d => d.name === "practiceworld-interview"))) return;
  await practiceLoader.loadGroup("interview");
  // Each recording made during a visit.
  for (const clip of await interviewClips.list()) if (clip.owner === playerProfiles.guest.id) await interviewClips.remove(clip.id);
}
/** Deletes the pictures and videos a guest added. The list of them is gone with the visit, so this comes first. */
async function dropGuestFiles() {
  // Each photo the guest added.
  for (const id of Object.values(photoStore.loadMap())) await photoStore.remove(id).catch(() => {});
  if (localStorage.getItem("practiceworld.videos.v1")) {
    await practiceLoader.loadGroup("stepVideo");
    // Each video the guest added to a step.
    for (const slot of Object.keys(videoStore.loadMap())) await videoStore.detach(slot);
  }
  await dropGuestRecordings();
}
/** Ends the visit and starts again as the player, or as someone else when `next` says who. */
async function endGuestVisit(next) {
  // A file that can't be deleted must not keep the visit going.
  await dropGuestFiles().catch(() => {});
  try {
    profileTools.endVisit(localStorage);
    if (next) playerProfiles.switchTo(localStorage, next);
  } catch {
    announce("This browser is not saving right now.");
    return;
  }
  startAgain();
}

function openWhosPlaying(first) {
  const P = playerProfiles,
    T = profileTools;
  let state, guest;
  try {
    state = P.list(localStorage);
    guest = P.visiting(localStorage);
  } catch {
    announce("This browser is not saving right now, so players can't be switched.");
    return;
  }
  const dialog = dayWorkspace.open("Who's playing?", { tools: false }),
    here = state.players.find(p => p.id === state.active),
    demo = demoIsOn(),
    locked = globalThis.practiceDisplay?.isLocked?.() === true,
    note = el("p", undefined, "vs-note"),
    page = el("div");
  dialog.classList.add("whos-playing");
  note.setAttribute("role", "status");
  // The next person sees and hears nothing of what was open. Going back is quiet, too: Listen starts again when someone presses it.
  practiceAudio.silence();
  soundFx.stopAmbient();
  dialog.addEventListener("close", () => soundFx.hush(false), { once: true });
  /** The hidden part of a name says which picture it is, because two players can have the same name. */
  const picture = p => {
    const pic = el("span", p.picture, "player-picture");
    pic.setAttribute("aria-hidden", "true");
    return pic;
  };
  /** Runs a change, unless someone else is playing by now or the browser isn't saving. */
  const change = run => () => {
    if (playerChanged()) return;
    try {
      run();
    } catch (error) {
      note.textContent =
        error?.name === "Error" && error.message ? error.message : "This browser is not saving right now. Nothing changed.";
      page.before(note);
    }
  };
  /**
   * One question about one player: the picture and the name, what will happen, Yes, and Go back.
   * @param {{who: object, title: string, about?: string, lines?: string[], yes: string, run: () => void, from?: string}} q
   */
  function ask({ who, title, about, lines = [], yes, run, from }) {
    const h = el("h3", title),
      list = el("ul", undefined, "player-would-close"),
      row = el("div", undefined, "day-actions");
    h.tabIndex = -1;
    // What would close, one kind on each line.
    for (const line of lines) list.append(el("li", line));
    row.append(
      button(yes, change(run), "vs-primary"),
      button("Go back", () => choose(from))
    );
    page.replaceChildren(picture(who), h, ...(about ? [el("p", about)] : []), ...(lines.length ? [list] : []), row);
    page.classList.add("player-ask");
    h.focus();
  }
  /** Starts the app as another player. When something is open that isn't saved, the question comes first (943). */
  function goTo(p) {
    const name = T.plainName(state.players, p),
      run = () => (guest ? endGuestVisit(p.id === state.active ? null : p.id) : P.switchTo(localStorage, p.id) && startAgain()),
      lines = whatWouldClose(dialog);
    if (guest)
      ask({
        who: p,
        title: "End the visit and play as " + name + "?",
        about: "What the guest made and saved will be gone.",
        yes: "Play as " + name,
        run,
        from: p.id
      });
    else if (lines.length)
      ask({
        who: p,
        title: "Play as " + name + "?",
        about: "This would close, and it isn’t saved:",
        lines,
        yes: "Play as " + name,
        run,
        from: p.id
      });
    else change(run)();
  }
  /** One big button with a picture and a name. */
  function card(p, words, run, now = false) {
    const b = button("", run, "player-card" + (now ? " is-active" : ""));
    b.append(picture(p), el("span", words + (now ? " (playing now)" : "")));
    if (p !== P.guest) b.setAttribute("aria-label", words + (now ? " (playing now)" : "") + ", " + P.pictureName(p).toLowerCase());
    b.dataset.player = p.id;
    b.disabled = (demo || locked) && !now;
    return b;
  }
  /** A box for a name and twelve pictures to pick from. Used for a new player and for changing one. */
  function form(id, name, chosen, others) {
    const box = el("input"),
      label = el("label", "Nickname (optional)", "vs-field"),
      pics = el("fieldset", undefined, "player-pictures");
    box.id = id;
    box.maxLength = 20;
    box.autocomplete = "off";
    box.value = name;
    label.append(box);
    pics.append(el("legend", "Pick a picture"));
    // A radio button for each picture. One that is taken says by whom.
    for (const pic of P.pictures) {
      const l = el("label", undefined, "player-pic"),
        r = el("input"),
        has = others.find(p => p.picture === pic);
      r.type = "radio";
      r.name = id + "-picture";
      r.value = pic;
      r.checked = pic === chosen;
      r.setAttribute("aria-label", P.pictureName({ picture: pic }) + (has ? ", " + T.plainName(state.players, has) + " has it" : ""));
      l.append(r, el("span", pic));
      pics.append(l);
    }
    return { parts: [label, pics], read: () => ({ name: box.value, picture: pics.querySelector("input:checked")?.value }) };
  }
  const SAME = "Another player has that name and that picture. Pick another picture, so you can tell them apart.";
  /** The players as pictures, a guest, and three parts to open. `back` is the player whose button gets the focus again. */
  function choose(back) {
    state = P.list(localStorage);
    page.classList.remove("player-ask");
    const grid = el("div", undefined, "player-grid");
    note.textContent = demo
      ? "Leave the demo first to switch players."
      : locked
        ? "A supporter has locked switching. Unlock setup in Settings to switch."
        : guest
          ? "A guest is playing. Pick a player to end the visit."
          : "Each player has their own things on this device. What was open before is covered.";
    if (guest) grid.append(card(P.guest, "Guest", () => dialog.close(), true));
    // A button for each player on this device. The one playing now goes back to where they were.
    for (const p of state.players) {
      const now = !guest && p.id === state.active;
      grid.append(card(p, T.plainName(state.players, p), () => (now ? dialog.close() : goTo(p)), now));
    }
    if (!guest)
      grid.append(
        card(P.guest, "A guest, just for now", () =>
          ask({
            who: P.guest,
            title: "Start a guest visit?",
            about:
              "A guest starts with nothing saved. When the visit ends, what the guest did is gone, and " +
              T.plainName(state.players, here) +
              " has everything back as it is now.",
            lines: whatWouldClose(dialog).map(line => line + " (this closes now)"),
            yes: "Start the visit",
            /** Clears what an older visit left behind, then starts this one. */
            run: () =>
              dropGuestRecordings()
                .catch(() => {})
                .then(change(() => T.startVisit(localStorage) && startAgain())),
            from: P.guest.id
          })
        )
      );
    page.replaceChildren(note, grid);
    if (back) (grid.querySelector('[data-player="' + back + '"]') || grid.firstChild).focus();
    if (demo || locked || guest) return;
    if (state.players.length < P.MAX) page.append(addPart());
    page.append(changePart());
    if (state.players.length > 1) page.append(removePart());
  }
  /** Add a player: a name and a picture, then the app starts as them. */
  function addPart() {
    const part = el("details", undefined, "player-add setting-fold"),
      say = el("p", undefined, "form-error"),
      f = form("player-name", "", T.freePicture(state.players), state.players);
    say.setAttribute("role", "status");
    part.append(
      el("summary", "Add a player"),
      ...f.parts,
      say,
      button(
        "Add and switch to this player",
        change(() => {
          const who = { id: "p0", name: P.cleanName(f.read().name), picture: f.read().picture };
          if (who.name && T.twin(state.players, who)) {
            say.textContent = SAME;
            return;
          }
          /** Adds the player and starts as them. */
          const go = () => {
              P.switchTo(localStorage, P.add(localStorage, who).id);
              startAgain();
            },
            lines = whatWouldClose(dialog);
          if (!lines.length) return go();
          ask({
            who,
            title: "Add " + (who.name || "this player") + " and switch?",
            about: "This would close, and it isn’t saved:",
            lines,
            yes: "Add and switch",
            run: go
          });
        }),
        "vs-primary"
      )
    );
    return part;
  }
  /** Change a name or a picture, so two players don't look the same (942). Their things stay as they are. */
  function changePart() {
    const part = el("details", undefined, "player-change setting-fold"),
      spot = el("div");
    part.append(el("summary", "Change a name or picture"), spot);
    /** The form for one player, with whose it is above it. */
    const show = p => {
      const say = el("p", undefined, "form-error"),
        head = el("p", "Changing " + P.label(p), "player-tag"),
        f = form(
          "player-edit",
          p.name,
          p.picture,
          state.players.filter(x => x.id !== p.id)
        ),
        pick = el("div", undefined, "day-actions");
      say.setAttribute("role", "status");
      // One small button for each player, to pick whose name or picture to change.
      if (state.players.length > 1)
        for (const x of state.players) {
          const b = button(P.label(x), () => show(x) || spot.querySelector('[aria-pressed="true"]').focus());
          b.setAttribute("aria-pressed", String(x.id === p.id));
          pick.append(b);
        }
      spot.replaceChildren(
        pick,
        head,
        ...f.parts,
        say,
        button(
          "Keep this name and picture",
          change(() => {
            if (!T.edit(localStorage, p.id, f.read())) {
              say.textContent = SAME;
              return;
            }
            choose(p.id);
            announce("Changed. Everything they saved is still theirs.");
          })
        )
      );
    };
    show(here);
    return part;
  }
  /** Remove a player. The question shows the picture and the name again before anything goes. */
  function removePart() {
    const part = el("details", undefined, "player-manage setting-fold");
    part.append(el("summary", "Remove a player"));
    // A Remove button for each other player.
    for (const p of state.players.filter(x => x.id !== state.active)) {
      const name = T.plainName(state.players, p);
      part.append(
        button("Remove " + P.label(p) + " and their saves", () =>
          ask({
            who: p,
            title: "Remove " + name + "?",
            about: "Everything " + name + " saved on this device goes too. This can’t be undone.",
            yes: "Yes, delete " + name,
            run: () => {
              P.remove(localStorage, p.id);
              choose(state.active);
              announce(name + " is removed.");
            },
            from: p.id
          })
        )
      );
    }
    return part;
  }
  dialog.append(page);
  choose();
  if (first === "end" && guest) goTo(here);
}
/** The question that ends a guest visit, straight from Home. */
function openEndVisit() {
  openWhosPlaying("end");
}

/** Another tab changed the player. This one is covered, so nothing more is saved in the wrong place. */
function openPlayerChanged() {
  if (document.querySelector("dialog.player-changed")) return;
  stopSpeech();
  soundFx.stopAmbient();
  const dialog = dayWorkspace.open("Someone else is playing now", { tools: false }),
    now = playerProfiles.active(localStorage),
    pic = el("span", now.picture, "player-picture");
  pic.setAttribute("aria-hidden", "true");
  dialog.classList.add("whos-playing", "player-changed");
  dialog.append(
    pic,
    el("p", "This device changed to " + playerProfiles.label(now) + " in another tab. Nothing was changed here."),
    button("Start again here", startAgain, "vs-primary")
  );
  // Every way of closing it starts again, because what is under it belongs to someone else.
  dialog.addEventListener("close", startAgain, { once: true });
}
