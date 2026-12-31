/** ui-living.js — Living on my own: recipes, chores, a grocery trip, a pill organizer (pretend),
 * time skills and money 2.0. Laundry settings use the Sort it engine. */

/** Picture recipes, one step at a time. `id` opens one right away. */
function openRecipes(id) {
  const dialog = dayWorkspace.open("Recipes");
  dialog.classList.add("lessons", "recipes");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const page = el("div");
  dialog.append(page);
  /** What someone wrote about themselves in My tools, for the allergy warnings. Nothing when it can't be read. */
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
    // One part of the page for each way to cook: no cooking, microwave, stove and so on.
    for (const [level, label] of Object.entries(recipeBook.levels)) {
      const box = el("section");
      box.append(el("h3", label));
      const grid = el("div", undefined, "goal-grid");
      // A button for each recipe of that kind.
      for (const r of recipeBook.recipes.filter(x => x.level === level)) grid.append(pictureTile(r.pic, r.title, () => show(r)));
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
    // A row for each chore.
    for (const id of choreChart.chores) {
      const a = dayKit.find(id);
      const tr = el("tr");
      tr.append(el("th", a.emoji + " " + a.label));
      // In each row, a box for each day.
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
  const G = groceryTrip,
    { fmt, small } = G,
    budget = 2000;
  const dialog = dayWorkspace.open("Grocery trip");
  dialog.classList.add("lessons", "grocery-trip");
  const body = el("div");
  dialog.append(body);
  let lists = { mine: [], home: [] },
    who = "mine",
    keepsFare = false,
    cart = [],
    // What the player leaves for another shop, once they choose to.
    later = [],
    stored = {};
  /** The heading of a step. It can take the focus, so a screen reader starts reading there. */
  const stepHead = (n, title) => {
    const h = el("h3", "Step " + n + " of 5: " + title);
    h.tabIndex = -1;
    return h;
  };
  /** The name of a thing, from its short id. */
  const label = id => G.find(id).label;
  /** The money for this trip, without the bus money while that is set aside. */
  const current = () => G.cartBudget(cart, budget, keepsFare);
  const pounds = n => n + (n === 1 ? " pound" : " pounds");
  /** "Rice, 1 pound" for something counted in pounds, or "2 Milk" when both lists want one. */
  const amount = ({ id, left }) => (id === small.id ? label(id) + ", " + pounds(left) : (left > 1 ? left + " × " : "") + label(id));
  /** Who a thing is for, when there are two lists. */
  const forWhom = id => (G.wanted(lists, id) === 2 ? "one for me, one for our home" : lists.home.includes(id) ? "for our home" : "for me");
  /** Pick what to buy, on my own list or on our home's list. */
  function makeList() {
    const note = el("p", undefined, "vs-note"),
      grid = el("div", undefined, "goal-grid"),
      both = el("p", undefined, "cart-total"),
      next = button("Check my budget", checkBudget, "vs-primary");
    both.setAttribute("role", "status");
    /** The pictures for the open list, and what both lists say together. */
    const draw = () => {
      note.textContent = who === "mine" ? "Pick what you need." : "Pick what your home needs. Both lists go in one cart.";
      grid.replaceChildren(
        /** One thing to buy. Pressing it puts it on the open list, or takes it off that list only. */
        ...G.items.map(it => {
          const on = lists[who].includes(it.id);
          const b = pictureTile(it.pic, it.label + " " + fmt(it.price), () => {
            lists = G.toggle(lists, who, it.id);
            cart = G.fit(lists, cart);
            draw();
            grid.querySelector('[data-item="' + it.id + '"]')?.focus();
          });
          b.classList.toggle("is-on", on);
          b.dataset.item = it.id;
          b.setAttribute("aria-pressed", String(on));
          return b;
        })
      );
      /** The names on one list, or that it is still empty. */
      const say = ids => (ids.length ? ids.map(label).join(", ") : "nothing yet");
      both.textContent = lists.home.length ? "My list: " + say(lists.mine) + ". Our home’s list: " + say(lists.home) + "." : "";
      next.disabled = !lists.mine.length && !lists.home.length;
    };
    const tabs = pageChoices(
      "Whose list",
      [
        ["mine", "My list"],
        ["home", "Our home’s list"]
      ],
      who,
      key => {
        who = key;
        draw();
      }
    );
    body.replaceChildren(stepHead(1, "Make a list"), tabs, note, grid, both, next);
  }
  /** Compares the list with the money to spend. Bus money can be set aside first, and put back. */
  function checkBudget() {
    const cost = G.cost(G.planned(lists)),
      actual = current(),
      left = actual.available - cost;
    const fare = button(
      "Keep " + fmt(G.FARE) + " for the bus",
      /** Sets the bus money aside, or puts it back with the rest. */
      () => {
        keepsFare = !keepsFare;
        checkBudget();
        body.querySelector(".pick-chip")?.focus();
      },
      "pick-chip"
    );
    fare.setAttribute("aria-pressed", String(keepsFare));
    const go = button("Go shopping", shop, "vs-primary");
    go.disabled = left < 0;
    const words = el("p", undefined, left < 0 || actual.left < 0 ? "place-note" : "vs-note");
    let note = keepsFare ? `You have ${fmt(budget)}. Keep ${fmt(G.FARE)} for the bus, so you can spend ${fmt(actual.available)}. ` : "";
    note += cart.length ? `List price ${fmt(cost)}. Your cart now costs ${fmt(actual.total)}. ` : `That's ${fmt(cost)}. `;
    if (left < 0) note += `The list is ${fmt(-left)} over budget. Take something off.`;
    else if (actual.left < 0) note += "Go shopping to put something back.";
    else if (!cart.length)
      note += `You'll have ${fmt(left)} left` + (keepsFare ? ", and your bus money." : ` of your ${fmt(budget)} budget.`);
    words.textContent = note;
    words.setAttribute("role", "status");
    body.replaceChildren(stepHead(2, "Check the budget"), words, fare, button("Change my list", makeList), go);
    body.querySelector("h3").focus();
  }
  /** The signs in the store today that matter for this list. */
  function signs() {
    /** Whether either list asks for this. */
    const wants = id => G.wanted(lists, id) > 0,
      one = G.find(G.sale.id);
    return [
      wants(G.sale.id) && "Sale: " + one.label.toLowerCase() + ". One is " + fmt(one.price) + ". Two are " + fmt(G.sale.two) + ".",
      wants(G.soldOut) && label(G.soldOut) + " are sold out today.",
      wants(small.id) && "Rice: only small bags today."
    ].filter(Boolean);
  }
  /** What a row of the cart says: the thing, how many, what it costs and who it is for. */
  function rowWords(row) {
    const { cost, off } = G.price(row),
      it = G.find(row.id);
    return (
      (row.pack === "small" ? "Small rice, 1 pound" : it.label) +
      (row.n > 1 ? " × " + row.n : "") +
      " · " +
      fmt(cost) +
      (off ? " (" + fmt(off) + " off)" : "")
    );
  }
  /** Draws the shelf again and goes back to what was pressed. */
  const again = name => {
    shop();
    body.querySelector('[aria-label="' + name + '"]')?.focus();
  };
  /** Find the things on the shelf. The order changes with the length of the list. */
  function shop() {
    later = [];
    const shelf = el("div", undefined, "find-scene"),
      wantedIds = new Set([...lists.mine, ...lists.home]);
    const actual = current(),
      left = G.missing(lists, cart),
      isMissing = id => left.some(row => row.id === id);
    // A button for each thing in the store, on a list or not. Finding the right ones is the practice.
    for (const it of memoryGame.shuffle(G.items, memoryGame.rng(wantedIds.size + 7))) {
      const has = cart.find(row => row.id === it.id)?.n || 0,
        got = has > 0 && !isMissing(it.id);
      const b = button(
        it.pic,
        /** A shelf item: adds it to the cart when it is on a list. A sale, a small bag or an empty shelf each say so. */
        () => {
          if (!wantedIds.has(it.id)) return announce(it.label + " isn't on your list.");
          if (it.id === G.soldOut) return announce(it.label + " are sold out. You can get them at another shop.");
          if (it.id === small.id) return isMissing(it.id) ? smallBag() : announce("You have all the rice on your list.");
          // One more than the list says is fine for the sale, up to the two it is for.
          const most = it.id === G.sale.id ? 2 : G.wanted(lists, it.id);
          if (has >= most) return announce(it.label + " is in your cart.");
          const next = G.change(cart, it.id, 1);
          if (G.cost(next) > actual.available) return announce("That's more than you can spend. Put something back first.");
          cart = next;
          again(it.label);
        },
        "find-item" + (got ? " is-found" : "") + (it.id === G.soldOut ? " is-out" : "")
      );
      b.setAttribute("aria-label", it.label);
      shelf.append(b);
    }
    const inCart = el("ul", undefined, "cart-rows");
    /** Each thing in the cart, with a button to put one back. */
    for (const row of cart) {
      const line = el("li"),
        words = el("span", rowWords(row));
      if (lists.home.length) words.append(el("small", forWhom(row.id)));
      const back = button("Put one back", () => {
        cart = G.change(cart, row.id, -1, row.pack);
        again(label(row.id));
      });
      back.setAttribute("aria-label", "Put back one " + label(row.id));
      line.append(words, back);
      inCart.append(line);
    }
    const pay = button("Go to the checkout", checkout, "vs-primary");
    pay.disabled = left.length > 0 || actual.left < 0;
    const actions = [pay];
    if (left.length && actual.left >= 0 && (cart.length || isMissing(G.soldOut)))
      actions.push(
        /** Pays for what is in the cart now. The rest goes on a list for another shop. */
        button("Get the rest at another shop", () => {
          later = left;
          if (cart.length) checkout();
          else putAway(0);
        })
      );
    actions.push(button("Change my list", makeList));
    body.replaceChildren(
      stepHead(3, "Find what's on your list"),
      el("p", left.length ? "Still to find: " + left.map(amount).join(" · ") + "." : "You have everything!", "vs-note"),
      ...signs().map(words => el("p", words, "shelf-sign")),
      shelf,
      ...(cart.length
        ? [
            inCart,
            el("p", `Your cart: ${fmt(actual.total)}. You can spend ${fmt(actual.available)}.`, "cart-total"),
            actual.left < 0
              ? el("p", `That’s ${fmt(-actual.left)} too much. Put something back.`, "place-note")
              : el("p", fmt(actual.left) + " left to spend.", "vs-note")
          ]
        : []),
      ...actions
    );
  }
  /** Only small bags are left: what one or two cost, and what would still be missing. */
  function smallBag() {
    const full = G.find(small.id),
      room = current().left;
    const price = (weight, cents) => pounds(weight) + " for " + fmt(cents);
    const ways = el("div", undefined, "cart-ways");
    // One small bag, and two when that isn't too much. Each says its price and what is still missing.
    for (const way of G.smaller(lists, cart)) {
      const words =
        price(way.n * small.pounds, way.cost) + ". " + (way.left ? "You still need " + pounds(way.left) + "." : "That's all you need.");
      const box = el("div", undefined, "cart-way"),
        take = button("Take " + (way.n === 1 ? "one small bag" : "two small bags"), () => {
          cart = G.change(cart, small.id, way.n, "small");
          again(full.label);
        });
      take.disabled = way.cost > room;
      box.append(el("p", words), take);
      if (take.disabled) box.append(el("p", "That's more than you can spend.", "place-note"));
      ways.append(box);
    }
    body.replaceChildren(
      stepHead(3, "Only small bags"),
      el(
        "p",
        "The big bag of rice is " +
          price(small.full, full.price) +
          ". It's sold out. A small bag is " +
          price(small.pounds, small.price) +
          ".",
        "vs-note"
      ),
      ways,
      button("Leave the rice", () => again(full.label))
    );
    body.querySelector("h3").focus();
  }
  /** Pay with pretend bills until there is enough. */
  function checkout() {
    const { total, available } = current();
    if (total > available) return shop();
    let given = 0;
    const status = el("p", "Total: " + fmt(total) + ". Hand over money.", "vs-note");
    status.setAttribute("role", "status");
    const bills = el("div", undefined, "lemon-money");
    // The bills in the wallet. Each press hands over one more.
    for (const c of [2000, 1000, 500, 100])
      bills.append(
        button(
          `$${c / 100} bill`,
          () => {
            if (given + c > available) {
              status.textContent =
                "You have " + fmt(available - given) + " left to give. " + (given >= total ? "You can pay now." : "Try a smaller bill.");
              return;
            }
            given += c;
            status.textContent = "Total: " + fmt(total) + ". You gave " + fmt(given) + ".";
          },
          "lemon-coin"
        )
      );
    const pay = button(
      "Pay",
      () => {
        const r = G.handOver(total, given);
        if (r.ok) {
          announce("Paid. Your change is " + fmt(r.change) + ".");
          putAway(given);
        } else status.textContent = "Add " + fmt(r.short) + " more.";
      },
      "vs-primary"
    );
    body.replaceChildren(
      stepHead(4, "Pay"),
      el("p", "You have " + fmt(available) + " to spend." + (keepsFare ? " Your bus money is separate." : "")),
      status,
      bills,
      pay,
      button("Start over with money", () => {
        given = 0;
        status.textContent = "Total: " + fmt(total) + ". Hand over money.";
      })
    );
  }
  /** The receipt: only what is in the cart, the sale if there was one, and the total. */
  function receipt(given) {
    const paper = el("section", undefined, "grocery-receipt"),
      rows = el("ul");
    paper.setAttribute("aria-label", "Your receipt");
    // One line for each row of the cart.
    for (const row of cart) rows.append(el("li", rowWords(row)));
    const { total, left } = current();
    paper.append(
      el("h4", "Your receipt"),
      rows,
      el("p", "Total " + fmt(total)),
      el("p", `You gave ${fmt(given)}. Change ${fmt(given - total)}.`),
      el("p", fmt(left) + " left to spend.")
    );
    return paper;
  }
  /** Each thing goes to the fridge, the freezer or the cupboard. `held` is the one picked up. */
  function putAway(given) {
    let held = null;
    // Two of a thing go in the same place, so each thing is put away once.
    const bought = cart.map(row => row.id);
    const status = el("p", "Put each thing where it goes.", "vs-note");
    status.setAttribute("role", "status");
    const items = el("div", undefined, "sort-items"),
      places = el("div", undefined, "sort-bins");
    /** What is left to put away, and what each place holds. */
    const draw = () => {
      items.replaceChildren(
        ...bought
          .filter(id => !stored[id])
          /** What is still to put away, each as a button to pick up. */
          .map(id => {
            const it = G.find(id);
            const b = button(
              "",
              () => {
                held = id;
                draw();
                status.textContent = it.label + ": where does it go?";
                places.querySelector("button")?.focus();
              },
              "sort-item"
            );
            pictured(b, it.pic, it.label);
            b.setAttribute("aria-pressed", String(held === id));
            return b;
          })
      );
      places.replaceChildren(
        /** The fridge, freezer and cupboard. Putting the picked-up item in the wrong place gives a hint. */
        ...G.places.map(([p, label, pic]) => {
          const b = button(
            "",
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
                if (bought.every(x => stored[x])) {
                  status.textContent = "All put away. Trip done!";
                  globalThis.practiceEvents?.emit("game-tried", { id: "grocery-trip" });
                } else {
                  status.textContent = "Good. Next one.";
                  items.querySelector("button")?.focus();
                }
              } else status.textContent = "Try another place. " + r.hint;
            },
            "sort-bin-button"
          );
          return pictured(b, pic, label);
        })
      );
    };
    const notes = [];
    if (later.length) notes.push(el("p", "For another shop: " + later.map(amount).join(" · ") + ".", "shelf-sign"));
    if (keepsFare) notes.push(el("p", "You still have " + fmt(G.FARE) + " for the bus.", "shelf-sign"));
    if (!bought.length) {
      const h = stepHead(5, "For another shop");
      body.replaceChildren(h, el("p", `You paid nothing. You still have ${fmt(budget)}.`), ...notes, button("Go back to the shop", shop));
      h.focus();
      return;
    }
    body.replaceChildren(stepHead(5, "Put things away"), status, items, places, ...notes, receipt(given));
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
    // The card: what to take at each time of day.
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
    // A button for each pretend pill. Pressing it picks that one up.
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
    // A box for each time of day. Pressing it puts the pill in, or takes it out.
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
    // The numbers 1 to 12, set around the clock face.
    for (let i = 1; i <= 12; i++) {
      const r = (i * Math.PI) / 6;
      marks +=
        '<text x="' +
        (100 + 69 * Math.sin(r)).toFixed(1) +
        '" y="' +
        (107 - 69 * Math.cos(r)).toFixed(1) +
        '" text-anchor="middle" font-size="20" font-weight="700" fill="#1b2150">' +
        i +
        "</text>";
    }
    svg.innerHTML =
      '<circle cx="100" cy="100" r="98" fill="#1557b0"/><circle cx="100" cy="100" r="85" fill="#fff"/>' +
      marks +
      '<line x1="100" y1="100" x2="100" y2="64" stroke="#1b2150" stroke-width="9" stroke-linecap="round" transform="rotate(' +
      a.hour +
      ' 100 100)"/>' +
      '<line x1="100" y1="100" x2="100" y2="45" stroke="#e5432f" stroke-width="6" stroke-linecap="round" transform="rotate(' +
      a.minute +
      ' 100 100)"/><circle cx="100" cy="100" r="9" fill="#1b2150"/>';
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
      /** Reads both boxes, keeps them to a real time in steps of five minutes, and turns the hands. */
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
    /** Counts back from the start time: the trip, and ten minutes more. */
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
    /** One press at the machine. The rules say what the screen shows next. */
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
        // Only amounts that $20 bills can make.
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
  /** Saving toward one thing or two. The amounts stay on this device. */
  function jar() {
    /** The jar as it was left, or an empty one. */
    let j = (() => {
      try {
        return M.cleanJar(JSON.parse(localStorage.getItem(M.KEY) || "null"));
      } catch {
        return M.cleanJar(null);
      }
    })();
    /** Money in words that stay short: $5, or $5.50 when there are cents. */
    const dollars = c => "$" + (c / 100).toFixed(c % 100 ? 2 : 0);
    /** Keeps the change on this device, shows it and goes back to the button that was pressed. */
    const set = (next, name) => {
      j = next;
      try {
        localStorage.setItem(M.KEY, JSON.stringify(j));
      } catch {}
      draw();
      [...body.querySelectorAll("button")].find(b => b.textContent.includes(name))?.focus();
    };
    /** One jar, filled to the share of its goal that is saved, with the amounts in words. */
    const picture = one => {
      const box = el("div", undefined, "jar-one"),
        glass = el("div", undefined, "jar"),
        fill = el("div", undefined, "jar-fill");
      fill.style.height = Math.min(100, Math.round((one.saved / one.target) * 100)) + "%";
      glass.append(fill);
      glass.setAttribute("aria-hidden", "true");
      box.append(
        el("h4", one.goal),
        glass,
        el("p", "Saved $" + (one.saved / 100).toFixed(2) + " of $" + (one.target / 100).toFixed(2) + ".")
      );
      return box;
    };
    /** Skipping a week says what stays the same first, then the new guess. */
    const plan = () => {
      const weeks = M.weeksLeft(j, 500),
        more = weeks === 1 ? " more week." : " more weeks.";
      if (!weeks) return j.other ? "You reached both goals!" : "You reached your goal!";
      return j.rest
        ? "Nothing goes in next week. Your " +
            dollars(M.together(j)) +
            " stays. Counting the week off, it’s about " +
            weeks +
            more +
            " That’s with $5 a week after the break."
        : "Saving $5 a week, that's about " + weeks + more;
    };
    /** One deposit for two jars. Moving a dollar from one side to the other never changes the $5. */
    function share() {
      const whole = 500;
      let part = 0;
      const say = el("p", undefined, "cart-total");
      say.setAttribute("role", "status");
      /** A button that moves one dollar to a jar, until that jar has it all. */
      const move = (goal, by) =>
        button("$1 more for " + goal, () => {
          part = Math.min(whole, Math.max(0, part + by));
          tell();
        });
      const first = move(j.goal, -100),
        other = move(j.other.goal, 100);
      /** Says how much is in each half now. A button that can't move any more is off. */
      const tell = () => {
        say.textContent =
          j.goal + ": " + dollars(whole - part) + ". " + j.other.goal + ": " + dollars(part) + ". Together: " + dollars(whole) + ".";
        first.disabled = part === 0;
        other.disabled = part === whole;
      };
      const heading = el("h3", "You have $5 to save. How much in each jar?");
      heading.tabIndex = -1;
      body.replaceChildren(
        heading,
        say,
        other,
        first,
        button("Put it in the jars", () => set(M.add(j, whole, part), "Add $5"), "vs-primary"),
        button("Not now", draw)
      );
      tell();
      heading.focus();
    }
    /** The jar or jars, the plan in words, and what the player can do. */
    function draw() {
      const jars = el("div", undefined, "jars"),
        words = el("p", plan(), "vs-note"),
        skip = button("Skip next week", () => set(M.skip(j), "Skip next week"), "pick-chip");
      words.setAttribute("role", "status");
      jars.append(picture(j), ...(j.other ? [picture(j.other)] : []));
      skip.setAttribute("aria-pressed", String(j.rest));
      body.replaceChildren(
        el("h3", j.other ? "Two savings jars" : "Savings jar"),
        jars,
        ...(j.other ? [el("p", "Both jars together: " + dollars(M.together(j)) + ".", "cart-total")] : []),
        words,
        button("Add $5 (pretend)", () => (j.other ? share() : set(M.add(j, 500), "Add $5")), "vs-primary"),
        ...(j.other ? [] : [button("Add $1 (pretend)", () => set(M.add(j, 100), "Add $1"))]),
        skip,
        button(j.other ? "Put both jars together" : "Save for two things", () =>
          set(M.second(j), j.other ? "Save for two" : "Put both jars")
        ),
        button("Start over", () => set(M.cleanJar({ goal: j.goal, target: j.target }), "Start over"))
      );
    }
    draw();
  }
}
