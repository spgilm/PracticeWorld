/** ui-apartment.js — My apartment: look around four rooms, change them or try a look first, see them in the evening and hear them in words (roadmap items 124 and 751–755). */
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
  // The evening is a way to look at the rooms (752). It starts with the time of day and is never saved.
  let light = ["evening", "night"].includes(practiceSky.now().phase) ? "evening" : "day",
    // While someone tries a new look (754): the room, and how it was before.
    trying = null;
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
    // Leaving a room while trying things out puts it back. The other rooms stay as they are.
    const back = trying && trying.room !== id ? trying : null;
    if (back) {
      home[back.room] = back.before;
      trying = null;
    }
    const r = A.rooms[id],
      picture = el("div", undefined, "room-picture"),
      art = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      things = el("div", undefined, "day-actions room-things"),
      edit = el("details", undefined, "room-edit"),
      say = el("p", undefined, "vs-note");
    say.setAttribute("role", "status");
    if (back) say.textContent = A.rooms[back.room].name + ": back to how it was.";
    art.setAttribute("viewBox", "0 0 720 400");
    art.setAttribute("aria-hidden", "true");
    const me = characterIllustration("Player", "listening");
    me.querySelectorAll(".avatar-mouth-open").forEach(n => n.remove());
    const paintings = paintKit.load(localStorage);
    /** The painting on the wall: its picture, null when the one they picked is gone, or empty when there are none yet. */
    const hung = () => {
      const mine = A.paintingOf(home, paintings);
      return mine ? paintKit.draw(mine.doc) : home.living.painting ? null : "";
    };
    const spots = [];
    /** Draws the room with the choices made, in the light picked, and puts the spots on the things. */
    const paint = () => {
      const view = outdoorArt.view(light, practiceSky.now().season);
      art.innerHTML =
        A.draw[id](home[id], view, hung()) +
        '<g transform="translate(' +
        { living: A.places[home.living.layout].me, kitchen: 470, bedroom: 510, bathroom: 206 }[id] +
        ' 178) scale(.31)">' +
        me.innerHTML +
        "</g>" +
        (light === "evening" ? A.evening(id, home[id]) : "");
      A.spotsOf(id, home[id]).forEach((spot, i) => {
        spots[i].style.left = spot.x + "%";
        spots[i].style.top = spot.y + "%";
      });
    };
    picture.append(art);
    picture.setAttribute("aria-hidden", "true"); // The same things are named in the list below.
    for (const spot of r.spots) {
      const b = button("", () => use(spot), "room-spot");
      b.dataset.spot = spot.id;
      b.title = spot.name;
      b.tabIndex = -1;
      spots.push(b);
      picture.append(b);
      things.append(button(spot.name, () => use(spot)));
    }
    paint();
    /** Keeps the choices on this device, unless someone is only trying them. */
    const keep = () => {
      if (!trying && !A.save(localStorage, home)) say.textContent = "This browser is not saving right now.";
    };
    const tryBar = el("div", undefined, "room-try");
    /** The way to try a whole look first (754), and what to do with it. */
    function drawTry() {
      tryBar.classList.toggle("is-trying", Boolean(trying));
      if (!trying) {
        tryBar.replaceChildren(
          button("Try a new look first", () => {
            trying = { room: id, before: { ...home[id] } };
            drawTry();
            tryBar.querySelector("p").focus();
          })
        );
        return;
      }
      const tip = el("p", "You’re trying things out. Nothing is saved yet."),
        row = el("div", undefined, "day-actions");
      tip.tabIndex = -1;
      /** Ends trying. The room is saved with its new look, or goes back to how it was. */
      const end = keepIt => {
        if (!keepIt) home[id] = trying.before;
        trying = null;
        show(id);
        page.querySelector(".room-edit").open = true;
        const said = page.querySelector(".room-said");
        said.textContent = keepIt ? r.name + ": saved with its new look." : r.name + ": back to how it was.";
        if (keepIt && !A.save(localStorage, home)) said.textContent = "This browser is not saving right now.";
        page.querySelector(".room-try button").focus();
      };
      row.append(
        button("Keep this look", () => end(true), "vs-primary"),
        button("Put it back", () => end(false))
      );
      tryBar.replaceChildren(tip, row);
    }
    drawTry();
    say.classList.add("room-said");
    edit.append(el("summary", "Change this room"), tryBar);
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
          if (c.id === "art") drawPaintings();
          say.textContent =
            v === "mine" && !paintings.length
              ? "Make a picture in the Paint studio and keep it. Then it hangs here."
              : c.name + ": " + A.nameOf(v) + ".";
          keep();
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
      if (c.id === "art") f.append(el("div", undefined, "room-paintings"));
      edit.append(f);
    }
    /** Which of someone's own paintings hangs on the wall (753), with a small picture of each. */
    function drawPaintings() {
      const box = edit.querySelector(".room-paintings");
      if (!box) return;
      box.replaceChildren();
      if (home.living.art !== "mine" || !paintings.length) return;
      const shown = A.paintingOf(home, paintings),
        row = pickRow(
          "Which painting",
          paintings.map((p, i) => [p.id, "Picture " + (i + 1)]),
          () => [shown?.id || ""],
          v => {
            home.living.painting = v;
            paint();
            drawPaintings();
            box.querySelector('[data-value="' + v + '"]').focus();
            say.textContent = "Picture " + (paintings.findIndex(p => p.id === v) + 1) + " hangs on the wall.";
            keep();
          }
        );
      row.classList.add("has-pictures");
      paintings.forEach((p, i) => {
        const small = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        small.setAttribute("viewBox", "0 0 600 400");
        small.setAttribute("aria-hidden", "true");
        small.classList.add("room-painting");
        small.innerHTML = paintKit.draw(p.doc);
        row.children[i].prepend(small);
      });
      box.append(...(shown ? [] : [el("p", "The painting you picked is gone. The frame is empty. You can pick another one.")]), row);
    }
    drawPaintings();
    if (id === "living") things.append(button("Paint studio", () => openPaint()));
    if (id === "kitchen") things.append(button("Cook it on screen", () => openCookAlong()));
    things.append(button("Tell me about my rooms", () => tour(id)));
    const { scene, words } = storySpread(page),
      lights = pickRow(
        "Light",
        [
          ["day", "Daylight"],
          ["evening", "Evening"]
        ],
        () => [light],
        /** Shows the room by day or in the evening. The colors someone picked stay the same. */
        v => {
          light = v;
          paint();
        }
      );
    lights.classList.add("room-lights");
    scene.append(picture, lights);
    words.append(el("h3", r.name), el("p", "Tap something in the picture, or pick from this list."), things, edit, say);
  }
  /** A walk through the rooms in words (755): what is in each one, with the places left empty on purpose. */
  function tour(id) {
    const ids = Object.keys(A.rooms),
      next = ids[(ids.indexOf(id) + 1) % ids.length],
      h = el("h3", A.rooms[id].name),
      list = el("ul", undefined, "room-tour"),
      said = A.describe(id, home[id], Boolean(A.paintingOf(home, paintKit.load(localStorage))));
    h.tabIndex = -1;
    // The room names at the top mark the room the words are about, as they do for the pictures.
    for (const b of dialog.querySelectorAll(".page-choices [data-page]")) b.setAttribute("aria-pressed", String(b.dataset.page === id));
    // One line for each thing in the room.
    for (const line of said) list.append(el("li", line));
    page.replaceChildren(
      h,
      list,
      authoredLineButton("Read aloud", () => A.rooms[id].name + ". " + said.join(" ")),
      button("Next: " + A.rooms[next].name, () => tour(next), "vs-primary"),
      button("Back to the picture", () => {
        dialog.querySelector('.page-choices [data-page="' + id + '"]').click();
        page.querySelector(".room-things button").focus();
      })
    );
    h.focus();
  }
}
