/**
 * ui-downtown.js — Illustrated downtown and recreation center. Interpolation is optional and follows committed movement; entrances select playable interiors.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Accessible downtown: native controls drive the authoritative path; SVG is decorative.
function downtownArt() {
  // Each building's sign and window match its name, so "Café" is under the cup.
  const svg = placeArt.draw("street", "downtown-art", undefined, { shops: downtown.buildings.map(b => b.id) });
  svg.setAttribute("viewBox", "0 36 720 270");
  return svg;
}
function openDowntown() {
  mode = "downtown";
  render();
  focusTitle();
}
function openCenter() {
  mode = "center";
  render();
  focusTitle();
}
/** A street to walk along, with doors to go into. */
function renderDowntown() {
  const p = panel("Walkable downtown"),
    /** One move. The picture slides to the new place unless movement is off. */
    act = (type, extra = {}) => {
      const moving = type === "step" || type === "approach",
        previous = townWalk.x;
      const old = moving ? screen.querySelector(".downtown-step[aria-current] .character-illustration")?.getBoundingClientRect() : null;
      const active = document.activeElement?.textContent;
      townWalk = downtown.transition(townWalk, { type, ...extra });
      render();
      const control = moving ? [...screen.querySelectorAll("button")].find(b => b.textContent === active && !b.disabled) : null;
      if (control) control.focus();
      else focusTitle();
      if (old && previous !== townWalk.x && !reduceMotion && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const avatar = screen.querySelector(".downtown-step[aria-current] .character-illustration"),
          next = avatar?.getBoundingClientRect();
        if (next && avatar.animate)
          avatar.animate(
            [{ transform: "translate(" + (old.left - next.left) + "px," + (old.top - next.top) + "px)" }, { transform: "translate(0,0)" }],
            { duration: Math.min(750, Math.abs(previous - townWalk.x) * 125 + 100), easing: "ease-in-out" }
          );
      }
    },
    /** Back to the town map. */
    back = () => {
      townWalk = downtown.transition(townWalk, { type: "resume" });
      mode = "explore";
      render();
      focusTitle();
    };
  if (townWalk.paused) {
    p.append(
      el("p", "Take as much time as you need."),
      button("Resume downtown", () => act("resume"), "primary"),
      button("Return to town map", back)
    );
    return;
  }
  const scene = el("section", undefined, "downtown-scene");
  scene.append(downtownArt());
  const entrances = el("div", undefined, "downtown-entrances");
  for (const b of downtown.buildings) {
    const approach = button("Walk to " + b.label, () => act("approach", { id: b.id }));
    approach.dataset.scan = "true";
    approach.setAttribute("aria-pressed", String(downtown.near(townWalk, b.id)));
    entrances.append(approach);
  }
  const track = el("div", undefined, "downtown-track");
  track.setAttribute("role", "img");
  track.setAttribute("aria-label", "Downtown walking path");
  for (let i = 0; i < 9; i++) {
    const cell = el("div", undefined, "downtown-step");
    if (i === townWalk.x) {
      cell.append(characterIllustration("Player", "waiting", personal.outfit));
      cell.setAttribute("aria-current", "location");
    } else cell.append(el("span", "·"));
    track.append(cell);
  }
  scene.append(track, entrances);
  const near = downtown.buildings.find(b => b.x === townWalk.x);
  p.append(scene, el("p", near ? "You are near " + near.label + "." : "You are on the footpath, position " + (townWalk.x + 1) + " of 9."));
  const board = el("div", undefined, "grid");
  /** One more button under the street. */
  const add = (label, fn) => {
    const b = button(label, fn, "primary");
    b.dataset.scan = "true";
    board.append(b);
    return b;
  };
  add("Walk left", () => act("step", { delta: -1 })).disabled = townWalk.x === 0;
  add("Walk right", () => act("step", { delta: 1 })).disabled = townWalk.x === 8;
  for (const b of downtown.buildings) {
    if (downtown.near(townWalk, b.id))
      add("Enter " + b.label, () => {
        townWalk = downtown.transition(townWalk, { type: "enter", id: b.id });
        if (b.id === "center") {
          openCenter();
          return;
        }
        downtownReturn = true;
        if (b.id === "home") openPersonal("apartment");
        else if (b.id === "bus") openRecreation("transit");
        else openLeisure(b.id);
      });
  }
  if (townWalk.x === 4) {
    const social = el("section", undefined, "downtown-social");
    social.append(characterIllustration("Morgan", "waiting"), el("p", "Morgan: Would you like to visit the music studio together?"));
    if (townWalk.invitation)
      social.append(
        el(
          "p",
          {
            join: "Morgan: Great, we can visit whenever you want.",
            watch: "Morgan: Watching is fine.",
            decline: "Morgan: Of course. See you around."
          }[townWalk.invitation]
        )
      );
    for (const [id, label] of [
      ["join", "Join Morgan"],
      ["watch", "Watch first"],
      ["decline", "Decline invitation"]
    ]) {
      const b = button(label, () => act("invite", { id }));
      b.setAttribute("aria-pressed", String(townWalk.invitation === id));
      b.dataset.scan = "true";
      social.append(b);
    }
    if (townWalk.invitation === "join")
      social.append(
        button("Visit music studio", () => {
          downtownReturn = true;
          openRecreation("music");
        })
      );
    p.append(social);
  }
  p.append(
    board,
    ...manualScanControls(p),
    button("Take a break", () => act("pause")),
    button("Return to town map", back),
    guidance("Choose any place, or walk one step at a time. Invitations are optional.")
  );
}
/** The recreation center and its rooms. */
function renderCenter() {
  const p = panel("Recreation center");
  if (centerPaused) {
    p.append(
      el("p", "Take as much time as you need."),
      button("Resume center", () => {
        centerPaused = false;
        render();
        focusTitle();
      }),
      button("Return to town map", () => {
        centerPaused = false;
        mode = "explore";
        render();
        focusTitle();
      })
    );
    return;
  }
  p.append(gameStage("centerhall", ["Dana", "Player"]), el("p", "Choose a hobby. You can leave at any time."));
  const board = el("div", undefined, "grid visual-launcher picture-row");
  for (const [id, title, kind] of [
    ["bowling", "Go bowling", "personal"],
    ["golf", "Miniature golf", "rec"],
    ["studio", "Make a mosaic", "personal"],
    ["music", "Write a melody", "rec"],
    ["gallery", "Artwork gallery", "rec"],
    ["photo", "Photography walk", "rec"],
    ["pets", "My pet", "personal"]
  ]) {
    const b = button(
      title,
      () => {
        // These hobbies are windows, so the center stays where it is.
        if (id === "bowling") return openBowling();
        if (id === "golf") return openMiniGolf();
        if (id === "photo") return openPhotographyWalk();
        if (id === "pets") return openMyPet();
        if (id === "studio") return openMosaic();
        centerReturn = true;
        if (kind === "personal") openPersonal(id);
        else openRecreation(id);
      },
      "primary visual-mode"
    );
    pictureTiles.dress(b, id === "bowling" ? "lane" : id);
    b.dataset.scan = "true";
    board.append(b);
  }
  p.append(
    board,
    ...manualScanControls(board),
    button("Take a break", () => {
      centerPaused = true;
      render();
      focusTitle();
    }),
    button("Return to downtown", () => {
      mode = "downtown";
      render();
      focusTitle();
    }),
    button("Return to town map", () => {
      mode = "explore";
      render();
      focusTitle();
    })
  );
}

