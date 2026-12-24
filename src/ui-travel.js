"use strict";
/** Travel training: plan a bus trip on a map, read a timetable, and practice what to do on the bus. Fictional town. */
function openTravelTraining() {
  const T = travelKit;
  const dialog = dayWorkspace.open("Travel training");
  dialog.classList.add("lessons", "travel-training");
  const body = el("div");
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
  function select(label, options, value) {
    const field = el("label", label, "vs-field"),
      box = el("select");
    for (const [v, text] of options) {
      const o = el("option", text);
      o.value = v;
      box.append(o);
    }
    box.value = value;
    field.append(box);
    return [field, box];
  }

  function plan() {
    const heading = el("h3", "Plan a trip");
    heading.tabIndex = -1;
    const times = [];
    for (let t = 420; t <= 1020; t += 30) times.push([String(t), T.clock(t)]);
    const [fromField, from] = select("From", stopOptions, "home"),
      [toField, to] = select("To", stopOptions, "jobs"),
      [timeField, when] = select("Leave at", times, "450");
    const mapBox = el("div", undefined, "travel-map-box"),
      out = el("div", undefined, "travel-steps");
    out.setAttribute("aria-live", "polite");
    mapBox.append(drawMap());
    const go = () => {
      const trip = T.plan(from.value, to.value, Number(when.value));
      mapBox.replaceChildren(drawMap(trip ? trip.legs.map(l => l.route) : []));
      if (!trip) {
        out.replaceChildren(
          el("p", from.value === to.value ? "Pick two different places." : "There are no more buses today. Pick an earlier time.")
        );
        return;
      }
      const list = el("ol");
      for (const step of T.steps(trip)) list.append(el("li", step));
      out.replaceChildren(
        el("h4", "Your trip"),
        list,
        el("p", "You arrive at " + T.clock(trip.arrive) + ".", "travel-arrive"),
        button("Print my trip", () => {
          const copy = list.cloneNode(true);
          copy.className = "print-list-steps";
          printSheet("My bus trip: " + T.stops[from.value] + " to " + T.stops[to.value], [copy]);
        })
      );
    };
    const fields = el("div", undefined, "travel-fields");
    fields.append(fromField, toField, timeField);
    body.replaceChildren(
      heading,
      el("p", "Pick where you start, where you are going and when you want to leave.", "vs-note"),
      mapBox,
      fields,
      button("Plan my trip", go, "vs-primary"),
      out
    );
    heading.focus();
  }

  function times() {
    const heading = el("h3", "Read a schedule");
    heading.tabIndex = -1;
    const routeOptions = Object.entries(T.routes).map(([id, r]) => [id, r.name]);
    const [routeField, route] = select("Bus route", routeOptions, "1");
    const stopBox = el("div", undefined, "travel-stops"),
      table = el("div");
    let stopSelect, dirSelect;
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
    const draw = () => {
      const list = T.departures(route.value, stopSelect.value, dirSelect.value === "1").slice(0, 12);
      const t = el("table", undefined, "travel-table");
      t.append(el("caption", T.routes[route.value].name + " at " + T.stops[stopSelect.value] + " · first 12 buses"));
      for (let i = 0; i < list.length; i += 4) {
        const tr = el("tr");
        for (const time of list.slice(i, i + 4)) tr.append(el("td", T.clock(time)));
        t.append(tr);
      }
      table.replaceChildren(t);
    };
    route.addEventListener("change", fillStops);
    const quiz = el("div", undefined, "travel-quiz");
    T.quiz().forEach((q, i) => {
      const set = el("fieldset", undefined, "money-question"),
        feedback = status(),
        right = q.options[0];
      set.append(el("legend", i + 1 + ". " + q.question));
      for (const option of [...q.options].sort(
        (a, b) =>
          T.departures(q.route, q.stop, q.forward).findIndex(t => T.clock(t) === a) -
          T.departures(q.route, q.stop, q.forward).findIndex(t => T.clock(t) === b)
      ))
        set.append(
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

  function ride() {
    const heading = el("h3", "On the bus");
    heading.tabIndex = -1;
    const list = el("div", undefined, "interview-questions");
    const practice = button(
      "Ride the bus",
      () =>
        practiceDoors.bring("rideBus", () => {
          dialog.close();
          openRideBus();
        }),
      "lesson-entry"
    );
    practice.prepend(sceneWithPeople("busride", "practice-thumbnail", ["Player", "Nia"]));
    list.append(practice);
    for (const id of ["bus-late", "missed-stop", "rideshare"]) {
      const story = jobCommunity.stories.find(s => s.id === "skill-" + id);
      const entry = button(
        story.title,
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
