/** ui-living.js — Living on my own: recipes, chores, a grocery trip, a pill organizer (pretend),
 * time skills and money 2.0. Laundry settings use the Sort it engine. */

function openRecipes(id) {
  const dialog = dayWorkspace.open("Recipes");
  dialog.classList.add("lessons", "recipes");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  dialog.append(page);
  const about = (() => {
    try {
      return myToolsKit.restoreTools(localStorage.getItem("practiceworld.mytools.v1")).about;
    } catch {
      return {};
    }
  })();
  const allergies = recipeBook.allergiesFrom(Object.values(about).join(" "));
  /** The recipe book by level. Safety steps are marked with a shield. */
  function list() {
    page.replaceChildren(el("p", "Twenty picture recipes. Safety steps are marked with a shield.", "vs-note"));
    for (const [level, label] of Object.entries(recipeBook.levels)) {
      const box = el("section");
      box.append(el("h3", label));
      const grid = el("div", undefined, "lesson-choices");
      for (const r of recipeBook.recipes.filter(x => x.level === level))
        grid.append(button(r.pic + " " + r.title, () => show(r), "lesson-entry"));
      box.append(grid);
      page.append(box);
    }
  }
  /** One step of a recipe, with allergy warnings first and next and back. */
  function show(r, at = 0) {
    const step = r.steps[at];
    const warn = recipeBook.allergyWarnings(r, allergies);
    const head = el("h3", r.title + " · Step " + (at + 1) + " of " + r.steps.length);
    head.tabIndex = -1;
    const card = el("div", undefined, "vs-step-card recipe-step" + (step.safety ? " is-safety" : ""));
    card.append(el("span", step.pic, "recipe-pic"), el("p", (step.safety ? "🛡️ Safety: " : "") + step.text, "vs-step-label"));
    const nav = el("div", undefined, "vs-actions");
    const back = button("Back", () => show(r, at - 1));
    back.disabled = at === 0;
    nav.append(
      back,
      at < r.steps.length - 1 ? button("Next step", () => show(r, at + 1), "vs-primary") : el("p", "Enjoy your food!", "chapter-finale")
    );
    const tools = el("div", undefined, "day-actions");
    tools.append(
      authoredLineButton("Read aloud", () => step.text),
      button("Add to My day", () => {
        dayWorkspace.addCustom(
          r.title,
          "🍽️",
          r.steps.map(s => ({ label: s.text.slice(0, 40), emoji: s.pic }))
        );
        announce(r.title + " is on your day.");
      }),
      button("Print recipe cards", () => {
        const sheet = el("div", undefined, "recipe-print");
        sheet.append(el("h2", r.title), el("p", "You need: " + r.ingredients.map(i => i[1] + " " + i[0]).join(", ")));
        r.steps.forEach((s, i) => {
          const c = el("div", undefined, "recipe-card");
          c.append(el("span", s.pic), el("strong", i + 1 + ". " + (s.safety ? "Safety: " : "") + s.text));
          sheet.append(c);
        });
        printSheet(r.title, [sheet]);
      }),
      button("Cook it on screen", () => openCookAlong(r.id)),
      button("All recipes", list)
    );
    page.replaceChildren(head);
    if (warn.length)
      page.append(
        el("p", "Allergy reminder: this recipe has " + warn.join(" and ") + ". Check About me and your real plan.", "place-note")
      );
    page.append(el("p", "You need: " + r.ingredients.map(i => i[1] + " " + i[0]).join(", "), "vs-note"), card, nav, tools);
    if (r.level !== "no-cook") page.append(gentleTimer());
    head.focus();
  }
  const pick = id && recipeBook.find(id);
  pick ? show(pick) : list();
}
/** A gentle timer: counts down quietly and says "Done". No red, no alarm unless sounds are on. */
function gentleTimer() {
  const box = el("div", undefined, "gentle-timer");
  let left = 0,
    tick = null;
  const show = el("p", "Timer: off", "timer-readout");
  show.setAttribute("role", "status");
  /** Counts down from `min` minutes in whole minutes. At the end it says "Done", with a soft chime if sounds are on. */
  const run = min => {
    clearInterval(tick);
    left = min * 60;
    tick = setInterval(() => {
      left--;
      show.textContent = left > 0 ? "Timer: " + Math.ceil(left / 60) + " min left" : "Timer: Done";
      if (left <= 0) {
        clearInterval(tick);
        globalThis.soundFx?.play?.("chime");
        announce("The timer is done.");
      }
    }, 1000);
    show.textContent = "Timer: " + min + " min left";
  };
  box.append(
    show,
    ...[1, 2, 5, 10].map(m => button(m + " min", () => run(m))),
    button("Stop timer", () => {
      clearInterval(tick);
      show.textContent = "Timer: off";
    })
  );
  return box;
}

