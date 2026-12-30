/**
 * ui-street.js — Walk down Main Street, pack for the weather and book a ride (roadmap items 121–123, 128 and 741–745).
 * The town map and the pretend map app are in ui-town-map.js.
 */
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
/** Where the player stands on the street, the door they marked and where they are going, kept while the page is open. */
let streetState = null;
/** The picture on a door's sign, as a small picture of its own. Used on the map, on the way there and on paper. */
const signPicture = (id, cls = "sign-picture") =>
  svgNode("svg", { viewBox: "44 5 44 36", "aria-hidden": "true", class: cls }, streetArt.sign(id));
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
  // A closed sidewalk is only for one walk.
  streetState = { ...streetState, closed: undefined, note: "" };
  let packed = streetState.packed || "",
    // Whether Walk left and Walk right go to the next door or to the next corner.
    by = "door",
    // Clues to follow, or null. Nothing is counted and any clue can be skipped.
    trail = null;
  const hunt = el("div", undefined, "street-clue");
  hunt.setAttribute("role", "status");
  // What just happened on the way, such as a closed sidewalk, and how far it still is.
  const news = el("div", undefined, "street-news"),
    trip = el("div", undefined, "street-trip");
  news.setAttribute("role", "status");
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
    front = svgNode("g", { class: "street-weather" }, townWeather.art(now.weather)),
    // The flag on the marked door, and the closed part of the sidewalk.
    flag = svgNode("g", {}, streetArt.flag),
    barrier = svgNode("g", {}, streetArt.barrier);
  svg.append(far, hills, near, me, front);
  if (still) svg.classList.add("is-still");
  // Out walking: the people whose day has them on the street now, between the doors.
  const out = townPeople.at("street", now.phase),
    spots = out.map((name, i) => ({ name, door: (i * 7 + day) % S.doors.length }));
  /** A person's figure with the mouth closed, for walking down the street. `look` turns the head to the left or right. */
  const body = (name, doing, look) => {
    const p = characterIllustration(name, "listening", undefined, undefined, doing, look);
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
    const marked = S.doors.findIndex(d => d.id === streetState.mark);
    if (marked >= 0) {
      flag.setAttribute("transform", "translate(" + (S.xOf(marked) + 40) + " 62)");
      near.append(flag);
    } else flag.remove();
    if (S.isClosed(streetState)) {
      barrier.setAttribute("transform", "translate(" + (S.xOf(streetState.closed) + S.SPACE / 2) + " 262)");
      near.append(barrier);
    } else barrier.remove();
  };
  /** Draws the player, with what they carry, looking the way they walk. */
  const drawMe = () => {
    const look = streetState.face ? S.around(streetState).way : undefined;
    me.innerHTML = '<g transform="translate(0 132) scale(.27)">' + body("Player", packed || undefined, look) + "</g>";
  };
  drawMe();
  /** Moves along the street and says what is here now. */
  function step(change, focus) {
    const old = streetState.at,
      face = streetState.face;
    streetState = { ...change(streetState), packed };
    if (streetState.face !== face) drawMe();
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
  const left = button("Walk left", () => step(s => S.walk(s, -1, by)), "street-step"),
    right = button("Walk right", () => step(s => S.walk(s, 1, by)), "street-step");
  /** Why the walk stopped (743, 745). A closed sidewalk offers the way around and the way back. */
  function tell() {
    const note = streetState.note,
      goal = streetState.goal && townMap.the(streetState.goal);
    news.replaceChildren();
    if (note === "end")
      news.append(el("p", "This is the end of Main Street. Walk " + (S.facing(streetState) > 0 ? "left" : "right") + " to go back."));
    if (note === "around") news.append(el("p", "You crossed, walked past the closed part and crossed back."));
    if (note !== "closed") return;
    const row = el("div", undefined, "day-actions"),
      back = streetState.at <= streetState.closed ? "left" : "right";
    row.append(
      button("Cross and go around", () => step(S.detour, true), "vs-primary"),
      button("Go back " + back, () => step(s => S.walk(s, back === "left" ? -1 : 1), true))
    );
    news.append(el("p", "The sidewalk is closed here." + (goal ? " You can still get to " + goal + "." : " Don’t walk in the road.")), row);
  }
  /** How far it still is (744): the signs of the doors on the way, and the same in words. */
  function drawTrip() {
    const far = S.toGo(streetState);
    trip.replaceChildren();
    trip.hidden = !far;
    if (!far) return;
    const name = S.doors.find(d => d.id === streetState.goal).name,
      row = el("div", undefined, "street-signs"),
      doors = far.count + (far.count === 1 ? " door" : " doors") + " to the " + far.way;
    row.setAttribute("aria-hidden", "true");
    // The sign of each door on the way, at most five, and always the one they are going to.
    const shown = far.doors.length > 6 ? [...far.doors.slice(0, 4), null, far.doors.at(-1)] : far.doors;
    for (const id of shown) row.append(id ? signPicture(id) : el("span", "+" + (far.doors.length - 5), "street-more"));
    if (far.way === "left") row.classList.add("is-left");
    trip.append(
      el(
        "p",
        far.count ? (far.behind ? "You walked past it. Turn around. " : "") + name + ": " + doors + "." : "You’re there: " + name + "."
      ),
      ...(far.count ? [row] : []),
      button(far.count ? "Stop going there" : "Done", () => {
        streetState = { ...streetState, goal: undefined };
        where.value = "";
        draw();
        info.querySelector("h3").focus();
      })
    );
  }
  /** What is at the current door: the place, whether it is open, who is there and who is nearby. */
  function draw() {
    const door = S.doors[streetState.at],
      open = townPeople.isOpen(door.id, now.phase),
      who = townPeople.at(door.id, now.phase),
      near = spots.filter(s => s.door === streetState.at).map(s => s.name),
      h = el("h3", door.name);
    h.tabIndex = -1;
    // Which hand the doors are on, and the sign to look for next (742).
    const look = S.around(streetState, by),
      lines = [
        el(
          "p",
          "The sign shows " +
            S.signs[door.id] +
            ". The doors are on your " +
            look.side +
            "." +
            (look.ahead
              ? " Ahead of you: " + townMap.the(look.ahead) + ". Look for " + S.signs[look.ahead] + "."
              : " The street ends here."),
          "street-around"
        )
      ];
    tell();
    drawTrip();
    drawMark();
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
      button(door.id === "home" ? "Go home" : "Go in", () => openDoor(door.id), "vs-primary street-enter"),
      // One press back to the door someone marked, from anywhere on the street (741).
      ...(streetState.mark && streetState.mark !== door.id
        ? [button("Back to " + townMap.the(streetState.mark), () => step(s => S.goTo(s, s.mark), true), "street-back")]
        : [])
    );
  }
  // Find my way: how far one press walks, turning round, a marked door, a place to walk to and a closed sidewalk.
  const help = el("details", undefined, "street-tool street-help"),
    where = el("select"),
    whereLabel = el("label", "Walk to", "vs-field"),
    mark = button("", () => {
      const here = S.doors[streetState.at].id;
      streetState = { ...streetState, mark: streetState.mark === here ? undefined : here };
      place();
      draw();
      announce(streetState.mark ? "There’s a flag on " + townMap.the(here) + "." : "The flag is gone.");
    });
  /** Says what the flag button does at this door. */
  function drawMark() {
    const here = S.doors[streetState.at].id;
    mark.textContent = streetState.mark === here ? "Take the flag away" : "Put a flag on this door";
  }
  where.append(new Option("Nowhere special", ""));
  // Every door, as a place to walk to.
  for (const d of S.doors) where.append(new Option(d.name, d.id));
  where.value = streetState.goal || "";
  /** Shows the way to this door on every step. */
  where.onchange = () => {
    streetState = { ...streetState, goal: where.value || undefined };
    draw();
  };
  whereLabel.append(where);
  const ways = el("div", undefined, "day-actions");
  ways.append(
    button("Turn around", () => step(S.turn, true)),
    mark,
    button("Practice a closed sidewalk", () => {
      step(S.close);
      news.replaceChildren(el("p", "Part of the sidewalk is closed today. Keep walking, and see what you can do."));
      view.scrollIntoView?.({ block: "nearest" });
    })
  );
  help.append(
    el("summary", "Find my way"),
    whereLabel,
    el("h4", "One press walks to"),
    pickRow(
      "One press walks to",
      [
        ["door", "The next door"],
        ["corner", "The next corner"]
      ],
      () => [by],
      v => {
        by = v;
        draw();
      }
    ),
    ways
  );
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
  // Clear weather is named after the time of day, so the words fit the sky in the picture.
  const clear = now.weather.id === "sun" && { evening: "🌙 It’s a clear evening.", night: "🌙 It’s a clear night." }[now.phase],
    sky = el("p", (clear || now.weather.pic + " " + now.weather.say) + " ", "street-sky"),
    tools = el("div", undefined, "day-actions");
  tools.append(
    /** Opens the packing game for today's weather. */
    button("What should I bring?", () =>
      /** The player carries what was packed. */
      openPacking(now.weather, thing => {
        packed = thing || "";
        streetState = { ...streetState, packed };
        drawMe();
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
  words.append(hunt, news, trip, info, help, list, tools);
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
    step(s => S.walk(s, e.key === "ArrowRight" ? 1 : -1, by), true);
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
