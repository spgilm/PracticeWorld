/**
 * ui-town-map.js — The town map and the pretend map app (roadmap items 129, 138 and 746–750). The street with its doors
 * is in ui-street.js, and the ways between places are in town-map.js.
 */
/**
 * What someone was looking at on the map (749): the part of the town, the kind of place they picked in the key and the
 * place they chose. It is kept while the page is open, so the map looks the same after a visit.
 */
let mapView = { part: "all", key: "", goal: "" };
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
      '<rect width="720" height="480" fill="#a6db88"/><path d="M0 60Q200 20 380 70T720 40V0H0Z" fill="#8fce72"/><ellipse cx="560" cy="438" rx="96" ry="30" fill="#4fb8ef"/><path d="' +
      cross +
      '" stroke="#e6bd73" stroke-width="13" stroke-dasharray="7 6" fill="none"/><path d="' +
      main +
      '" stroke="#535f8f" stroke-width="26" fill="none" stroke-linejoin="round"/><path d="' +
      main +
      '" stroke="#ffd65c" stroke-width="2.4" stroke-dasharray="12 12" fill="none"/>' +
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
            ')"><circle r="17" fill="#2f9e52"/><circle cx="-6" cy="-6" r="8" fill="#5cc46f"/></g>'
        )
        .join("")
    );
  }
  /**
   * The town map: a pin for each place, ways to look at it, and the same places as a list.
   * @param {string} [focus] The pin to put the focus on.
   * @param {string} [open] "part" or "key", for the tool that was just used, so it stays open.
   */
  function map(focus, open) {
    const box = el("div", undefined, "map-picture"),
      town = el("div", undefined, "map-town"),
      list = el("div", undefined, "street-door-list"),
      h = el("h3", "Where do you want to go?"),
      kind = M.keys.find(k => k.id === mapView.key),
      [part, right, down] = M.parts[mapView.part],
      closer = mapView.part !== "all";
    h.tabIndex = -1;
    town.append(svgNode("svg", { viewBox: "0 0 720 480", preserveAspectRatio: "none", "aria-hidden": "true" }, roads()));
    if (closer) {
      // The town is drawn larger, and moved so that this part of it shows.
      box.classList.add("is-closer");
      town.style.width = town.style.height = M.ZOOM * 100 + "%";
      town.style.left = -right * (M.ZOOM - 1) * 100 + "%";
      town.style.top = -down * (M.ZOOM - 1) * 100 + "%";
    }
    box.append(town);
    /** What a screen reader says after a place's name. */
    const about = d =>
      (d.id === here ? ", you are here" : "") + (been.has(d.id) ? ", visited" : "") + (d.id === mapView.goal ? ", the one you picked" : "");
    /** One map pin, placed by the place's position. */
    S.doors.forEach((d, i) => {
      const inKind = !kind || kind.places.includes(d.id);
      // The list has the places the map shows, so looking closer makes both shorter.
      if (!M.inPart(i, mapView.part)) return;
      if (inKind) list.append(button(d.name + (d.id === here ? " (you are here)" : ""), () => card(d.id)));
      const p = M.place(i),
        b = button("", () => card(d.id), "map-pin");
      b.dataset.pin = d.id;
      b.style.left = p.x + "%";
      b.style.top = p.y + "%";
      b.append(signPicture(d.id));
      if (closer) b.append(el("span", d.name, "map-name"));
      b.setAttribute("aria-label", d.name + about(d));
      b.classList.toggle("is-visited", been.has(d.id));
      b.classList.toggle("is-here", d.id === here);
      b.classList.toggle("is-goal", d.id === mapView.goal);
      b.classList.toggle("is-other", !inKind);
      town.append(b);
    });
    if (!list.children.length) list.append(el("p", "There are none in this part of the town. Look at another part, or at the whole town."));
    const { scene, words } = storySpread(page, h),
      /** Changes what the map shows and draws it again, with the focus on the same button. */
      look = (change, id) => {
        mapView = { ...mapView, ...change };
        map(undefined, Object.keys(change)[0]);
        page.querySelector('.map-looks [data-value="' + id + '"]')?.focus();
      },
      looks = el("div", undefined, "map-looks"),
      nearer = el("details", undefined, "street-tool"),
      key = el("details", undefined, "street-tool");
    nearer.open = closer || open === "part";
    key.open = Boolean(kind) || open === "key";
    nearer.append(
      el("summary", "Look closer"),
      pickRow(
        "Part of the town",
        Object.entries(M.parts).map(([id, [name]]) => [id, name]),
        () => [mapView.part],
        id => look({ part: id }, id)
      )
    );
    key.append(
      el("summary", "Map key"),
      keyRow(id => look({ key: mapView.key === id ? "" : id }, id)),
      ...(kind ? [el("p", kind.name + ": " + kind.places.map(M.nameOf).join(", ") + ".", "map-key-names")] : [])
    );
    looks.append(nearer, key);
    if (closer || kind || mapView.goal)
      looks.append(
        button("Show the whole town again", () => {
          mapView = { part: "all", key: "", goal: "" };
          map();
          announce("The whole town.");
        })
      );
    scene.append(
      el("p", closer ? part + " of the town." : "Tap a place on the map, or pick it from the list. A flag means you’ve been there."),
      box,
      looks
    );
    words.append(
      button("Meet a friend", () => meet()),
      el("h4", kind ? kind.name : "The same places as a list"),
      list
    );
    ((focus && box.querySelector('[data-pin="' + focus + '"]')) || h).focus();
  }
  /** The key: a button for each kind of place, with the sign that stands for it (748). */
  function keyRow(pick) {
    const row = pickRow(
      "Map key",
      M.keys.map(k => [k.id, k.name]),
      () => [mapView.key],
      pick
    );
    row.classList.add("has-pictures", "map-keys");
    // The sign of the first place of each kind, over its name.
    M.keys.forEach((k, i) => row.children[i].prepend(signPicture(k.places[0], "sign-picture pick-pic")));
    return row;
  }
  /**
   * Two places to meet a friend (747): how far each one is for both of you. The two stand side by side in the same words,
   * and none is called better.
   */
  function meet(friend = M.friends[0], spots = ["cafe", "library"]) {
    const h = el("h3", "Where will you meet?"),
      [name, home] = friend,
      say = el("p", undefined, "task-say"),
      cards = el("div", undefined, "meet-spots");
    h.tabIndex = -1;
    say.setAttribute("role", "status");
    /** How far a place is, in words and as steps to count. */
    const far = (who, from, to) => {
      const n = M.legs(from, to),
        line = el("p", who + ": " + (n ? n + (n === 1 ? " place" : " places") + " away" : "already there")),
        steps = el("span", "●".repeat(n), "meet-steps");
      steps.setAttribute("aria-hidden", "true");
      line.append(steps);
      return line;
    };
    // The two spots, each with a menu to change it.
    spots.forEach((spot, i) => {
      const box = el("div", undefined, "meet-spot"),
        pick = el("select"),
        label = el("label", i ? "Second place" : "First place", "vs-field");
      for (const d of S.doors) if (d.id !== spots[1 - i]) pick.append(new Option(d.name, d.id));
      pick.value = spot;
      /** Changes this spot and keeps the other one. */
      pick.onchange = () => {
        meet(friend, i ? [spots[0], pick.value] : [pick.value, spots[1]]);
        page.querySelectorAll(".meet-spot select")[i].focus();
      };
      label.append(pick);
      box.append(
        label,
        signPicture(spot),
        far("Me", here, spot),
        far(name, home, spot),
        button("Meet at " + M.the(spot), () => {
          say.textContent = "You and " + name + " meet at " + M.the(spot) + ". You can still change it.";
        })
      );
      cards.append(box);
    });
    const { words, scene } = storySpread(page, h);
    scene.append(
      el("p", "You are at " + M.the(here) + ". " + name + " is at " + M.the(home) + "."),
      pickRow(
        "Who will you meet?",
        M.friends.map(([n]) => [n, n]),
        () => [name],
        n => {
          meet(
            M.friends.find(f => f[0] === n),
            spots
          );
          page.querySelector('.pick-row [data-value="' + n + '"]').focus();
        }
      )
    );
    words.append(
      cards,
      say,
      button("Back to the map", () => map())
    );
    h.focus();
  }
  /** A place's card: who is there now, how many stories it has, and ways to get there. */
  function card(id) {
    mapView = { ...mapView, goal: id };
    const h = el("h3", M.nameOf(id)),
      stop = el("select"),
      stopLabel = el("label", "Stop somewhere on the way", "vs-field"),
      who = townPeople.at(id, phase),
      ways = el("div", undefined, "lesson-choices"),
      count = globalThis.storyList?.groups[id]?.length || 0;
    h.tabIndex = -1;
    // A stop on the way (746), for someone who walks. The place they are going to stays the same.
    stop.append(new Option("No stop", ""));
    for (const d of S.doors) if (d.id !== here && d.id !== id) stop.append(new Option(d.name, d.id));
    stopLabel.append(stop);
    // A button for each way to get there: walk, bus or ride, with how long it takes.
    for (const o of M.options(here, id))
      ways.append(
        button(
          { walk: "🚶 ", bus: "🚌 ", ride: "🚐 " }[o.id] + o.name + " · about " + o.minutes + " minutes. " + o.text,
          () => go(o.id, id, stop.value),
          "lesson-answer"
        )
      );
    storySpread(page, h).words.append(
      ...(who.length ? [el("p", "Here now: " + who.join(", ") + ".")] : []),
      ...(count ? [el("p", "Stories to practice: " + count + ".")] : []),
      ...(id === here
        ? [el("p", "You’re already here."), button("Go in", () => openDoor(id), "vs-primary")]
        : [el("h4", "How will you go?"), ways, stopLabel]),
      button("Back to the map", () => map(id))
    );
    h.focus();
  }
  /** Goes to a place the chosen way. Walking opens the street with directions; the bus shows its steps before going in. */
  function go(way, id, stop) {
    if (way === "walk") {
      dialog.close();
      openStreet(here);
      openMapApp(here, id, stop);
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
/**
 * A pretend map app: pick a place, follow the steps, notice a wrong turn and tell someone where you are.
 * @param {string} [from] Where someone starts.
 * @param {string} [to] Where they are going. Without it, they pick a place first.
 * @param {string} [via] A place to stop at on the way.
 */
function openMapApp(from = "home", to, via) {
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
  /** The route as a line on the map, with the signs of the places on it and a dot for where the person is. */
  function line(path, at) {
    /** Where a place is on the map, in pixels. */
    const spot = id => {
        const p = M.place(M.index(id));
        return [p.x * 7.2, p.y * 4.8];
      },
      [x, y] = spot(at),
      goal = path.at(-1);
    /** One place's sign on a small plate. Places on the way stand out, and the goal has a red edge. */
    const plate = id => {
      const [px, py] = spot(id),
        on = path.includes(id);
      return (
        '<g transform="translate(' +
        (px - 38) +
        " " +
        (py - 31) +
        ')"' +
        (on ? "" : ' opacity=".38"') +
        '><rect width="76" height="62" rx="14" fill="#ffffff" stroke="' +
        (id === goal ? "#e5432f" : on ? "#1557b0" : "#5f72a6") +
        '" stroke-width="' +
        (on ? 6 : 3) +
        '"/><g transform="translate(-41 -.5) scale(1.2)">' +
        streetArt.sign(id) +
        "</g></g>"
      );
    };
    return svgNode(
      "svg",
      { viewBox: "0 0 720 480", "aria-hidden": "true", class: "route-map" },
      '<rect width="720" height="480" rx="18" fill="#a6db88"/>' +
        [0, 1, 2, 3]
          .map(r => '<path d="M60 ' + (72 + r * 112.8) + 'H660" stroke="#eef3fb" stroke-width="18" stroke-linecap="round"/>')
          .join("") +
        '<polyline points="' +
        path.map(id => spot(id).join()).join(" ") +
        '" fill="none" stroke="#1557b0" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>' +
        S.doors.map(d => plate(d.id)).join("") +
        '<circle cx="' +
        (x + 34) +
        '" cy="' +
        (y - 28) +
        '" r="24" fill="#1f7fe6" opacity=".3"/><circle cx="' +
        (x + 34) +
        '" cy="' +
        (y - 28) +
        '" r="14" fill="#1f7fe6" stroke="#fff" stroke-width="5"/>'
    );
  }
  /** Prints only this way (750): the sign and name of each place on it, in order, and the place at the end. */
  function printTrail(path, stop) {
    const strip = el("ol", undefined, "print-trail");
    for (const id of path) {
      const li = el("li"),
        end = id === path.at(-1);
      li.append(
        signPicture(id),
        el("strong", M.nameOf(id)),
        el("span", id === path[0] ? "Start here." : end ? "You’re there." : id === stop ? "Stop here first." : "Walk past it.")
      );
      strip.append(li);
    }
    printSheet("My way to " + M.the(path.at(-1)), [strip]);
  }
  /** Follow directions one turn at a time. Once, a wrong turn may happen to practice getting back. */
  function follow(goal, begin = from, mayTurn = true, stop) {
    const route = M.withStop(begin, stop, goal),
      steps = route.steps,
      // With a stop there is already something to remember, so no wrong turn comes on top of it.
      wrong = mayTurn && !route.stop ? M.wrongTurn(begin, goal) : null;
    let at = 0,
      here = begin;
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
            s.stop ? "Go on to " + M.the(goal) : "I walked there",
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
        line(route.path, here),
        el("p", s.text, "fix-text"),
        authoredLineButton("Read aloud", () => s.text),
        nav,
        all,
        button("Print this way", () => printTrail(route.path, route.stop)),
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
  to ? follow(to, from, true, via) : pick();
}