/** A week of chores to fill in, print or add to My day. */
function openChores() {
  const dialog = dayWorkspace.open("Chore chart");
  dialog.classList.add("lessons", "chores");
  const body = el("div");
  dialog.append(body);
  let shown = choreChart.days.findIndex(([d]) => d === ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()]);
  /** The whole chart again, from what is saved. On a phone it shows one day at a time. */
  function draw() {
    const chart = choreChart.load();
    const table = el("table", undefined, "chore-table");
    table.append(el("caption", "My weekly chores"));
    const head = el("tr");
    head.append(el("th", "Chore"), ...choreChart.days.map(([, d]) => el("th", d.slice(0, 3))));
    table.append(head);
    for (const id of choreChart.chores) {
      const a = dayKit.find(id);
      const tr = el("tr");
      tr.append(el("th", a.emoji + " " + a.label));
      for (const [d, day] of choreChart.days) {
        const on = chart[d].includes(id);
        const cell = el("td");
        const b = button(
          on ? "✓" : "",
          () => {
            choreChart.save(choreChart.toggle(choreChart.load(), d, id));
            draw();
            body.querySelector('[data-cell="' + d + id + '"]')?.focus();
          },
          "chore-cell" + (on ? " is-on" : "")
        );
        b.dataset.cell = d + id;
        b.setAttribute("aria-label", a.label + " on " + day);
        b.setAttribute("aria-pressed", String(on));
        cell.append(b);
        tr.append(cell);
      }
      table.append(tr);
    }
    const today = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()];
    const tools = el("div", undefined, "day-actions");
    tools.append(
      button("Add today's chores to My day", () => {
        const list = choreChart.load()[today];
        list.forEach(id => dayWorkspace.addToDay(id));
        announce(list.length ? "Today's chores are on your day." : "No chores picked for today.");
      }),
      button("Print chore chart", () => {
        const sheet = table.cloneNode(true);
        delete sheet.dataset.day;
        printSheet("Chore chart", [sheet]);
      })
    );
    body.replaceChildren(
      el("p", "Tap a box to pick a chore for that day.", "vs-note"),
      weekDays(
        tableScopes(table),
        choreChart.days.map(d => d[1]),
        Math.max(0, shown),
        day => {
          shown = day;
        }
      ),
      table,
      tools
    );
  }
  draw();
}

