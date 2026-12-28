/** ui-street.js — Walk down Main Street, look at the town map, plan a trip with a pretend map app, pack for the weather and book a ride (roadmap items 121–123, 128, 129 and 138). */
/** What each door opens. Everything else is a place on Main Street with its own page. */
function openDoor(id) {
  document.querySelector("dialog.street-walk[open]")?.close();
  document.querySelector("dialog.town-map[open]")?.close();
  if (townPlaces.find(id)) return openTownPlace(id);
  if (id === "home") return typeof openApartment === "function" ? openApartment() : launchPractice("apartment");
  if (id === "cafe") return launchPractice("cafe");
  if (id === "store") return launchPractice("shop");
  if (id === "library") return openSkillsPractice("library-card");
  if (id === "center") return openCenter();
  if (id === "bus") return openTravelTraining();
}
/** The light and the weather for the pictures, following the person's settings. */
const streetNow = () => {
  const sky = practiceSky.now(),
    on = townWeather.isOn(localStorage) && practiceSky.mode() !== "day";
  return {
    phase: sky.phase,
    season: sky.season,
    weather: on ? townWeather.on(new Date()) : townWeather.kinds.sun,
    event: townEvents.eventFor(new Date())?.title || ""
  };
};
/** An svg element with its attributes. */
const svgNode = (tag, attrs = {}, html = "") => {
  const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
  // Each attribute of the element.
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.innerHTML = html;
  return n;
};
/** Where the player stands on the street, kept while the page is open. */
let streetState = null;
/** Walk down Main Street: one block at a time, with doors to go in, people outside and a clue game. */
function openStreet(at) {
  const S = townStreet,
    dialog = dayWorkspace.open("Walk down Main Street"),
    view = el("div", undefined, "street-view"),
    info = el("div", undefined, "street-info"),
    controls = el("div", undefined, "street-controls"),
    list = el("details", undefined, "street-doors");
  dialog.classList.add("lessons", "street-walk");
  const now = streetNow(),
    still = reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-motion"),
    narrow = matchMedia("(max-width: 640px)").matches,
    W = narrow ? 430 : 720,
    day = Math.floor(Date.now() / 864e5);
  streetState = S.goTo(streetState || S.start(), at || "");
  let packed = streetState.packed || "",
    // Clues to follow, or null. Nothing is counted and any clue can be skipped.
    trail = null;
  const hunt = el("div", undefined, "street-clue");
  hunt.setAttribute("role", "status");
  /** The next clue of the street hunt, or a note when the last one is found. */
  function clue() {
    if (!trail) return hunt.replaceChildren();
    if (!trail.length) {
      trail = null;
      hunt.replaceChildren(el("p", "That was the last clue. You know this street well."));
      return;
    }
    const now = trail[0],
      /** On to the next clue. */
      next = () => {
        trail = trail.slice(1);
        clue();
        (hunt.querySelector("button") || info.querySelector("h3")).focus();
      },
      /** Stops following clues. */
      stop = button("Stop the clues", () => {
        trail = null;
        clue();
        info.querySelector("h3").focus();
      });
    if (S.doors[streetState.at].id === now.door)
      hunt.replaceChildren(el("p", "You found it: " + S.doors[now.at].name + "."), button("Next clue", next, "vs-primary"), stop);
    else {
      const near = el("p", undefined, "vs-note");
      hunt.replaceChildren(
        el("p", "Clue: " + now.clue),
        near,
        /** Says what the place in the clue is near. */
        button("Tell me what it’s near", () => {
          near.textContent = now.near;
        }),
        button("Show me", () => step(s => S.goTo(s, now.door))),
        button("Skip this clue", next),
        stop
      );
    }
  }
  const svg = svgNode("svg", { viewBox: "0 50 " + W + " 300", "aria-hidden": "true", class: "street-scene" }),
    first = outdoorArt.layers(now.phase, now.season, streetArt.block(S.shopsOf(0)));
  const far = svgNode("g", {}, first.far),
    hills = svgNode(
      "g",
      { class: "street-slide" },
      [0, 1, 2].map(i => '<g transform="translate(' + i * 720 + ' 0)">' + first.hills + "</g>").join("")
    ),
    near = svgNode("g", { class: "street-slide" }),
    me = svgNode("g", { class: "street-slide street-me" }),
    front = svgNode("g", { class: "street-weather" }, townWeather.art(now.weather));
  svg.append(far, hills, near, me, front);
  if (still) svg.classList.add("is-still");
  // Out walking: the people whose day has them on the street now, between the doors.
  const out = townPeople.at("street", now.phase),
    spots = out.map((name, i) => ({ name, door: (i * 7 + day) % S.doors.length }));
  /** A person's figure with the mouth closed, for walking down the street. */
  const body = (name, doing) => {
    const p = characterIllustration(name, "listening", undefined, undefined, doing);
    p.querySelectorAll(".avatar-mouth-open").forEach(n => n.remove());
    return p.innerHTML;
  };
  const drawn = new Set();
  /** Draws one block's shops and people the first time it comes into view. */
  function block(b) {
    if (drawn.has(b)) return;
    drawn.add(b);
    const art = outdoorArt.layers(now.phase, now.season, streetArt.block(S.shopsOf(b))).near;
    const people = spots
      .filter(s => Math.floor(s.door / S.PER) === b)
      .map(s => '<g transform="translate(' + (S.xOf(s.door) - b * S.BLOCK + 34) + ' 118) scale(.25)">' + body(s.name, "wave") + "</g>")
      .join("");
    near.append(svgNode("g", { transform: "translate(" + b * S.BLOCK + " 0)", "data-block": b }, art + people));
  }
  /** Moves the street so the person stays in view. The hills move less, for depth. */
  const place = () => {
    const cam = S.camera(streetState, W);
    // Draws each block of the street that can be seen.
    for (const b of S.inView(streetState, W)) block(b);
    near.style.transform = "translateX(" + -cam + "px)";
    hills.style.transform = "translateX(" + -cam * 0.3 + "px)";
    me.style.transform = "translateX(" + (S.xOf(streetState.at) - cam - 34) + "px)";
  };
  me.innerHTML = '<g transform="translate(0 132) scale(.27)">' + body("Player", packed || undefined) + "</g>";
  /** Moves along the street and says what is here now. */
  function step(change, focus) {
    const old = streetState.at;
    streetState = { ...change(streetState), packed };
    place();
    if (!still && old !== streetState.at) {
      me.classList.remove("is-walking");
      void me.getBoundingClientRect();
      me.classList.add("is-walking");
    }
    draw();
    clue();
    if (focus) info.querySelector("h3").focus();
  }
  const left = button("Walk left", () => step(s => S.walk(s, -1)), "street-step"),
    right = button("Walk right", () => step(s => S.walk(s, 1)), "street-step");
  /** What is at the current door: the place, whether it is open, who is there and who is nearby. */
  function draw() {
    const door = S.doors[streetState.at],
      open = townPeople.isOpen(door.id, now.phase),
      who = townPeople.at(door.id, now.phase),
      near = spots.filter(s => s.door === streetState.at).map(s => s.name),
      h = el("h3", door.name);
    h.tabIndex = -1;
    left.disabled = streetState.at === 0;
    right.disabled = streetState.at === S.doors.length - 1;
    const lines = [];
    if (who.length)
      lines.push(el("p", (who.length > 1 ? who.slice(0, -1).join(", ") + " and " + who.at(-1) + " are" : who[0] + " is") + " here now."));
    if (!open) lines.push(el("p", "It’s closed at this hour. You can still go in to practice.", "vs-note"));
    // For each person nearby, a Say hi button and what they say back.
    for (const name of near) {
      const box = el("div", undefined, "street-hello"),
        say = el("p", undefined, "street-says");
      say.setAttribute("role", "status");
      box.append(
        el("strong", name + " is walking by."),
        /** Says hi. They answer with words that fit the time, the weather and any event. */
        button("Say hi to " + name, () => {
          const [a, b] = townPeople.greeting(name, { phase: now.phase, weather: now.weather.id, event: now.event }, day);
          say.textContent = name + " says, “" + a + " " + b + "”";
          practiceAudio.readAuthored(a + " " + b);
        }),
        say
      );
      lines.push(box);
    }
    info.replaceChildren(
      h,
      ...lines,
      button(door.id === "home" ? "Go home" : "Go in", () => openDoor(door.id), "vs-primary street-enter")
    );
  }
  view.append(svg);
  controls.append(left, right);
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "Walk");
  const doors = el("div", undefined, "street-door-list");
  list.append(el("summary", "All the doors"), doors);
  // A button for each door on the street.
  for (const d of S.doors)
    doors.append(
      /** Walks to this door. */
      button(d.name, () => {
        step(s => S.goTo(s, d.id), true);
        view.scrollIntoView?.({ block: "nearest" });
      })
    );
  const sky = el("p", now.weather.pic + " " + now.weather.say + " ", "street-sky"),
    tools = el("div", undefined, "day-actions");
  tools.append(
    /** Opens the packing game for today's weather. */
    button("What should I bring?", () =>
      /** The player carries what was packed. */
      openPacking(now.weather, thing => {
        packed = thing || "";
        streetState = { ...streetState, packed };
        me.innerHTML = '<g transform="translate(0 132) scale(.27)">' + body("Player", packed || undefined) + "</g>";
      })
    ),
    /** Starts a trail of clues to follow. */
    button("Follow some clues", () => {
      trail = S.trail(streetState, Math.floor(Math.random() * S.clues.length));
      clue();
      hunt.querySelector("button").focus();
    }),
    button("Town map", () => openTownMap()),
    button("The sound of each place", () => openPlaceSounds("bus"))
  );
  const page = el("div"),
    { scene, words } = storySpread(page);
  scene.append(sky, view, controls);
  words.append(hunt, info, list, tools);
  dialog.append(page);
  /** The left and right arrows walk along the street, unless typing or holding a key like Ctrl. */
  dialog.addEventListener("keydown", e => {
    if (
      e.target.closest("input,select,textarea,.sort-items") ||
      !["ArrowLeft", "ArrowRight"].includes(e.key) ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return;
    e.preventDefault();
    step(s => S.walk(s, e.key === "ArrowRight" ? 1 : -1), true);
  });
  soundFx.ambient("street", { recipe: placeSounds.recipe(now.weather.id === "rain" ? "rain" : "street") });
  dialog.addEventListener(
    "close",
    /** Closing stops reading aloud and the street sounds. */
    () => {
      stopSpeech();
      soundFx.stopAmbient();
    },
    { once: true }
  );
  place();
  draw();
}
/** Pack for today's weather. A storm has nothing to pack: staying in is the plan. */
function openPacking(kind, done) {
  const dialog = dayWorkspace.open("What should I bring?"),
    host = el("div"),
    say = el("p", undefined, "task-say");
  dialog.classList.add("lessons", "packing");
  say.setAttribute("role", "status");
  dialog.append(el("p", kind.pic + " " + kind.say + (kind.plan ? " " + kind.plan : ""), "fix-text"));
  if (kind.id === "storm") {
    dialog.append(
      el("p", "A change of plan keeps you safe. Call the place, and pick another day."),
      button(
        "Stay in today",
        /** Closes without packing anything. */
        () => {
          done?.(null);
          dialog.close();
        },
        "vs-primary"
      )
    );
    return;
  }
  dialog.append(host, say);
  sortBoard(host, townWeather.bring(kind), {
    /** Says something in the packing game. */
    tell: t => {
      say.textContent = t;
    },
    itemsLabel: "Things",
    binsLabel: "Bring or leave",
    done: "You’re ready to go.",
    /** Packed: says whether it fits the weather, and offers Go outside. */
    onDone: () => {
      done?.(townWeather.holds(kind));
      dialog.append(button("Go outside", () => dialog.close(), "vs-primary"));
      dialog.lastChild.focus();
    }
  });
}
/** @param {string} [from] Where you are. */
function openTownMap(from) {
  const M = townMap,
    S = townStreet,
    dialog = dayWorkspace.open("Town map"),
    page = el("div");
  dialog.classList.add("lessons", "town-map");
  dialog.append(page);
  const here = from || S.doors[streetState?.at ?? S.start().at].id,
    been = new Set(
      activityLog
        .load()
        .filter(e => e.type === "place-visited")
        .map(e => e.id)
    ),
    phase = practiceSky.now().phase;
  /** The roads between the places on the map, as SVG lines. */
  function roads() {
    /** Where a place is on the map, in pixels. */
    const at = i => {
        const p = M.place(i);
        return [p.x * 7.2, p.y * 4.8];
      },
      n = S.doors.length;
    let main = "";
    // The main road through every place in order, curving round at the end of each row.
    for (let i = 0; i < n; i++) {
      const [x, y] = at(i);
      main += i
        ? M.spot(i).row !== M.spot(i - 1).row
          ? "C" + (M.spot(i).col ? 700 : 20) + " " + at(i - 1)[1] + " " + (M.spot(i).col ? 700 : 20) + " " + y + " " + x + " " + y
          : "L" + x + " " + y
        : "M" + x + " " + y;
    }
    let cross = "";
    // Short cuts between places that are not next to each other.
    for (let i = 0; i < n; i++)
      // Each place this one connects to.
      for (const j of M.next(i))
        if (j > i + 1) {
          const [x, y] = at(i),
            [, b] = at(j);
          cross += "M" + x + " " + y + "V" + b;
        }
    return (
      '<rect width="720" height="480" fill="#dcebd3"/><path d="M0 60Q200 20 380 70T720 40V0H0Z" fill="#cfe3c4"/><ellipse cx="560" cy="438" rx="96" ry="30" fill="#8fc6de"/><path d="' +
      cross +
      '" stroke="#c9b896" stroke-width="13" stroke-dasharray="7 6" fill="none"/><path d="' +
      main +
      '" stroke="#7c8b9c" stroke-width="26" fill="none" stroke-linejoin="round"/><path d="' +
      main +
      '" stroke="#fff3c9" stroke-width="2.4" stroke-dasharray="12 12" fill="none"/>' +
      [
        [60, 196],
        [660, 140],
        [212, 420],
        [430, 132],
        [360, 350],
        [668, 300]
      ]
        .map(
          ([x, y]) =>
            '<g transform="translate(' +
            x +
            " " +
            y +
            ')"><circle r="17" fill="#6fa77c"/><circle cx="-6" cy="-6" r="8" fill="#8cc199"/></g>'
        )
        .join("")
    );
  }
  /** The town map: a pin for each place and the same places as a list. */
  function map(focus) {
    const box = el("div", undefined, "map-picture"),
      svg = svgNode("svg", { viewBox: "0 0 720 480", preserveAspectRatio: "none", "aria-hidden": "true" }, roads()),
      list = el("div", undefined, "street-door-list"),
      h = el("h3", "Where do you want to go?");
    h.tabIndex = -1;
    box.append(svg);
    /** One map pin, placed by the place's position. */
    S.doors.forEach((d, i) => {
      const p = M.place(i),
        b = button("", () => card(d.id), "map-pin");
      b.dataset.pin = d.id;
      b.style.left = p.x + "%";
      b.style.top = p.y + "%";
      const sign = streetArt.shops[d.id]?.sign;
      b.append(
        sign
          ? svgNode("svg", { viewBox: "44 6 44 34", "aria-hidden": "true" }, sign)
          : toolIcon({ home: "home", cafe: "cafe", library: "book", center: "play", bus: "bus" }[d.id] || "town")
      );
      b.setAttribute("aria-label", d.name + (d.id === here ? ", you are here" : "") + (been.has(d.id) ? ", visited" : ""));
      if (been.has(d.id)) b.classList.add("is-visited");
      if (d.id === here) b.classList.add("is-here");
      box.append(b);
      list.append(button(d.name + (d.id === here ? " (you are here)" : ""), () => card(d.id)));
    });
    const { scene, words } = storySpread(page, h);
    scene.append(el("p", "Tap a place on the map, or pick it from the list. A flag means you’ve been there."), box);
    words.append(el("h4", "The same places as a list"), list);
    ((focus && box.querySelector('[data-pin="' + focus + '"]')) || h).focus();
  }
  /** A place's card: who is there now, how many stories it has, and ways to get there. */
  function card(id) {
    const h = el("h3", M.nameOf(id)),
      who = townPeople.at(id, phase),
      ways = el("div", undefined, "lesson-choices"),
      count = globalThis.storyList?.groups[id]?.length || 0;
    h.tabIndex = -1;
    // A button for each way to get there: walk, bus or ride, with how long it takes.
    for (const o of M.options(here, id))
      ways.append(
        button(
          { walk: "🚶 ", bus: "🚌 ", ride: "🚐 " }[o.id] + o.name + " · about " + o.minutes + " minutes. " + o.text,
          () => go(o.id, id),
          "lesson-answer"
        )
      );
    storySpread(page, h).words.append(
      ...(who.length ? [el("p", "Here now: " + who.join(", ") + ".")] : []),
      ...(count ? [el("p", "Stories to practice: " + count + ".")] : []),
      ...(id === here
        ? [el("p", "You’re already here."), button("Go in", () => openDoor(id), "vs-primary")]
        : [el("h4", "How will you go?"), ways]),
      button("Back to the map", () => map(id))
    );
    h.focus();
  }
  /** Goes to a place the chosen way. Walking opens the street with directions; the bus shows its steps before going in. */
  function go(way, id) {
    if (way === "walk") {
      dialog.close();
      openStreet(here);
      openMapApp(here, id);
      return;
    }
    if (way === "ride") {
      openRideBooking();
      return;
    }
    const o = M.options(here, id).find(x => x.id === "bus"),
      h = el("h3", "By bus to " + M.the(id)),
      ol = el("ol");
    h.tabIndex = -1;
    // Each step of taking the bus.
    for (const t of [
      "Walk to the stop. " + o.text.split(". ")[0] + ".",
      "Check the number on the bus.",
      "Pay or show your pass.",
      o.text.split(". ")[1],
      "Walk to " + M.the(id) + "."
    ])
      ol.append(el("li", t));
    storySpread(page, h).words.append(
      ol,
      button("I’m there. Go in", () => openDoor(id), "vs-primary"),
      button("Practice reading a bus schedule", () => openTravelTraining()),
      button("Back to the map", () => map(id))
    );
    h.focus();
  }
  map();
}
/** A pretend map app: pick a place, follow the steps, notice a wrong turn and tell someone where you are. */
function openMapApp(from = "home", to) {
  const M = townMap,
    S = townStreet,
    dialog = dayWorkspace.open("Maps (pretend)"),
    page = el("div");
  dialog.classList.add("lessons", "map-app");
  dialog.append(page);
  let shared = false;
  /** Type a place to find it, with matches listed as buttons. */
  function pick() {
    const h = el("h3", "Where to?"),
      input = el("input"),
      label = el("label", "Type a place", "vs-field"),
      found = el("div", undefined, "street-door-list");
    h.tabIndex = -1;
    input.autocomplete = "off";
    label.append(input);
    /** The places that match what was typed. */
    const draw = () => {
      const t = input.value.trim().toLowerCase(),
        hits = S.doors.filter(d => d.id !== from && (!t || d.name.toLowerCase().includes(t)));
      found.replaceChildren(
        ...(hits.length ? hits.map(d => button(d.name, () => follow(d.id))) : [el("p", "No place by that name. Try fewer letters.")])
      );
    };
    input.oninput = draw;
    draw();
    page.replaceChildren(h, el("p", "You are at " + M.the(from) + "."), label, found);
    h.focus();
  }
  /** The route as a line on the map, with a dot for where the person is. */
  function line(path, at) {
    /** Each place along the way, as a point on the map. */
    const pts = path.map(id => {
        const p = M.place(M.index(id));
        return p.x * 7.2 + "," + p.y * 4.8;
      }),
      dot = M.place(M.index(at));
    return svgNode(
      "svg",
      { viewBox: "0 0 720 480", "aria-hidden": "true", class: "route-map" },
      '<rect width="720" height="480" rx="18" fill="#e6eedf"/>' +
        [0, 1, 2, 3]
          .map(r => '<path d="M60 ' + (72 + r * 112.8) + 'H660" stroke="#c6d0da" stroke-width="18" stroke-linecap="round"/>')
          .join("") +
        '<polyline points="' +
        pts.join(" ") +
        '" fill="none" stroke="#1f5fa8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' +
        pts.at(-1).split(",")[0] +
        '" cy="' +
        pts.at(-1).split(",")[1] +
        '" r="15" fill="#c9302c" stroke="#fff" stroke-width="5"/><circle cx="' +
        dot.x * 7.2 +
        '" cy="' +
        dot.y * 4.8 +
        '" r="22" fill="#2f80ed" opacity=".25"/><circle cx="' +
        dot.x * 7.2 +
        '" cy="' +
        dot.y * 4.8 +
        '" r="12" fill="#2f80ed" stroke="#fff" stroke-width="4"/>'
    );
  }
  /** Follow directions one turn at a time. Once, a wrong turn may happen to practice getting back. */
  function follow(goal, begin = from, mayTurn = true) {
    let steps = M.directions(begin, goal),
      at = 0,
      here = begin;
    const wrong = mayTurn ? M.wrongTurn(begin, goal) : null;
    /** Step `at` of the trip. */
    const show = () => {
      const s = steps[at],
        end = at === steps.length - 1,
        h = el("h3", end ? "You’re there!" : "Step " + (at + 1) + " of " + (steps.length - 1)),
        nav = el("div", undefined, "day-actions"),
        all = el("details"),
        ol = el("ol");
      h.tabIndex = -1;
      // Each step, as a list.
      for (const x of steps) ol.append(el("li", x.text));
      all.append(el("summary", "All the steps as a list"), ol);
      if (end)
        nav.append(
          button(
            "Go in",
            /** Closes the map and goes in the door at the end. */
            () => {
              dialog.close();
              streetState = S.goTo(streetState || S.start(), goal);
              openDoor(goal);
            },
            "vs-primary"
          ),
          /** Picks another place to go from here. */
          button("Go somewhere else", () => {
            from = goal;
            pick();
          })
        );
      else
        nav.append(
          button(
            "I walked there",
            /** Walked to the next place. On the first step, a wrong turn shows the dot leaving the line. */
            () => {
              here = s.at;
              if (at === 0 && wrong && wrong.at !== s.at) return lost(goal, wrong);
              at++;
              show();
            },
            "vs-primary"
          )
        );
      page.replaceChildren(
        h,
        line(M.way(begin, goal), here),
        el("p", s.text, "fix-text"),
        authoredLineButton("Read aloud", () => s.text),
        nav,
        all,
        share()
      );
      h.focus();
    };
    show();
  }
  /** Off the route: stop and look at the map, ask someone the way, or keep going and see the dot get farther away. */
  function lost(goal, wrong) {
    const h = el("h3", "The blue dot left the line"),
      say = el("p", undefined, "task-say"),
      picks = el("div", undefined, "lesson-choices");
    h.tabIndex = -1;
    say.setAttribute("role", "status");
    picks.append(
      button("Stop and look at the map", () => follow(goal, wrong.at, false), "lesson-answer"),
      button(
        "Ask someone the way",
        /** Someone says where this is. */
        () => {
          say.textContent = "“You’re at " + M.the(wrong.at) + ",” they say. Now press “Stop and look at the map” for the new way.";
        },
        "lesson-answer"
      ),
      button(
        "Keep going",
        /** Keeping on is not a good idea. */
        () => {
          say.textContent = "The dot gets farther from the line. Stopping is a good idea.";
        },
        "lesson-answer"
      )
    );
    page.replaceChildren(
      h,
      line(M.way(from, goal), wrong.at),
      el("p", "You turned the wrong way. It happens to everyone. What do you do?", "fix-text"),
      picks,
      say,
      share()
    );
    h.focus();
  }
  /** A pretend "Share where I am" button. */
  const share = () => {
    /** Shares where I am with someone I trust, or stops. All pretend. */
    const b = button(shared ? "Stop sharing where I am" : "Share where I am with someone I trust", () => {
        shared = !shared;
        b.textContent = shared ? "Stop sharing where I am" : "Share where I am with someone I trust";
        note.textContent = shared ? "Pretend: Taylor can see your dot for one hour." : "No one can see your dot now.";
      }),
      note = el("p", shared ? "Pretend: Taylor can see your dot for one hour." : "", "vs-note"),
      box = el("div", undefined, "map-share");
    note.setAttribute("role", "status");
    box.append(b, note);
    return box;
  };
  to ? follow(to) : pick();
}
/** Book a pretend ride, see the half hour when the van can come, and cancel it. */
function openRideBooking() {
  const R = rideBooking,
    dialog = dayWorkspace.open("Book a practice ride"),
    page = el("div");
  dialog.classList.add("lessons", "ride-booking");
  dialog.append(page);
  let place = "clinic",
    arrive = 600,
    home = null,
    needs = [];
  /** Book a ride: where, when to be there, a ride home or none, and what I need. It says no van will come. */
  function form() {
    const h = el("h3", "Where are you going?"),
      to = el("select"),
      tl = el("label", "Place", "vs-field"),
      when = el("select"),
      wl = el("label", "I need to be there at", "vs-field"),
      back = el("select"),
      bl = el("label", "A ride home at", "vs-field");
    h.tabIndex = -1;
    // Each place, as a choice in the menu.
    for (const [id, name] of R.places) to.append(new Option(name, id));
    to.value = place;
    /** Remembers where the ride goes. */
    to.onchange = () => {
      place = to.value;
    };
    // A time every half hour from 8 AM to 5 PM.
    for (let m = 480; m <= 1020; m += 30) when.append(new Option(R.clock(m), String(m)));
    when.value = String(arrive);
    // 533: the ride home is booked too, as a ride of its own.
    const homeTimes = () => {
      back.replaceChildren(new Option("No ride home", ""));
      // A ride home from an hour later until 8 PM.
      for (let m = arrive + 60; m <= 1200; m += 30) back.append(new Option(R.clock(m), String(m)));
      back.value = home && home >= arrive + 60 ? String(home) : "";
      home = back.value ? Number(back.value) : null;
    };
    /** Changes when to arrive, and the times for the ride home. */
    when.onchange = () => {
      arrive = Number(when.value);
      homeTimes();
    };
    /** Changes the ride home, or none. */
    back.onchange = () => {
      home = back.value ? Number(back.value) : null;
    };
    homeTimes();
    tl.append(to);
    wl.append(when);
    bl.append(back);
    page.replaceChildren(
      h,
      tl,
      wl,
      bl,
      el("h4", "What do you need?"),
      pickRow(
        "What I need",
        R.needs,
        () => needs,
        /** Picks this need, or takes it back. */
        id => {
          needs = needs.includes(id) ? needs.filter(x => x !== id) : [...needs, id];
        },
        true
      ),
      button("Book it", () => booked(), "vs-primary"),
      el("p", "This is practice. No van will come.", "vs-note")
    );
    h.focus();
  }
  /** The names of the chosen needs, in order. */
  const named = list =>
    list
      .map(n =>
        R.needs
          .find(x => x[0] === n)[1]
          .toLowerCase()
          .replace(/^my /, "my ")
      )
      .join(", ");
  /**
   * The confirmation, the ride there and the ride home. `added`: the service added what it left out (532). `there`: the
   * ride there is still booked. Cancelling it leaves the ride home with its own time and status (533).
   */
  function booked(added = false, there = true, pending = false) {
    const win = R.pickup(place, arrive),
      answer = R.confirmation(needs, added),
      h = el("h3", there ? "Your ride is booked" : "Your ride home is still booked"),
      card = el("div", undefined, "big-card"),
      out = el("p", undefined, "task-say"),
      picks = el("div", undefined, "lesson-choices"),
      name = R.places.find(p => p[0] === place)[1];
    h.tabIndex = -1;
    out.setAttribute("role", "status");
    card.append(
      el("p", "To: " + name),
      ...(there
        ? [
            el("p", "The van comes between " + R.clock(win.from) + " and " + R.clock(win.to) + "."),
            el("p", "It waits " + R.WAIT + " minutes."),
            ...(answer.listed.length ? [el("p", "I need: " + named(answer.listed) + ".")] : []),
            el("p", answer.status === "booked" ? "Status: booked." : "Status: not confirmed yet.", "ride-status")
          ]
        : [el("p", "Status: canceled. You don’t need this ride.", "ride-status")])
    );
    const parts = [h, card];
    // 532: a request the service left out is never confirmed as if it were there.
    if (there && answer.missing.length) {
      const check = el("div", undefined, "ride-check");
      check.append(
        el("h4", "Check your confirmation"),
        el("p", "You asked for " + named(answer.missing) + ". The confirmation doesn’t say it."),
        button("Ask them to add it", () => booked(true, there), "vs-primary"),
        button("Leave it pending", () => booked(false, there, true)),
        ...(pending ? [el("p", "It stays pending. Don’t get in a van that can’t take you.", "ride-status")] : [])
      );
      parts.push(check);
    }
    if (home !== null) {
      const ride = R.homeWindow(home),
        back = el("div", undefined, "return-card");
      back.append(
        el("h4", "Ride home"),
        el("p", "From: " + name),
        el("p", "The van comes between " + R.clock(ride.from) + " and " + R.clock(ride.to) + "."),
        el("p", "Status: booked.", "ride-status")
      );
      parts.push(back);
    }
    if (there)
      // A button for each question about the ride, with its answer.
      for (const [label, late] of [
        [
          "When do I go to the door?",
          () => "Be at the door at " + R.clock(win.from) + ". The van can come any time until " + R.clock(win.to) + "."
        ],
        ["What if it’s " + R.clock(win.to + 10) + " and no van?", () => "It’s late. Go inside where it’s warm, and call them."],
        ["What if it comes and I’m not there?", () => "It leaves after " + R.WAIT + " minutes. That counts as a missed ride."]
      ])
        picks.append(
          button(
            label,
            /** Shows the answer. */
            () => {
              out.textContent = late();
            },
            "lesson-answer"
          )
        );
    page.replaceChildren(
      ...parts,
      picks,
      out,
      button("Print it", () => printSheet("My ride", [...card.cloneNode(true).children])),
      ...(there && home !== null ? [button("Cancel only the ride there", () => booked(added, false))] : []),
      /** Cancels the ride. */
      button("Cancel the ride", () => {
        const top = el("h3", "Canceled");
        top.tabIndex = -1;
        page.replaceChildren(
          top,
          el("p", "You told them more than two hours before, so it doesn’t count as a missed ride."),
          button("Book another one", form, "vs-primary")
        );
        top.focus();
      }),
      button("Change it", form)
    );
    h.focus();
  }
  form();
}
