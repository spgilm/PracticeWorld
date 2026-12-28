"use strict";
/** Travel training: plan a bus trip on a map, read a timetable, and practice what to do on the bus. Fictional town. */
function openTravelTraining() {
  const T = travelKit;
  const dialog = dayWorkspace.open("Travel training");
  dialog.classList.add("lessons", "travel-training");
  const body = el("div");
  /** A note that a screen reader reads when it changes. */
  const status = () => {
    const s = el("p", undefined, "lesson-feedback");
    s.setAttribute("role", "status");
    return s;
  };
  const stopOptions = Object.entries(T.stops);
  const tabs = pageChoices(
    "Travel training parts",
    [
      ["plan", "Plan a trip"],
      ["times", "Read a schedule"],
      ["ride", "On the bus"]
    ],
    "plan",
    key => ({ plan, times, ride })[key]()
  );
  dialog.append(tabs, body);

  /** Decorative map; the trip itself is always written out as steps. */
  function drawMap(used = []) {
    const ns = "http://www.w3.org/2000/svg",
      svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 620 320");
    svg.setAttribute("class", "travel-map");
    svg.setAttribute("aria-hidden", "true");
    let html =
      '<rect width="620" height="320" rx="18" fill="#e9f1e4"/><path d="M0 200H620M250 0V320M0 90H620" stroke="#fff" stroke-width="16"/><path d="M500 0Q470 160 620 250" stroke="#b9d7e8" stroke-width="26" fill="none"/>';
    // Each bus route, as a colored line through its stops.
    for (const [id, r] of Object.entries(T.routes)) {
      const points = r.stops.map(s => T.map[s].join(",")).join(" ");
      html +=
        '<polyline points="' +
        points +
        '" fill="none" stroke="' +
        r.color +
        '" stroke-width="' +
        (used.includes(id) ? 12 : 7) +
        '" stroke-linecap="round" stroke-linejoin="round" opacity="' +
        (used.length && !used.includes(id) ? 0.35 : 1) +
        '"/>';
    }
    // Each stop, as a circle with its name.
    for (const [id, [x, y]] of Object.entries(T.map)) {
      html += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#fff" stroke="#203145" stroke-width="4"/>';
      html +=
        '<text x="' +
        (x > 520 ? 610 : x) +
        '" y="' +
        (y - 19) +
        '" text-anchor="' +
        (x > 520 ? "end" : "middle") +
        '" font-size="17" font-weight="700" fill="#203145" stroke="#f6faf3" stroke-width="6" stroke-linejoin="round" paint-order="stroke">' +
        T.stops[id] +
        "</text>";
    }
    svg.innerHTML = html;
    return svg;
  }
  /** A labelled menu with the given options, set to `value`. Returns the label and the menu. */
  function select(label, options, value) {
    const field = el("label", label, "vs-field"),
      box = el("select");
    // Each choice in the menu.
    for (const [v, text] of options) {
      const o = el("option", text);
      o.value = v;
      box.append(o);
    }
    box.value = value;
    field.append(box);
    return [field, box];
  }

  /** One trip written out as steps, with its arrival. A leg already ridden says "Done" and is not repeated. */
  function written(trip) {
    const list = el("ol");
    // Each step of the trip.
    for (const step of T.steps(trip)) list.append(el("li", step));
    return list;
  }
  /** Times to choose from, every 30 minutes, starting at `from`. A declaration, because the first tab opens before this line. */
  function timesFrom(from, to = 1080) {
    const out = [];
    // A time every 30 minutes from `from` to `to`.
    for (let t = from; t <= to; t += 30) out.push([String(t), T.clock(t)]);
    return out;
  }
  /** Plan a trip: from, to, when and whether to change buses, then the choices side by side. */
  function plan() {
    const heading = el("h3", "Plan a trip");
    heading.tabIndex = -1;
    const [fromField, from] = select("From", stopOptions, "home"),
      [toField, to] = select("To", stopOptions, "jobs"),
      [timeField, when] = select("Leave at", timesFrom(420), "450"),
      // 526: more time to change buses can mean the next second bus. The trip never asks for a run.
      [changeField, change] = select(
        "Time to change buses",
        [
          [String(T.TRANSFER), T.TRANSFER + " minutes"],
          ["5", "5 minutes"],
          ["10", "10 minutes"]
        ],
        String(T.TRANSFER)
      );
    const mapBox = el("div", undefined, "travel-map-box"),
      compare = el("div", undefined, "travel-compare"),
      out = el("div", undefined, "travel-steps"),
      way = el("div", undefined, "travel-back");
    out.setAttribute("aria-live", "polite");
    mapBox.append(drawMap());
    const place = id => T.stops[id];
    /** Show one trip: its steps, print, and what to do if the connection is missed or for the way back. */
    function show(trip, title = "Your trip") {
      mapBox.replaceChildren(drawMap(trip.legs.map(l => l.route)));
      const list = written(trip),
        parts = [el("h4", title), list];
      if (trip.arrive !== null) parts.push(el("p", "You arrive at " + T.clock(trip.arrive) + ".", "travel-arrive"));
      parts.push(
        /** Prints the trip's steps. */
        button("Print my trip", () => {
          const copy = list.cloneNode(true);
          copy.className = "print-list-steps";
          printSheet("My bus trip: " + place(trip.legs[0].from) + " to " + place(to.value), [copy]);
        })
      );
      if (trip.missing) {
        // 529: keep the part that can be done, or plan the trip for tomorrow morning instead.
        parts.push(
          el("p", "You can keep the part you can do, or plan for tomorrow morning.", "vs-note"),
          button("Plan for tomorrow morning", () => {
            when.value = "420";
            go();
          })
        );
      } else if (trip.legs.length === 2 && !trip.done) {
        // 528: start the second leg again from the time the rider is really at the transfer stop.
        const hub = trip.legs[1].from,
          [atField, at] = select(
            "I got to " + place(hub) + " at",
            Array.from({ length: 13 }, (_, i) => trip.legs[1].depart + 1 + i * 5).map(t => [String(t), T.clock(t)]),
            String(trip.legs[1].depart + 1)
          );
        const missedBox = el("div", undefined, "travel-missed");
        missedBox.append(
          el("h4", "I missed my connection"),
          atField,
          button("Plan the rest", () => show(T.missed(trip, Number(at.value)), "The rest of your trip"))
        );
        parts.push(missedBox);
      }
      out.replaceChildren(...parts);
      if (!trip.missing && trip.arrive !== null) wayBack(trip);
      else way.replaceChildren();
    }
    /** 530: the way back, at a time the player picks. The trip there stays on the screen. */
    function wayBack(trip) {
      const later = Math.ceil((trip.arrive + 30) / 30) * 30,
        [backField, backAt] = select("Leave for home at", timesFrom(Math.min(later, 1080)), String(Math.min(later + 30, 1080)));
      const answer = el("div");
      answer.setAttribute("aria-live", "polite");
      way.replaceChildren(
        el("h4", "My way back"),
        backField,
        /** Plans the bus back, or says there are no more today. */
        button("Plan my way back", () => {
          const home = T.back(trip, Number(backAt.value), Number(change.value));
          answer.replaceChildren(
            home ? written(home) : el("p", "There are no more buses today. Pick an earlier time."),
            ...(home?.arrive ? [el("p", "You get back at " + T.clock(home.arrive) + ".")] : [])
          );
        }),
        answer
      );
    }
    /** Shows the trips that fit: the bus to take, when it leaves and arrives, and any change of bus. */
    const go = () => {
      const transfer = Number(change.value),
        options = T.choices(from.value, to.value, Number(when.value), transfer);
      compare.replaceChildren();
      way.replaceChildren();
      if (!options.length) {
        const part = from.value !== to.value && T.plan(from.value, to.value, Number(when.value), transfer, true);
        if (part) return show(part, "The part you can do today");
        mapBox.replaceChildren(drawMap());
        out.replaceChildren(
          el("p", from.value === to.value ? "Pick two different places." : "There are no more buses today. Pick an earlier time.")
        );
        return;
      }
      // 527: two departures side by side. Picking one shows exactly the legs on its card.
      if (options.length > 1) {
        /** One trip as a card with a button to use it. */
        const cards = options.map((trip, i) => {
          const card = el("div", undefined, "travel-option"),
            /** Uses this bus and shows its steps. */
            pick = button(i ? "Use the later bus" : "Use this bus", () => {
              // Only the bus chosen is pressed.
              for (const b of compare.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === pick));
              show(trip);
            });
          pick.setAttribute("aria-pressed", String(!i));
          card.append(
            el("h4", (i ? "Later: " : "First: ") + "leave " + T.clock(trip.legs[0].depart)),
            el("p", "Arrive " + T.clock(trip.arrive)),
            el("p", trip.legs.length > 1 ? "Wait " + trip.wait + " minutes at " + place(trip.legs[1].from) : "No change of bus"),
            pick
          );
          return card;
        });
        compare.append(el("h4", "Compare two buses"), ...cards);
      }
      show(options[0]);
    };
    const fields = el("div", undefined, "travel-fields");
    fields.append(fromField, toField, timeField, changeField);
    body.replaceChildren(
      heading,
      el("p", "Pick where you start, where you are going and when you want to leave.", "vs-note"),
      mapBox,
      fields,
      button("Plan my trip", go, "vs-primary"),
      compare,
      out,
      way
    );
    heading.focus();
  }

  /** Read a schedule: choose a route, a stop and a direction, see the next buses, then answer questions about them. */
  function times() {
    const heading = el("h3", "Read a schedule");
    heading.tabIndex = -1;
    const routeOptions = Object.entries(T.routes).map(([id, r]) => [id, r.name]);
    const [routeField, route] = select("Bus route", routeOptions, "1");
    const stopBox = el("div", undefined, "travel-stops"),
      table = el("div");
    let stopSelect, dirSelect;
    /** Fills the stop menu with the stops of the chosen route. */
    const fillStops = () => {
      const r = T.routes[route.value];
      const [sf, s] = select(
        "Stop",
        r.stops.map(id => [id, T.stops[id]]),
        r.stops[0]
      );
      const [df, d] = select(
        "Going toward",
        [
          ["1", T.stops[T.toward(route.value, true)]],
          ["0", T.stops[T.toward(route.value, false)]]
        ],
        "1"
      );
      stopSelect = s;
      dirSelect = d;
      s.addEventListener("change", draw);
      d.addEventListener("change", draw);
      stopBox.replaceChildren(sf, df);
      draw();
    };
    /** The first twelve buses at the chosen stop as a table. */
    const draw = () => {
      const list = T.departures(route.value, stopSelect.value, dirSelect.value === "1").slice(0, 12);
      const t = el("table", undefined, "travel-table");
      t.append(el("caption", T.routes[route.value].name + " at " + T.stops[stopSelect.value] + " · first 12 buses"));
      // Four times to a row.
      for (let i = 0; i < list.length; i += 4) {
        const tr = el("tr");
        // Each time in this row.
        for (const time of list.slice(i, i + 4)) tr.append(el("td", T.clock(time)));
        t.append(tr);
      }
      table.replaceChildren(t);
    };
    route.addEventListener("change", fillStops);
    const quiz = el("div", undefined, "travel-quiz");
    /** One schedule question with its choices and feedback. */
    T.quiz().forEach((q, i) => {
      const set = el("fieldset", undefined, "money-question"),
        feedback = status(),
        right = q.options[0];
      set.append(el("legend", i + 1 + ". " + q.question));
      // Each answer, in the order the buses leave.
      for (const option of [...q.options].sort(
        (a, b) =>
          T.departures(q.route, q.stop, q.forward).findIndex(t => T.clock(t) === a) -
          T.departures(q.route, q.stop, q.forward).findIndex(t => T.clock(t) === b)
      ))
        set.append(
          /** Says whether this is the next bus, and if not, which is. */
          button(option, () => {
            feedback.textContent =
              option === right
                ? "Yes! The next bus is at " + right + "."
                : "Not quite. Look for the first time that is the same or later than now. It is " + right + ".";
          })
        );
      set.append(feedback);
      quiz.append(set);
    });
    const fields = el("div", undefined, "travel-fields");
    fields.append(routeField, stopBox);
    body.replaceChildren(
      heading,
      el("p", "A schedule shows when the bus leaves each stop. Find now, then look for the next time.", "vs-note"),
      fields,
      table,
      el("h4", "Try it"),
      quiz
    );
    fillStops();
    heading.focus();
  }

  /** On the bus: ride a practice bus, and questions about what to do on board. */
  function ride() {
    const heading = el("h3", "On the bus");
    heading.tabIndex = -1;
    const list = el("div", undefined, "interview-questions");
    const practice = button(
      "Ride the bus",
      /** Closes this and opens Ride the bus, once it is loaded. */
      () =>
        /** Closes this and opens Ride the bus. */
        practiceDoors.bring("rideBus", () => {
          dialog.close();
          openRideBus();
        }),
      "lesson-entry"
    );
    practice.prepend(sceneWithPeople("busride", "practice-thumbnail", ["Player", "Nia"]));
    list.append(practice);
    // A button for each bus story.
    for (const id of ["bus-late", "missed-stop", "rideshare"]) {
      const story = jobCommunity.stories.find(s => s.id === "skill-" + id);
      const entry = button(
        story.title,
        /** Closes this and opens the story. */
        () => {
          dialog.close();
          openSkillsPractice(id);
        },
        "lesson-entry"
      );
      entry.prepend(sceneWithPeople(story.setting, "practice-thumbnail", story.cast));
      list.append(entry);
    }
    body.replaceChildren(
      heading,
      el("p", "Practice what to do when a trip doesn’t go as planned.", "vs-note"),
      list,
      el("p", "Tip: keep a card in your wallet with your address and a trusted phone number.", "vs-note")
    );
    heading.focus();
  }
}