/** A trip in four parts: make a list, check the budget, shop and pay, then put things away. */
function openGroceryTrip() {
  const G = groceryTrip;
  const dialog = dayWorkspace.open("Grocery trip");
  dialog.classList.add("lessons", "grocery-trip");
  const body = el("div");
  dialog.append(body);
  let list = [],
    budget = 2000,
    cart = [],
    stored = {};
  const stepHead = (n, title) => {
    const h = el("h3", "Step " + n + " of 5: " + title);
    h.tabIndex = -1;
    return h;
  };
  /** Pick what to buy. */
  function makeList() {
    const grid = el("div", undefined, "goal-grid");
    for (const it of G.items) {
      const on = list.includes(it.id);
      const b = button(
        "",
        () => {
          list = on ? list.filter(x => x !== it.id) : [...list, it.id];
          makeList();
          body.querySelector('[data-item="' + it.id + '"]')?.focus();
        },
        "goal-tile" + (on ? " is-on" : "")
      );
      b.dataset.item = it.id;
      b.setAttribute("aria-pressed", String(on));
      b.append(el("span", it.pic, "goal-pic"), el("span", it.label + " " + G.fmt(it.price)));
      grid.append(b);
    }
    const next = button("Check my budget", checkBudget, "vs-primary");
    next.disabled = !list.length;
    body.replaceChildren(stepHead(1, "Make a list"), el("p", "Pick what you need.", "vs-note"), grid, next);
  }
  /** Compares the list with the budget and says in words what is left or over. */
  function checkBudget() {
    const b = G.budget(list, budget);
    const msg = b.over
      ? "That's " + G.fmt(b.total) + ". It's " + G.fmt(-b.left) + " over your " + G.fmt(budget) + " budget. Take something off."
      : "That's " + G.fmt(b.total) + ". You'll have " + G.fmt(b.left) + " left of your " + G.fmt(budget) + " budget.";
    const go = button("Go shopping", shop, "vs-primary");
    go.disabled = b.over;
    body.replaceChildren(
      stepHead(2, "Check the budget"),
      el("p", msg, b.over ? "place-note" : "vs-note"),
      button("Change my list", makeList),
      go
    );
    body.querySelector("h3").focus();
  }
  /** Find the things on the shelf. The order changes with the length of the list. */
  function shop() {
    const shelf = el("div", undefined, "find-scene");
    for (const it of memoryGame.shuffle(G.items, memoryGame.rng(list.length + 7))) {
      const got = cart.includes(it.id);
      const b = button(
        it.pic,
        /** A shelf item: adds it to the cart when it is on the list, otherwise says it isn't. */
        () => {
          if (!list.includes(it.id)) {
            announce(it.label + " isn't on your list.");
            return;
          }
          if (!got) cart.push(it.id);
          shop();
          body.querySelector('[aria-label="' + it.label + '"]')?.focus();
        },
        "find-item" + (got ? " is-found" : "")
      );
      b.setAttribute("aria-label", it.label);
      shelf.append(b);
    }
    const left = list.filter(x => !cart.includes(x)).map(x => G.find(x).label);
    const pay = button("Go to the checkout", checkout, "vs-primary");
    pay.disabled = left.length > 0;
    body.replaceChildren(
      stepHead(3, "Find what's on your list"),
      el("p", left.length ? "Still to find: " + left.join(", ") + "." : "You have everything!", "vs-note"),
      shelf,
      pay
    );
  }
  /** Pay with pretend bills until there is enough. */
  function checkout() {
    const total = G.total(cart);
    let given = 0;
    const status = el("p", "Total: " + G.fmt(total) + ". Hand over money.", "vs-note");
    status.setAttribute("role", "status");
    const bills = el("div", undefined, "lemon-money");
    for (const [c, label] of [
      [2000, "$20 bill"],
      [1000, "$10 bill"],
      [500, "$5 bill"],
      [100, "$1 bill"]
    ])
      bills.append(
        button(
          label,
          () => {
            given += c;
            status.textContent = "Total: " + G.fmt(total) + ". You gave " + G.fmt(given) + ".";
          },
          "lemon-coin"
        )
      );
    const pay = button(
      "Pay",
      () => {
        const r = G.pay(cart, given);
        if (r.ok) {
          announce("Paid. Your change is " + G.fmt(r.change) + ".");
          putAway();
        } else status.textContent = "Add " + G.fmt(r.short) + " more.";
      },
      "vs-primary"
    );
    body.replaceChildren(
      stepHead(4, "Pay"),
      status,
      bills,
      pay,
      button("Start over with money", () => {
        given = 0;
        status.textContent = "Total: " + G.fmt(total) + ". Hand over money.";
      })
    );
  }
  /** Each thing goes to the fridge, the freezer or the cupboard. `held` is the one picked up. */
  function putAway() {
    let held = null;
    const status = el("p", "Put each thing where it goes.", "vs-note");
    status.setAttribute("role", "status");
    const items = el("div", undefined, "sort-items"),
      places = el("div", undefined, "sort-bins");
    /** What is left to put away, and what each place holds. */
    const draw = () => {
      items.replaceChildren(
        ...cart
          .filter(id => !stored[id])
          /** What is still to put away, each as a button to pick up. */
          .map(id => {
            const it = G.find(id);
            const b = button(
              it.pic + " " + it.label,
              () => {
                held = id;
                draw();
                status.textContent = it.label + ": where does it go?";
                places.querySelector("button")?.focus();
              },
              "sort-item"
            );
            b.setAttribute("aria-pressed", String(held === id));
            return b;
          })
      );
      places.replaceChildren(
        /** The fridge, freezer and cupboard. Putting the picked-up item in the wrong place gives a hint. */
        ...G.places.map(([p, label, pic]) =>
          button(
            pic + " " + label,
            () => {
              if (!held) {
                status.textContent = "Pick something first.";
                return;
              }
              const r = G.putAway(held, p);
              if (r.ok) {
                stored[held] = p;
                held = null;
                draw();
                if (cart.every(x => stored[x])) {
                  status.textContent = "All put away. Trip done!";
                  globalThis.practiceEvents?.emit("game-tried", { id: "grocery-trip" });
                } else {
                  status.textContent = "Good. Next one.";
                  items.querySelector("button")?.focus();
                }
              } else status.textContent = "Try another place. " + r.hint;
            },
            "sort-bin-button"
          )
        )
      );
    };
    body.replaceChildren(stepHead(5, "Put things away"), status, items, places);
    draw();
  }
  makeList();
}

