/** ui-profiles.js — The "Who's playing?" screen. Big picture buttons, no passwords. Switching is
 * blocked while the supporter setup lock is on or the demo is running. */
function openWhosPlaying() {
  const P = playerProfiles;
  let state;
  try {
    state = P.list(localStorage);
  } catch {
    announce("This browser is not saving right now, so players can't be switched.");
    return;
  }
  const dialog = dayWorkspace.open("Who's playing?", { tools: false });
  dialog.classList.add("whos-playing");
  const demo = demoIsOn();
  const locked = globalThis.practiceDisplay?.isLocked?.() === true;
  const note = el("p", undefined, "vs-note");
  note.setAttribute("role", "status");
  if (demo) note.textContent = "Leave the demo first to switch players.";
  else if (locked) note.textContent = "A supporter has locked switching. Unlock setup in Settings to switch.";
  else note.textContent = "Each player has their own day, stickers, avatar and settings on this device.";
  const grid = el("div", undefined, "player-grid");
  // A button for each player on this device. The one playing now is marked.
  for (const p of state.players) {
    const me = p.id === state.active;
    const b = button(
      "",
      /** Pressing the player playing now just closes. Another player starts the app again as them. */
      () => {
        if (me) {
          dialog.close();
          return;
        }
        try {
          if (P.switchTo(localStorage, p.id)) location.replace(location.pathname + location.search);
        } catch {
          announce("This browser is not saving right now.");
        }
      },
      "player-card" + (me ? " is-active" : "")
    );
    b.append(el("span", p.picture, "player-picture"), el("span", (p.name || "Player " + p.id.slice(1)) + (me ? " (playing now)" : "")));
    b.disabled = (demo || locked) && !me;
    grid.append(b);
  }
  dialog.append(note, grid);
  if (demo || locked) return;
  const add = el("details", undefined, "player-add");
  add.append(el("summary", "Add a player"));
  const name = el("input");
  name.id = "player-name";
  name.maxLength = 20;
  name.autocomplete = "off";
  const nameLabel = el("label", "Nickname (optional)", "vs-field");
  nameLabel.append(name);
  const pics = el("fieldset", undefined, "player-pictures");
  pics.append(el("legend", "Pick a picture"));
  /** A radio button for one profile picture. */
  P.pictures.forEach((pic, i) => {
    const l = el("label", undefined, "player-pic"),
      r = el("input");
    r.type = "radio";
    r.name = "player-picture";
    r.value = pic;
    r.checked = i === state.players.length % P.pictures.length;
    l.append(r, el("span", pic));
    r.setAttribute("aria-label", "Picture " + (i + 1));
    pics.append(l);
  });
  const save = button(
    "Add and switch to this player",
    /** Adds a player with this name and picture and starts the app again as them. */
    () => {
      try {
        const p = P.add(localStorage, { name: name.value, picture: pics.querySelector("input:checked")?.value });
        P.switchTo(localStorage, p.id);
        location.replace(location.pathname + location.search);
      } catch (e) {
        announce(e.message || "Could not add a player.");
      }
    },
    "vs-primary"
  );
  add.append(nameLabel, pics, save);
  if (state.players.length < P.MAX) dialog.append(add);
  if (state.players.length > 1) {
    const manage = el("details", undefined, "player-manage");
    manage.append(el("summary", "Remove a player"));
    // A Remove button for each other player.
    for (const p of state.players.filter(x => x.id !== state.active))
      manage.append(
        /** Asks first, then removes the player and what they saved. */
        button("Remove " + P.label(p) + " and their saves", () => {
          if (confirm("Remove " + P.label(p) + " and everything they saved on this device?")) {
            P.remove(localStorage, p.id);
            dialog.close();
            openWhosPlaying();
          }
        })
      );
    dialog.append(manage);
  }
}
/** A small "Playing: 🌻 Sam" chip on Home once there is more than one player. */
function playerChip() {
  let state;
  try {
    state = playerProfiles.list(localStorage);
  } catch {
    return null;
  }
  if (state.players.length < 2) return null;
  const me = state.players.find(p => p.id === state.active);
  const chip = button("Playing: " + playerProfiles.label(me), openWhosPlaying, "player-chip");
  chip.dataset.secondaryScan = "true";
  const box = el("div", undefined, "player-chip-row");
  box.dataset.catalog = "player-chip";
  box.append(chip);
  return box;
}
practiceSettings.register({ id: "players", label: "Who's playing?", type: "action", run: openWhosPlaying });
