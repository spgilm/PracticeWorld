/** ui-apartment.js — My apartment: look around four rooms, change them, and tap things to open tools (roadmap item 124). */
function openApartment(room = "living") {
  const A = apartment,
    dialog = dayWorkspace.open("My apartment"),
    page = el("div");
  dialog.classList.add("lessons", "my-apartment");
  let home = A.load(localStorage);
  const openers = {
    /** Closes the apartment and opens My day. */
    openMyDay: () => {
      dialog.close();
      dayWorkspace.openMyDay();
    },
    /** Closes the apartment and opens the street at home. */
    openStreet: () => {
      dialog.close();
      openStreet("home");
    },
    /** Closes the apartment and opens the wardrobe. */
    openWardrobe: () => {
      dialog.close();
      openRecreation("wardrobe");
    },
    openSortGame: () => openSortGame("laundry"),
    "brush-teeth": () => dayWorkspace.openSteps("brush-teeth"),
    shower: () => dayWorkspace.openSteps("shower")
  };
  const use = spot => (openers[spot.open] || globalThis[spot.open])();
  dialog.append(
    pageChoices(
      "Rooms",
      Object.entries(A.rooms).map(([id, r]) => [id, r.name]),
      room,
      show
    ),
    page
  );
  /** One room: its picture with the view outside, me in it, and the choices for the room. */
  function show(id) {
    const r = A.rooms[id],
      picture = el("div", undefined, "room-picture"),
      art = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      things = el("div", undefined, "day-actions room-things"),
      edit = el("details", undefined, "room-edit"),
      say = el("p", undefined, "vs-note");
    say.setAttribute("role", "status");
    art.setAttribute("viewBox", "0 0 720 400");
    art.setAttribute("aria-hidden", "true");
    const now = practiceSky.now(),
      view =
        '<svg x="46" y="58" width="120" height="110" viewBox="250 40 200 183" preserveAspectRatio="xMidYMid slice">' +
        outdoorArt.view(now.phase, now.season) +
        "</svg>";
    const me = characterIllustration("Player", "listening");
    me.querySelectorAll(".avatar-mouth-open").forEach(n => n.remove());
    const mine = paintKit.load(localStorage)[0],
      painting = mine ? paintKit.draw(mine.doc) : "";
    /** Draws the room with the choices made. */
    const paint = () => {
      art.innerHTML =
        A.draw[id](home[id], id === "bedroom" ? view : undefined, painting) +
        '<g transform="translate(' +
        { living: 600, kitchen: 470, bedroom: 510, bathroom: 206 }[id] +
        ' 178) scale(.31)">' +
        me.innerHTML +
        "</g>";
    };
    paint();
    picture.append(art);
    picture.setAttribute("aria-hidden", "true"); // The same things are named in the list below.
    for (const spot of r.spots) {
      const b = button("", () => use(spot), "room-spot");
      b.style.left = spot.x + "%";
      b.style.top = spot.y + "%";
      b.dataset.spot = spot.id;
      b.title = spot.name;
      b.tabIndex = -1;
      picture.append(b);
      things.append(button(spot.name, () => use(spot)));
    }
    edit.append(el("summary", "Change this room"));
    // A set of choices for each thing that can be changed in this room.
    for (const c of r.changes) {
      const f = el("fieldset", undefined, "card-field");
      f.append(el("legend", c.name));
      const row = pickRow(
        c.name,
        c.options.map(o => [o, A.nameOf(o)]),
        () => [home[id][c.id]],
        /** Sets one choice for the room and redraws it. */
        v => {
          home[id][c.id] = v;
          paint();
          say.textContent =
            v === "mine" && !painting
              ? "Make a picture in the Paint studio and keep it. Then it hangs here."
              : c.name + ": " + A.nameOf(v) + ".";
          if (!A.save(localStorage, home)) say.textContent = "This browser is not saving right now.";
        }
      );
      // A spot of the color on each color choice.
      for (const b of row.children) {
        const color = A.colors[b.dataset.value];
        if (color) {
          const dot = el("span", undefined, "color-dot");
          dot.style.background = color[1];
          dot.setAttribute("aria-hidden", "true");
          b.prepend(dot);
        }
      }
      f.append(row);
      edit.append(f);
    }
    if (id === "living") things.append(button("Paint studio", () => openPaint()));
    if (id === "kitchen") things.append(button("Cook it on screen", () => openCookAlong()));
    const { scene, words } = storySpread(page);
    scene.append(picture);
    words.append(el("h3", r.name), el("p", "Tap something in the picture, or pick from this list."), things, edit, say);
  }
}