/** Filling a pretend pill organizer from a card. It is practice, not medical advice, and names no real medicine. */
function openMedRoutine() {
  const M = medRoutine;
  const dialog = dayWorkspace.open("Pill organizer practice");
  dialog.classList.add("lessons", "med-routine");
  const body = el("div");
  dialog.append(el("p", M.BANNER, "place-note"), body);
  let org = M.empty(),
    day = M.days[0],
    held = null;
  /** The card, the pills and the week of boxes. */
  function draw() {
    const cardBox = el("div", undefined, "med-card");
    cardBox.append(el("h3", "Pretend medicine card"));
    const ul = el("ul");
    for (const [t, label, pic] of M.times)
      ul.append(
        el(
          "li",
          pic +
            " " +
            label +
            ": " +
            (M.card[t].length
              ? M.card[t]
                  .map(id => M.pills.find(p => p.id === id))
                  .map(p => p.pic + " " + p.label)
                  .join(" + ")
              : "nothing")
        )
      );
    cardBox.append(ul);
    const pillRow = el("div", undefined, "lesson-choices");
    for (const p of M.pills) {
      const b = button(
        p.pic + " " + p.label,
        () => {
          held = p.id;
          draw();
        },
        "med-pill"
      );
      b.setAttribute("aria-pressed", String(held === p.id));
      pillRow.append(b);
    }
    const tabs = pageChoices(
      "Day",
      M.days.map(d => [d, d]),
      day,
      k => {
        if (k !== day) {
          day = k;
          draw();
        }
      }
    );
    const slots = el("div", undefined, "med-slots");
    for (const [t, label, pic] of M.times) {
      const b = button(
        "",
        () => {
          if (!held) {
            announce("Pick a pill first.");
            return;
          }
          org = M.toggle(org, day, t, held);
          draw();
          body.querySelector('[data-slot="' + t + '"]')?.focus();
        },
        "med-slot"
      );
      b.dataset.slot = t;
      const inside = org[day][t].map(id => M.pills.find(p => p.id === id).pic).join(" ");
      b.append(el("strong", pic + " " + label), el("span", inside || "empty"));
      b.setAttribute("aria-label", day + " " + label + ": " + (org[day][t].map(id => "Pill " + id).join(", ") || "empty"));
      slots.append(b);
    }
    const result = el("p", undefined, "vs-note");
    result.setAttribute("role", "status");
    const check = button(
      "Check this day",
      () => {
        const r = M.checkDay(org, day);
        result.textContent = r.ok
          ? day + " matches the card. Nice work."
          : "Check: " +
            r.problems
              .map(p => p.label + " should have " + (p.want.length ? p.want.map(x => "Pill " + x).join(" and ") : "nothing"))
              .join("; ") +
            ".";
      },
      "vs-primary"
    );
    body.replaceChildren(
      cardBox,
      el("p", "1. Pick a pill. 2. Tap a time box to add it (tap again to take it out).", "vs-note"),
      pillRow,
      tabs,
      slots,
      check,
      result,
      el("p", "When the bottle is almost empty, call the pharmacy for a refill. Questions? Ask the pharmacist.", "vs-note"),
      button("Practice at the pharmacy", () => {
        dialog.close();
        openTownPlace("pharmacy");
      })
    );
  }
  draw();
}

