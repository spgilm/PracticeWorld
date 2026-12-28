/** ui-small-business.js — My market stall: make, price, sell, count and decide what to change (roadmap item 169). */
function openSmallBusiness() {
  const B = smallBusiness,
    dialog = dayWorkspace.open("My market stall"),
    page = el("div");
  dialog.classList.add("lessons", "small-business");
  dialog.append(page);
  let s = B.load(localStorage);
  const seed = new Date().getDate() % 4,
    /** A heading that can take the focus. */
    title = t => {
      const h = el("h3", t);
      h.tabIndex = -1;
      return h;
    };
  /** Saves the market stall, or says the browser isn't saving. */
  const keep = () => {
    if (!B.save(localStorage, s)) announce("This browser is not saving right now.");
  };
  /** The bar at the top: what I make, the day and the money I have. */
  const top = () => {
    const g = B.find(s.good),
      bar = el("div", undefined, "stall-bar");
    // Each fact in the bar at the top.
    for (const [n, v] of [
      ["Market day", Math.min(s.day + 1, B.DAYS) + " of " + B.DAYS],
      ["My money", B.fmt(s.cash)],
      [g.name, String(s.stock)]
    ]) {
      const d = el("div");
      d.append(el("span", n), el("strong", v));
      bar.append(d);
    }
    return bar;
  };
  /** The table, with one picture for each thing on it. */
  const table = n => {
    const g = B.find(s.good),
      t = el("div", undefined, "stall"),
      row = el("div", undefined, "stall-goods");
    row.setAttribute("aria-hidden", "true");
    // A picture for each thing for sale, up to 24.
    for (let i = 0; i < Math.min(n, 24); i++) row.append(el("span", g.pic));
    t.append(el("div", undefined, "stall-roof"), row, el("div", undefined, "stall-front"));
    return t;
  };
  /** Choose what to make for the market. */
  function pick() {
    page.replaceChildren(
      el("p", "Make something, sell it at the market, then count your money. A slow day is okay. You learn what to change."),
      el("h3", "What will you make?"),
      pickRow(
        "What will you make?",
        B.goods.map(g => [g.id, g.name, g.pic]),
        () => (s ? [s.good] : []),
        /** Starts selling this and goes on to making it. */
        id => {
          s = B.start(id);
          keep();
          make();
        }
      )
    );
  }
  /** Get ready: the steps to make it, and how many packs of supplies to buy (one on loan when there is no money). */
  function make() {
    const g = B.find(s.good),
      h = title("Get ready"),
      most = B.most(s),
      loan = B.needsLoan(s),
      steps = el("ol", undefined, "stall-steps");
    // Each step of making it.
    for (const x of g.steps) steps.append(el("li", x));
    const packs = loan
      ? [["1", "1 pack, on loan"]]
      : Array.from({ length: most + 1 }, (_, i) => [
          String(i),
          i === 0 ? "None today" : i + (i === 1 ? " pack" : " packs") + ", " + B.fmt(i * g.cost)
        ]).slice(s.stock ? 0 : 1);
    page.replaceChildren(
      top(),
      h,
      el(
        "p",
        loan
          ? "Your money is gone and the table is empty. That happens. Robin at the center lends you one pack. You pay it back when you sell."
          : "One pack makes " + g.pack + ". It costs " + B.fmt(g.cost) + ". You have " + B.fmt(s.cash) + "."
      ),
      el(
        "p",
        "Looking ahead: " + B.weatherOn(s.day, seed)[1] + " People have asked for " + B.wish(s.day, seed).name.toLowerCase() + ".",
        "vs-note"
      ),
      ...(s.day
        ? [
            /** Changes what is sold: the person picks something else. */
            button("Sell something else", () => {
              const h2 = title("What will you sell now?");
              page.replaceChildren(
                top(),
                h2,
                el(
                  "p",
                  s.stock ? "What’s left on your table goes to the snack table at the center." : "Your money and your days stay the same."
                ),
                pickRow(
                  "What will you sell now?",
                  B.goods.map(x => [x.id, x.name, x.pic]),
                  () => [s.good],
                  /** Changes to this and goes on to making it. */
                  id => {
                    s = B.change(s, id);
                    keep();
                    make();
                  }
                ),
                button("Keep selling " + g.name.toLowerCase(), make)
              );
              h2.focus();
            })
          ]
        : []),
      el("h4", "How many packs of supplies?"),
      pickRow(
        "Packs of supplies",
        packs,
        () => [],
        /** Buys this many packs of supplies, then sets the price. */
        n => {
          s = B.buy(s, Number(n));
          price();
        }
      ),
      el("h4", "How you make them"),
      steps
    );
    h.focus();
  }
  /** Set the price for each one, with what each costs to make. */
  function price() {
    const g = B.find(s.good),
      h = title("Set the price"),
      each = Math.round(g.cost / g.pack);
    page.replaceChildren(
      top(),
      h,
      table(s.stock),
      el(
        "p",
        "You have " +
          s.stock +
          " to sell. Each one cost you about " +
          B.fmt(each) +
          " to make. Other tables ask for about " +
          B.fmt(g.fair) +
          "."
      ),
      pickRow(
        "Price for one " + g.one,
        g.prices.map(p => [String(p), B.fmt(p)]),
        () => [],
        p => market(Number(p))
      )
    );
    h.focus();
  }
  /** Market day: the weather, a customer's question and how many sell. */
  function market(price) {
    const w = B.weatherOn(s.day, seed),
      h = title("Market day"),
      [what, ...answers] = B.asks[s.day % B.asks.length],
      say = el("p", undefined, "lesson-feedback"),
      list = el("div", undefined, "lesson-choices");
    say.setAttribute("role", "status");
    // A button for each answer to the customer.
    for (const [words, then, extra, cents] of answers)
      list.append(
        button(
          words,
          /** Answers the customer, then sells for the day. */
          () => {
            // Only one answer can be given.
            for (const b of list.children) b.disabled = true;
            say.textContent = then;
            s = B.market(s, price, w[2], [extra + (B.wish(s.day, seed).id === s.good ? 2 : 0), cents]);
            keep();
            const next = button("Count my money", count, "vs-primary");
            say.after(next);
            next.focus();
          },
          "lesson-entry"
        )
      );
    page.replaceChildren(
      top(),
      h,
      sceneWithPeople("street", "role-scene", [{ name: "Player", doing: "wave" }, { name: "Amina", doing: "bag" }, "Harjit"]),
      table(s.stock),
      el("p", w[1]),
      el("p", what, "lesson-prompt"),
      list,
      say
    );
    h.focus();
  }
  /** Count my money: what came in and went out today, as a table. */
  function count() {
    const e = s.log.at(-1),
      h = title("Count my money"),
      t = el("table", undefined, "pay-table"),
      body = el("tbody");
    t.append(el("caption", "Market day " + e.day), body);
    // Each line of the day's money: sales, then what it cost.
    for (const [n, v, c] of [
      ["I sold " + e.sold + " of " + e.made, "+ " + B.fmt(e.sales)],
      ["Supplies", "− " + B.fmt(e.supplies), "is-less"],
      ["My table", "− " + B.fmt(e.table), "is-less"],
      [e.kept < 0 ? "I spent more than I made" : "What I made today", B.fmt(e.kept), "pay-total"],
      ...(e.back ? [["Paid back to Robin", B.fmt(e.back)]] : [])
    ]) {
      const tr = el("tr", undefined, c),
        th = el("th", n);
      th.scope = "row";
      tr.append(th, el("td", v));
      body.append(tr);
    }
    page.replaceChildren(
      top(),
      h,
      t,
      el("p", B.lesson(s), "place-tip"),
      s.day < B.DAYS ? button("Next market day", make, "vs-primary") : button("See my whole month", finish, "vs-primary"),
      button("Stop for now", () => dialog.close())
    );
    h.focus();
  }
  /** After four market days: how the money changed day by day. */
  function finish() {
    const h = title("Four market days"),
      chart = el("ul", undefined, "stall-month"),
      change = s.cash - B.START;
    // A line for each day of the market so far.
    for (const e of s.log)
      chart.append(
        el(
          "li",
          "Day " +
            e.day +
            ": sold " +
            e.sold +
            " at " +
            B.fmt(e.price) +
            ". " +
            (e.kept < 0 ? "Spent more than I made, by " + B.fmt(-e.kept) : "Made " + B.fmt(e.kept)) +
            "."
        )
      );
    globalThis.practiceEvents?.emit("game-tried", { id: "small-business" });
    page.replaceChildren(
      h,
      el(
        "p",
        "You started with " +
          B.fmt(B.START) +
          ". Now you have " +
          B.fmt(s.cash) +
          (s.loan ? ", and you owe Robin " + B.fmt(s.loan) : "") +
          ". " +
          (change >= 0 ? "Your stall made money!" : "You learned what sells and what doesn’t. That’s worth a lot.")
      ),
      chart,
      el("p", "If you sell things for real, ask someone you trust about permits, taxes and your benefits.", "vs-note"),
      button(
        "Start again with something new",
        /** Starts over: forgets the stall and picks again. */
        () => {
          s = null;
          B.save(localStorage, null);
          pick();
        },
        "vs-primary"
      ),
      button("Work and benefits basics", () => openBenefits())
    );
    h.focus();
  }
  if (!s) pick();
  else if (s.day >= B.DAYS) finish();
  else make();
}