/** A small drawing of a piece of furniture. */
function furnitureArt(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 100 90");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("furniture-art");
  const pieces = {
    plant:
      '<path d="M49 57V20M49 42Q15 43 16 15Q45 12 49 42M49 34Q80 36 83 9Q54 8 49 34" stroke="#47765c" stroke-width="4" fill="#8db18a"/><path d="M29 55H72L65 83H36Z" fill="#b98260" stroke="#805944" stroke-width="2"/>',
    art: '<rect x="9" y="9" width="82" height="71" rx="3" fill="#f1e5cc" stroke="#8b6c51" stroke-width="5"/><circle cx="68" cy="27" r="10" fill="#e7b76c"/><path d="M16 71L43 34L66 58L84 44V72Z" fill="#73978a"/>',
    lamp: '<path d="M50 35V80M29 82H71" stroke="#695c50" stroke-width="5" stroke-linecap="round"/><path d="M30 11H70L83 43H17Z" fill="#e7c179" stroke="#8c7149" stroke-width="2"/>',
    poster:
      '<rect x="20" y="8" width="60" height="74" rx="3" fill="#fff3c4" stroke="#6d4232" stroke-width="3"/><circle cx="50" cy="34" r="14" fill="#7fc4c9"/><path d="M28 70Q50 48 72 70Z" fill="#5c9a5a"/>',
    lights:
      '<path d="M4 24Q50 52 96 24" fill="none" stroke="#4b5565" stroke-width="2"/><circle cx="18" cy="34" r="5" fill="#ffd65a"/><circle cx="34" cy="40" r="5" fill="#ff9fb2"/><circle cx="50" cy="42" r="5" fill="#9fe0ff"/><circle cx="66" cy="40" r="5" fill="#b6f0a8"/><circle cx="82" cy="34" r="5" fill="#ffd65a"/>',
    shelf:
      '<rect x="18" y="6" width="64" height="80" rx="3" fill="#a86f4c" stroke="#6d4232" stroke-width="3"/><path d="M20 32H80M20 58H80" stroke="#6d4232" stroke-width="3"/><path d="M26 30V14h6v16M34 30V16h5v14M42 30V12h7v18M28 56V40h6v16M37 56V42h8v14M60 56V38h6v18" fill="#e9b949" stroke="#6d4232" stroke-width="1.5"/>',
    rug: '<rect x="8" y="20" width="84" height="51" rx="8" fill="#997c9e" stroke="#634d70" stroke-width="3"/><path d="M18 30H82V61H18Z" fill="none" stroke="#e5d5b9" stroke-width="3"/><path d="M50 32L65 45L50 59L35 45Z" fill="#e5d5b9"/>'
  };
  svg.innerHTML = pieces[id] || "";
  return svg;
}