/** Reading a clock, working out when to leave, and setting an alarm. */
function openTimeSkills() {
  const T = timeSkills;
  const dialog = dayWorkspace.open("Time skills");
  dialog.classList.add("lessons", "time-skills");
  const body = el("div");
  dialog.append(body);
  const tabs = pageChoices(
    "Time practice",
    [
      ["clock", "Set the clock"],
      ["leave", "When do I leave?"],
      ["alarm", "Phone alarm"]
    ],
    "clock",
    k => ({ clock, leave, alarm })[k]()
  );
  dialog.insertBefore(tabs, body);
  /** Draws a clock that shows `h`:`m`. The time is also written beside it, so the drawing is hidden from screen readers. */
  function clockFace(h, m) {
    const a = T.clockAngles(h, m);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 200 200");
    svg.setAttribute("class", "clock-face");
    svg.setAttribute("aria-hidden", "true");
    let marks = "";
    for (let i = 1; i <= 12; i++) {
      const r = (i * Math.PI) / 6;
      marks +=
        '<text x="' +
        (100 + 78 * Math.sin(r)).toFixed(1) +
        '" y="' +
        (106 - 78 * Math.cos(r)).toFixed(1) +
        '" text-anchor="middle" font-size="16" fill="#142b50">' +
        i +
        "</text>";
    }
    svg.innerHTML =
      '<circle cx="100" cy="100" r="95" fill="#fff" stroke="#142b50" stroke-width="5"/>' +
      marks +
      '<line x1="100" y1="100" x2="100" y2="52" stroke="#142b50" stroke-width="7" stroke-linecap="round" transform="rotate(' +
      a.hour +
      ' 100 100)"/>' +
      '<line x1="100" y1="100" x2="100" y2="24" stroke="#0d7a6f" stroke-width="4" stroke-linecap="round" transform="rotate(' +
      a.minute +
      ' 100 100)"/><circle cx="100" cy="100" r="6" fill="#142b50"/>';
    return svg;
  }
  /** Set the hands to a time. `goals` are [hour, minute]. */
  function clock() {
    const goals = [
      [3, 45],
      [8, 30],
      [12, 15],
      [5, 0],
      [10, 10]
    ];
    let g = 0,
      h = 12,
      m = 0;
    /** The face with the hands where they are now. */
    const draw = () => {
      const [gh, gm] = goals[g % goals.length];
      const face = clockFace(h, m);
      const hour = el("input");
      hour.type = "number";
      hour.min = 1;
      hour.max = 12;
      hour.value = h;
      hour.id = "clock-hour";
      const hl = el("label", "Hour", "vs-field");
      hl.append(hour);
      const min = el("input");
      min.type = "number";
      min.min = 0;
      min.max = 55;
      min.step = 5;
      min.value = m;
      min.id = "clock-minute";
      const ml = el("label", "Minutes (5-minute steps)", "vs-field");
      ml.append(min);
      const result = el("p", undefined, "vs-note");
      result.setAttribute("role", "status");
      const update = () => {
        h = Math.min(12, Math.max(1, Number(hour.value) || 12));
        m = Math.min(55, Math.max(0, Math.round((Number(min.value) || 0) / 5) * 5));
        face.replaceWith(clockFace(h, m));
      };
      hour.addEventListener("change", () => {
        update();
        draw();
      });
      min.addEventListener("change", () => {
        update();
        draw();
      });
      const check = button(
        "Check",
        () => {
          const ok = h % 12 === gh % 12 && m === gm;
          result.textContent = ok
            ? "Yes! That's " + T.toWords(gh, gm) + "."
            : "Not yet. The clock shows " + T.toWords(h, m) + ". Try " + T.toWords(gh, gm) + ".";
          if (ok) {
            g++;
            next.hidden = false;
          }
        },
        "vs-primary"
      );
      const next = button("Next time", () => {
        draw();
      });
      next.hidden = true;
      body.replaceChildren(
        el("h3", "Set the clock to " + T.toWords(gh, gm) + " (" + (gh % 12 || 12) + ":" + String(gm).padStart(2, "0") + ")"),
        face,
        el("p", "The clock shows " + T.toWords(h, m) + ".", "clock-says"),
        hl,
        ml,
        check,
        result,
        next
      );
    };
    draw();
  }
  /** "When do I leave?": the start time minus the trip and ten extra minutes. */
  function leave() {
    const form = el("div");
    const start = el("input");
    start.type = "time";
    start.value = "09:00";
    start.id = "leave-start";
    const sl = el("label", "I need to be there at", "vs-field");
    sl.append(start);
    const travel = el("input");
    travel.type = "number";
    travel.min = 0;
    travel.max = 180;
    travel.value = 30;
    travel.id = "leave-travel";
    const tl = el("label", "Travel time (minutes)", "vs-field");
    tl.append(travel);
    const out = el("p", undefined, "vs-note");
    out.setAttribute("role", "status");
    const calc = () => {
      const [h, m] = start.value.split(":").map(Number);
      const r = T.leaveBy(h, m, Number(travel.value) || 0, 10);
      out.textContent = "Leave by " + T.digital(r.h, r.m) + ". That includes 10 extra minutes, just in case.";
    };
    form.append(sl, tl, button("When do I leave?", calc, "vs-primary"), out);
    body.replaceChildren(el("h3", "When do I leave?"), form);
  }
  /** A pretend phone clock to set an alarm on. */
  function alarm() {
    const { frame, screen } = phoneFrame("Clock");
    const t = el("input");
    t.type = "time";
    t.value = "07:00";
    t.id = "alarm-time";
    const l = el("label", "Alarm time", "vs-field");
    l.append(t);
    const out = el("p", undefined, "vs-note");
    out.setAttribute("role", "status");
    screen.append(
      l,
      button(
        "Set alarm",
        () => {
          const [h, m] = t.value.split(":").map(Number);
          out.textContent = "Alarm set for " + T.digital(h, m) + ". (Pretend: no real alarm will ring.)";
        },
        "vs-primary"
      ),
      out
    );
    body.replaceChildren(el("h3", "Set a phone alarm"), frame);
  }
}

