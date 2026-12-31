/** ui-photo-walk.js — Explore illustrated places, frame a view by touching the scene, and keep only the photos you choose. */
function openPhotographyWalk() {
  const { stage, side, keys, tell } = hobbyPlay.open("Photography walk", "photo-walk");
  let place = "Garden",
    frame = null,
    asked = false;
  const loc = el("h3", place),
    actions = hobbyPlay.group("This photo"),
    choices = hobbyPlay.group("Places");
  loc.tabIndex = -1;
  actions.classList.add("photo-actions");
  side.append(
    loc,
    choices,
    actions,
    button("Open my photo album", () => openPhotoAlbum())
  );
  /** Both touch and buttons use the same frame selection and permission state. */
  function pick(next) {
    frame = next;
    asked = false;
    const t = photoWalk.target(place, frame);
    tell(t.neighbor ? t.neighbor + " is in your picture. Ask first." : "Here is your picture. Keep it or take another.");
    draw();
    update();
    if (keys.contains(document.activeElement)) actions.querySelector("button")?.focus({ preventScroll: true });
  }
  /** The full fictional view, with a high contrast camera frame. */
  function draw() {
    const { setting, neighbor } = photoWalk.places[place],
      svg = sceneWithPeople(setting, "recreation-art hobby-scene", neighbor ? [{ name: neighbor }] : [], { phase: "day", season: "none" });
    svg.querySelectorAll(".scene-pet").forEach(pet => pet.remove());
    svg.setAttribute("viewBox", "0 0 720 360");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    if (frame) {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g"),
        x = photoWalk.frames.indexOf(frame) * 240;
      g.setAttribute("pointer-events", "none");
      g.innerHTML = `<path d="M${x + 8} 42V8H${x + 42}M${x + 198} 8H${x + 232}V42M${x + 8} 318V352H${x + 42}M${x + 198} 352H${x + 232}V318" fill="none" stroke="#1d2254" stroke-width="12" stroke-linecap="round"/><path d="M${x + 8} 42V8H${x + 42}M${x + 198} 8H${x + 232}V42M${x + 8} 318V352H${x + 42}M${x + 198} 352H${x + 232}V318" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
      svg.append(g);
    }
    /** Tapping the picture frames a photo of what was tapped. */
    svg.addEventListener("click", e => {
      const next = photoWalk.frameAt(hobbyPlay.pointIn(svg, e)[0]);
      if (next) pick(next);
    });
    stage.replaceChildren(svg);
  }
  /** A new place clears the draft, never a saved photo. */
  function visit(next) {
    place = next;
    frame = null;
    asked = false;
    loc.textContent = place;
    // Only the place visited now is pressed.
    for (const b of choices.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.place === place));
    draw();
    update();
    tell("Tap something you like, or choose a view.");
  }
  /** No request to the real camera or photo library is made. */
  function keep() {
    const photo = photoWalk.capture(place, frame, asked);
    if (!photo) return;
    photoAlbum.save(photoAlbum.add(photoAlbum.load(), photo));
    hobbyPlay.played("photo");
    frame = null;
    asked = false;
    draw();
    update();
    tell("Kept in your photo album. Take another whenever you like.");
  }
  /** Preserve focus when an action becomes another action. */
  function update() {
    const here = actions.contains(document.activeElement),
      t = photoWalk.target(place, frame);
    const next = [];
    if (t) {
      if (t.neighbor && !asked)
        next.push(
          /** Asks the neighbor first. They say yes or no. */
          button("May I take your picture?", () => {
            asked = true;
            tell(t.agrees ? t.neighbor + ": Yes, of course." : t.neighbor + ": No, thank you. You can photograph something else.");
            update();
          })
        );
      if (!t.neighbor || (asked && t.agrees)) next.push(button("Keep photo", keep, "vs-primary"));
      next.push(
        /** Puts the camera down to frame another photo. */
        button("Take another", () => {
          frame = null;
          asked = false;
          draw();
          update();
          tell("Tap something else you like.");
        })
      );
    }
    // Each button can be reached by switch scanning.
    for (const b of next) b.dataset.scan = "true";
    // The space is there before a photo is framed, so the picture doesn't move under someone's finger.
    actions.replaceChildren(...(next.length ? next : [el("p", "Tap the picture to frame your photo.")]));
    if (here) (actions.querySelector("button") || loc).focus({ preventScroll: true });
  }
  // A button for each place to walk to.
  for (const name of Object.keys(photoWalk.places)) {
    const b = button(name, () => visit(name));
    b.dataset.place = name;
    b.dataset.scan = "true";
    choices.append(b);
  }
  keys.append(
    hobbyPlay.group("Choose a view", ...photoWalk.frames.map(f => button(f[0].toUpperCase() + f.slice(1) + " view", () => pick(f))))
  );
  visit(place);
  hobbyPlay.showKeysWithoutPictures(stage, keys);
}
