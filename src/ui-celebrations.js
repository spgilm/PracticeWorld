/** ui-celebrations.js — Pick what you celebrate, see it in your town, and plan a small party (roadmap item 158). */
const celebrationState = {
  /** The celebrations chosen and the birthday, saved on this device. */
  load() {
    try {
      return celebrations.clean(JSON.parse(localStorage.getItem(celebrations.KEY) || "null"));
    } catch {
      return celebrations.clean(null);
    }
  },
  /** Keeps the picks on this device. */
  save(s) {
    try {
      localStorage.setItem(celebrations.KEY, JSON.stringify(celebrations.clean(s)));
    } catch {
      announce("This browser is not saving right now.");
    }
  }
};
/** Hangs decorations on a street picture when something the person picked is near. */
function decorateTown(svg, today = new Date()) {
  const now = celebrations.current(celebrationState.load(), today)[0];
  if (!svg || !now) return null;
  svg.querySelector(".celebration-art")?.remove();
  const holder = document.createElementNS("http://www.w3.org/2000/svg", "g"),
    people = svg.querySelector(".scene-people");
  holder.innerHTML = celebrations.art(now.item);
  if (people) people.before(holder);
  else svg.append(holder);
  return now;
}
/** Pick what you celebrate. Your town is decorated for it, and nothing is assumed. */
function openCelebrations() {
  const C = celebrations,
    dialog = dayWorkspace.open("What I celebrate"),
    page = el("div");
  dialog.classList.add("lessons", "celebrations");
  dialog.append(page);
  let state = C.clean(celebrationState.load());
  const save = () => celebrationState.save(state);
  const date = d => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  /** When this one comes round next. */
  function next(item) {
    const now = new Date(),
      at = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    // Last year, this year, then next year: the first time it hasn't ended yet.
    for (const y of [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1]) {
      const s = C.startOf(item, y, state.birthday);
      if (s && at - s < item.days * 864e5) return s;
    }
    return null;
  }
  /** Every celebration, to pick or take off. */
  function list(focus) {
    const grid = el("div", undefined, "celebrate-list");
    // A card for each celebration, with a box to choose it and when it comes.
    for (const item of C.list) {
      const on = state.picks.includes(item.id),
        box = el("section", undefined, "celebrate-card"),
        label = el("label"),
        check = el("input"),
        when = next(item);
      check.type = "checkbox";
      check.checked = on;
      check.dataset.celebration = item.id;
      /** Chooses this celebration, or takes it off, and draws the list again. */
      check.onchange = () => {
        state.picks = check.checked ? [...state.picks, item.id] : state.picks.filter(x => x !== item.id);
        save();
        list(item.id);
        announce(check.checked ? item.name + " will show in your town." : item.name + " won’t show.");
      };
      label.append(check, el("span", item.pic, "pick-pic"), el("strong", item.name));
      box.append(label, el("p", item.about));
      if (item.id === "birthday" && on) {
        const m = el("select"),
          d = el("select"),
          row = el("div", undefined, "birthday-row"),
          ml = el("label", "Month", "vs-field"),
          dl = el("label", "Day", "vs-field");
        m.append(
          new Option("Pick", ""),
          ...Array.from(
            { length: 12 },
            (_, i) => new Option(new Date(2024, i, 1).toLocaleDateString("en-US", { month: "long" }), String(i + 1).padStart(2, "0"))
          )
        );
        d.append(
          new Option("Pick", ""),
          ...Array.from({ length: 31 }, (_, i) => new Option(String(i + 1), String(i + 1).padStart(2, "0")))
        );
        const [a = "", b = ""] = state.birthday.split("-");
        m.value = a;
        d.value = b;
        /** Saves the birthday once both month and day are chosen. */
        m.onchange = d.onchange = () => {
          if (m.value && d.value) {
            state.birthday = m.value + "-" + d.value;
            save();
          }
        };
        ml.append(m);
        dl.append(d);
        row.append(ml, dl);
        box.append(row);
      }
      if (when)
        box.append(el("p", "Next: " + (item.around ? "about " : "") + date(when) + (item.evening ? ", in the evening" : ""), "vs-note"));
      grid.append(box);
    }
    const scene = sceneWithPeople("street", "role-scene", ["Player", "Morgan"]),
      now = C.current(state, new Date())[0],
      shown = now?.item || (focus && state.picks.includes(focus) ? C.find(focus) : null);
    if (shown) {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.innerHTML = C.art(shown);
      scene.append(g);
    }
    const { scene: side, words } = storySpread(
      page,
      el("p", "Pick any, or none. Your town stays plain until you choose. Decorations go up a week before.")
    );
    side.append(scene, ...(shown ? [el("p", "This is how " + shown.name + " looks in your town.", "vs-note")] : []));
    words.append(grid, button("Plan a small party", party, "vs-primary"));
    if (focus) grid.querySelector('[data-celebration="' + focus + '"]').focus();
  }
  /** Plan a small party, one question at a time. */
  function party() {
    const picks = {},
      h = el("h3", "Plan a small party");
    h.tabIndex = -1;
    let at = 0;
    const box = el("div");
    /** The question the person is on. */
    const draw = () => {
      const p = C.party[at],
        top = el("h4", at + 1 + " of " + C.party.length + ": " + p.title),
        nav = el("div", undefined, "day-actions");
      top.tabIndex = -1;
      picks[p.id] ??= [];
      if (at)
        nav.append(
          /** Back one step of the party plan. */
          button("Back", () => {
            at--;
            draw();
          })
        );
      nav.append(
        button(
          at < C.party.length - 1 ? "Next" : "See my plan",
          /** On to the next step, or to the plan after the last one. */
          () => {
            if (at < C.party.length - 1) {
              at++;
              draw();
            } else plan();
          },
          "vs-primary"
        )
      );
      box.replaceChildren(
        top,
        pickRow(
          p.title,
          p.picks.map(([pic, t]) => [t, t, pic]),
          () => picks[p.id],
          /** Picks this, or takes it back. */
          t => {
            picks[p.id] = picks[p.id].includes(t) ? picks[p.id].filter(x => x !== t) : [...picks[p.id], t];
          },
          true
        ),
        nav
      );
      top.focus();
    };
    /** The finished plan as a list. */
    const plan = () => {
      const top = el("h4", "My party plan"),
        ul = el("ul", undefined, "party-plan"),
        all = C.party.flatMap(p => picks[p.id].map(t => [p.picks.find(x => x[1] === t)[0], t]));
      top.tabIndex = -1;
      // Each thing picked for the party.
      for (const [pic, t] of all) ul.append(el("li", pic + " " + t));
      const tools = el("div", undefined, "day-actions");
      tools.append(
        button("Print it", () => printSheet("My party plan", [ul.cloneNode(true)])),
        /** Puts the party on My day as a routine with up to 8 steps. */
        button("Add it to My day", () => {
          if (!all.length) {
            announce("Pick something first.");
            return;
          }
          try {
            dayWorkspace.addCustom(
              "My party",
              "🎉",
              all.slice(0, 8).map(([emoji, label]) => ({ label: label.slice(0, 40), emoji }))
            );
            announce("My party is on your day.");
          } catch (error) {
            announce(error.message);
          }
        }),
        /** Starts the plan again from the first step. */
        button("Change it", () => {
          at = 0;
          draw();
        }),
        button("Back", () => list(), "vs-primary")
      );
      box.replaceChildren(top, all.length ? ul : el("p", "A party can be very small. Even one friend and one cake."), tools);
      top.focus();
    };
    page.replaceChildren(h, box);
    draw();
  }
  list();
}