/** Pretend money practice: a cash machine, a bill and a savings jar. */
function openMoney2() {
  const M = money2;
  const dialog = dayWorkspace.open("Everyday money");
  dialog.classList.add("lessons", "money2");
  const body = el("div");
  dialog.append(el("p", "Pretend money only. Keep your real PIN private: never tell anyone, and cover the keypad.", "place-note"), body);
  dialog.insertBefore(
    pageChoices(
      "Money practice",
      [
        ["atm", "ATM"],
        ["bill", "Pay a bill"],
        ["jar", "Savings jar"]
      ],
      "atm",
      k => ({ atm, bill, jar })[k]()
    ),
    body
  );
  /** The cash machine. `money2.atm()` holds the rules and `s` is where the visit is now. */
  function atm() {
    let s = M.atm({}, { type: "noop" });
    const screen = el("div", undefined, "atm-screen");
    screen.setAttribute("role", "status");
    const keys = el("div", undefined, "atm-keys");
    const act = a => {
      s = M.atm(s, a);
      draw();
    };
    /** The screen's message and the keys that fit it. */
    const draw = () => {
      screen.textContent = s.screen === "insert" ? "Welcome. Insert your card." : s.message;
      keys.replaceChildren();
      if (s.screen === "insert") keys.append(button("Insert card", () => act({ type: "insert" }), "vs-primary"));
      if (s.screen === "pin") {
        const pin = el("input");
        pin.type = "password";
        pin.inputMode = "numeric";
        pin.maxLength = 4;
        pin.id = "atm-pin";
        pin.autocomplete = "off";
        const l = el("label", "PIN (pretend PIN for practice: " + M.PIN + ")", "vs-field");
        l.append(pin);
        keys.append(
          l,
          button("Enter", () => act({ type: "pin", pin: pin.value }), "vs-primary")
        );
      }
      if (s.screen === "menu")
        keys.append(
          button("Check balance", () => act({ type: "balance" })),
          button("Take out cash", () => act({ type: "withdraw" }), "vs-primary")
        );
      if (s.screen === "amount")
        for (const c of [2000, 4000, 6000, 8000]) keys.append(button("$" + c / 100, () => act({ type: "amount", cents: c })));
      if (s.screen !== "done") keys.append(button("Cancel", () => act({ type: "cancel" }), "atm-cancel"));
      else
        keys.append(
          button("Start again", () => {
            s = M.atm({ balance: s.balance }, { type: "noop" });
            draw();
          })
        );
    };
    body.replaceChildren(el("h3", "ATM"), screen, keys);
    draw();
  }
  /** Read a bill, then type the right amount to pay. */
  function bill() {
    const amount = el("input");
    amount.type = "number";
    amount.step = "0.01";
    amount.min = "0";
    amount.id = "bill-amount";
    const l = el("label", "Amount to pay ($)", "vs-field");
    l.append(amount);
    const out = el("p", undefined, "vs-note");
    out.setAttribute("role", "status");
    body.replaceChildren(
      el("h3", "Pay a bill"),
      el("p", M.bill.company + ": " + (M.bill.amount / 100).toFixed(2) + " due on " + M.bill.due + ".", "vs-note"),
      l,
      button(
        "Pay",
        () => {
          out.textContent = M.payBill(Math.round(Number(amount.value) * 100)).message;
        },
        "vs-primary"
      ),
      out
    );
  }
  /** Saving toward something. The amounts stay on this device. */
  function jar() {
    let j = (() => {
      try {
        return M.cleanJar(JSON.parse(localStorage.getItem(M.KEY) || "null"));
      } catch {
        return M.cleanJar(null);
      }
    })();
    const save = () => {
      try {
        localStorage.setItem(M.KEY, JSON.stringify(j));
      } catch {}
    };
    /** The jar, filled to the share of the goal that is saved. */
    const draw = () => {
      const pct = Math.min(100, Math.round((j.saved / j.target) * 100));
      const bar = el("div", undefined, "jar");
      const fill = el("div", undefined, "jar-fill");
      fill.style.height = pct + "%";
      bar.append(fill);
      bar.setAttribute("aria-hidden", "true");
      const weeks = M.weeksLeft(j, 500);
      body.replaceChildren(
        el("h3", "Savings jar: " + j.goal),
        bar,
        el(
          "p",
          "Saved $" +
            (j.saved / 100).toFixed(2) +
            " of $" +
            (j.target / 100).toFixed(2) +
            "." +
            (weeks ? " Saving $5 a week, that's about " + weeks + " more weeks." : " You reached your goal!"),
          "vs-note"
        ),
        button("Add $5 (pretend)", () => {
          j = M.add(j, 500);
          save();
          draw();
        }),
        button("Add $1 (pretend)", () => {
          j = M.add(j, 100);
          save();
          draw();
        }),
        button("Start over", () => {
          j = M.cleanJar({ goal: j.goal, target: j.target });
          save();
          draw();
        })
      );
    };
    draw();
  }
}
