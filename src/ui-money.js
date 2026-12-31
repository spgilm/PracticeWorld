"use strict";
/** Money practice: pay with dollars (next-dollar strategy), read a paystub, plan a week. Fictional money only. */
function openMoneyPractice() {
  const M = moneyKit;
  const dialog = dayWorkspace.open("Money practice");
  dialog.classList.add("lessons", "money-practice");
  const body = el("div");
  /** A note that a screen reader reads when it changes. */
  const status = () => {
    const s = el("p", undefined, "lesson-feedback");
    s.setAttribute("role", "status");
    return s;
  };
  const tabs = pageChoices(
    "Money practice parts",
    [
      ["pay", "Pay with dollars"],
      ["stub", "Read a paystub"],
      ["week", "Plan my week"]
    ],
    "pay",
    key => ({ pay, stub, week })[key]()
  );
  dialog.append(tabs, body);

  /** Pay with dollars, using the next-dollar way: give one more dollar than the dollars in the price, then wait for change. */
  function pay(index = 0) {
    const [name, price] = M.items[index % M.items.length];
    let dollars = 0;
    const heading = el("h3", "Pay with dollars");
    heading.tabIndex = -1;
    const wallet = el("div", undefined, "money-bills");
    wallet.setAttribute("aria-hidden", "true");
    const count = el("p", undefined, "money-count");
    const feedback = status();
    /** Shows a $1 bill for each dollar given, and the total. */
    const draw = () => {
      wallet.replaceChildren(...Array.from({ length: dollars }, () => el("span", "$1", "money-bill")));
      count.textContent = "You are giving " + M.fmt(dollars) + ".";
    };
    /** Takes one dollar back, if any. */
    const less = button("Take one back", () => {
      if (dollars > 0) dollars--;
      draw();
    });
    body.replaceChildren(
      heading,
      el("p", "Next-dollar strategy: give one more dollar than the dollars in the price. Then wait for your change.", "vs-note"),
      el("p", name + " costs " + M.fmt(price) + ".", "money-price"),
      wallet,
      count,
      /** Adds a dollar. */
      button("Add a dollar", () => {
        dollars++;
        draw();
      }),
      less,
      button(
        "Pay",
        /** Says whether the dollars given are enough. */
        () => {
          feedback.textContent = M.check(price, dollars).message;
        },
        "vs-primary"
      ),
      feedback,
      button("Next item", () => pay(index + 1))
    );
    draw();
    heading.focus();
  }

  /** Read a paystub: the stub, then questions about it with feedback. */
  function stub() {
    const p = M.paystub;
    const heading = el("h3", "Read a paystub");
    heading.tabIndex = -1;
    const table = el("table", undefined, "money-stub");
    const cap = el("caption", p.employer + " · Pay period " + p.period);
    const rows = [
      ["Hours worked", String(p.hours)],
      ["Pay rate", M.fmt(p.rate) + " an hour"],
      ["Gross pay (before taxes)", M.fmt(M.gross)],
      ...p.deductions.map(([label, amount]) => [label, "− " + M.fmt(amount)]),
      ["Net pay (take-home)", M.fmt(M.net)]
    ];
    table.append(cap);
    // A table row for each line, the first cell as its heading.
    for (const [label, value] of rows) {
      const tr = el("tr");
      tr.append(el("th", label), el("td", value));
      tr.firstChild.scope = "row";
      table.append(tr);
    }
    body.replaceChildren(
      heading,
      table,
      rowReader(["The line", "The amount"], rows, i => table.querySelectorAll("tr")[i])
    );
    /** One paystub question with its choices and why the right one is right. */
    M.paystubQuestions.forEach(([q, options, correct, why], i) => {
      const set = el("fieldset", undefined, "money-question"),
        feedback = status();
      set.append(el("legend", i + 1 + ". " + q));
      /** A button for each answer. Pressing one says whether it is right, and why. */
      options.forEach((option, j) =>
        set.append(
          /** Says whether this answer is right, and why. */
          button(option, () => {
            feedback.textContent = (j === correct ? "Yes! " : "Not quite. ") + why;
          })
        )
      );
      set.append(feedback);
      body.append(set);
    });
    heading.focus();
  }

  /** Plan my week: money in, what each thing costs, and what is left. */
  function week() {
    const heading = el("h3", "Plan my week");
    heading.tabIndex = -1;
    const form = el("form", undefined, "money-budget");
    const income = el("input");
    income.type = "number";
    income.min = "0";
    income.step = "0.01";
    income.value = String(M.net);
    income.name = "income";
    const incomeLabel = el("label", "Money coming in this week", "vs-field");
    incomeLabel.append(income);
    form.append(incomeLabel);
    /** A number box for one thing in the budget, starting at its usual amount. */
    const inputs = M.budgetDefaults.map(([label, amount]) => {
      const input = el("input");
      input.type = "number";
      input.min = "0";
      input.step = "1";
      input.value = String(amount);
      const field = el("label", label, "vs-field");
      field.append(input);
      form.append(field);
      return input;
    });
    const result = el("p", undefined, "money-left");
    result.setAttribute("role", "status");
    /** Works out what is left and says it in words. */
    const update = () => {
      const r = M.budget(
        income.value,
        inputs.map(i => i.value)
      );
      result.textContent =
        "Planned " +
        M.fmt(r.spent) +
        ". " +
        (r.over ? "That is " + M.fmt(-r.left) + " more than you have. Lower something." : M.fmt(r.left) + " is left over.");
      result.classList.toggle("is-over", r.over);
    };
    form.addEventListener("input", update);
    form.addEventListener("submit", e => e.preventDefault());
    body.replaceChildren(
      heading,
      el("p", "Start with the take-home pay from the paystub. Change the amounts until nothing is over.", "vs-note"),
      form,
      result
    );
    update();
    heading.focus();
  }
}
