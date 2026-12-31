/** ui-job-tasks.js — Hands-on job tasks: do the job, not just talk about it (roadmap items 162 and 163). Rules are in job-tasks.js. */
/** @param {string} [taskId] Opens one task straight away. */
function openJobTasks(taskId) {
  const T = jobTasks,
    dialog = dayWorkspace.open("Hands-on job tasks"),
    page = el("div");
  dialog.classList.add("lessons", "job-tasks");
  dialog.append(page);
  dialog.addEventListener("close", stopSpeech, { once: true });
  const today = () => activityLog.dayKey(new Date());
  /** The hands-on job tasks as picture buttons. */
  function list(from) {
    const grid = el("div", undefined, "picture-row picture-row-small");
    // A picture button for each job task.
    for (const t of T.tasks) {
      const b = button(t.title, () => play(t), "");
      b.dataset.task = t.id;
      pictureTiles.dress(b, t.scene);
      grid.append(b);
    }
    page.replaceChildren(
      el("p", "Pick a job and try it. There is no clock, and you can’t break anything.", "vs-note"),
      grid,
      button("What needed help", coach)
    );
    if (from) grid.querySelector('[data-task="' + from + '"]')?.focus();
  }
  /** Plays one task: its steps, help when asked, and a log of finished tasks on this device. */
  function play(t) {
    const h = el("h3", t.title),
      box = el("div", undefined, "task-box"),
      say = el("p", undefined, "task-say");
    h.tabIndex = -1;
    say.setAttribute("role", "status");
    const helped = new Set(),
      /** Says something in the note below the task. */
      tell = text => {
        say.textContent = text;
      };
    /** The task is finished: keep it in the log and say what went well. */
    const done = text => {
      const log = T.load(localStorage);
      T.save(localStorage, [{ id: t.id, date: today(), helped: [...helped] }, ...log]);
      globalThis.practiceEvents?.emit("game-tried", { id: "job-" + t.id });
      tell(text);
      const next = T.tasks[(T.tasks.indexOf(t) + 1) % T.tasks.length],
        end = el("div", undefined, "task-end"),
        top = el("h4", "Job done");
      top.tabIndex = -1;
      end.append(
        top,
        el(
          "p",
          helped.size ? "These took another try: " + [...helped].join(", ") + ". That’s how people learn." : "You finished the steps."
        ),
        button("Do it again", () => play(t), "vs-primary"),
        button("Next job: " + next.title, () => play(next))
      );
      box.append(end);
      top.focus();
    };
    const { scene, words } = storySpread(page, h);
    scene.append(
      sceneWithPeople(
        t.scene[0],
        "role-scene",
        /** Who is in the scene, and what each is doing when it is written as name/doing. */
        t.scene.slice(1).map(p => {
          const [name, doing] = p.split("/");
          return doing ? { name, doing } : name;
        })
      ),
      el("p", t.about, "task-about")
    );
    words.append(
      box,
      say,
      button("All jobs", () => list(t.id), "task-back")
    );
    ({ sort, pack, bag, register })[t.kind](t, box, { tell, done, helped });
    h.focus();
  }
  /** Sort task: put things into the right groups. */
  function sort(t, box, { tell, done, helped }) {
    const board = el("div"),
      extra = el("div", undefined, "task-extra");
    box.append(extra, board);
    if (t.id === "mail" || t.id === "shelf") interrupt("start");
    /** Keep a held item and all the placements while a question is open. */
    function interrupt(step) {
      const action = T.aside(t.id, step),
        line = el("p", action.words);
      line.tabIndex = -1;
      extra.replaceChildren(line, ...action.choices.map(([id, name]) => button(name, () => interrupt(action.next(id)))));
      if (step !== "start") line.focus();
    }
    sortBoard(board, t.set, {
      tell,
      itemsLabel: "Things to do",
      onPlace: (placed, held) => {
        if (t.id === "tickets" && placed.e === "jordan" && !extra.firstChild) {
          const notice = el("p", "Jordan is checking the torn ticket. The person keeps their place. No scan yet.", "helper-line");
          extra.append(notice);
          announce(notice.textContent);
        }
        return held[0] === "e" && t.id === "tickets" && "Jordan has the torn ticket. Pick the next one.";
      },
      onTry: item => helped.add(item[1]),
      done: "All done.",
      onDone: () => done(t.id === "tickets" ? "All tickets sorted. Jordan is still checking the torn one." : "All done.")
    });
  }
  /** Pack task: add or take out one of each thing until it matches the order slip, then check it against the slip. */
  function pack(t, box, { tell, done, helped }) {
    const have = {},
      slip = el("div", undefined, "pack-slip"),
      ul = el("ul"),
      shelf = el("ul", undefined, "pack-shelf");
    let order = t;
    const change = button("The customer cancels the towel", () => {
      order = T.reviseOrder(t);
      change.hidden = true;
      updateSlip();
      slip.focus();
      tell(have.towel ? "Take the towel out. Keep the mugs and candles." : "Keep the mugs and candles.");
    });
    change.hidden = true;
    slip.tabIndex = -1;
    /** The revised slip never changes how many things are in the box. */
    function updateSlip() {
      ul.replaceChildren();
      for (const [id, n] of Object.entries(order.want)) ul.append(el("li", n + " × " + t.shelf.find(x => x[0] === id)[1]));
      slip.replaceChildren(el("strong", order.slip), ul);
    }
    updateSlip();
    // A row for each thing on the shelf, with buttons to put more or fewer in the box.
    for (const [id, name, pic] of t.shelf) {
      const li = el("li"),
        count = el("strong", "0", "pack-count"),
        /** Sets how many of a thing are in the box, from 0 to 9. */
        set = n => {
          have[id] = Math.max(0, Math.min(9, n));
          count.textContent = String(have[id]);
          less.disabled = !have[id];
          change.hidden = t.id !== "pack" || order !== t || !Object.values(have).some(Boolean);
          if (!have[id]) more.focus();
          tell(name + ": " + have[id] + " in the box.");
        };
      const less = button("−", () => set((have[id] || 0) - 1)),
        more = button("+", () => set((have[id] || 0) + 1));
      less.setAttribute("aria-label", "Take out one: " + name);
      more.setAttribute("aria-label", "Add one: " + name);
      less.disabled = true;
      const p = el("span", pic, "sort-pic");
      p.setAttribute("aria-hidden", "true");
      li.append(p, el("span", name), less, count, more);
      shelf.append(li);
    }
    const check = button(
      "Check it against the slip",
      /** Checks the box against the slip. If it matches, the task is done. */
      () => {
        const r = T.checkPack(order, have);
        if (r.ok) {
          check.disabled = true;
          change.hidden = true;
          shelf.querySelectorAll("button").forEach(b => (b.disabled = true));
          done(r.message);
        } else {
          helped.add("Checking the slip");
          tell(r.message);
        }
      },
      "vs-primary"
    );
    box.append(slip, change, shelf, check);
  }
  /** Bag task: fill two bags, heavy things in first and soft things on top. */
  function bag(t, box, { tell, done, helped }) {
    let held = null,
      replacement = -1;
    const switchBag = button("Use the customer’s bag", () => {
      replacement = bags.findIndex(b => b.length > 0);
      draw();
      tell("You moved everything from bag " + (replacement + 1) + " to the customer’s bag. The other bag stays the same.");
      two.querySelectorAll(".sort-bin-button")[replacement].focus();
    });
    const bagName = i => (replacement === i ? "Customer’s bag" : "Bag " + (i + 1));
    const bags = [[], []],
      items = el("div", undefined, "sort-items"),
      two = el("div", undefined, "sort-bins"),
      of = id => t.items.find(x => x[0] === id);
    items.setAttribute("role", "group");
    items.setAttribute("aria-label", "Groceries");
    two.setAttribute("role", "group");
    two.setAttribute("aria-label", "Bags");
    box.append(items, switchBag, two);
    draw();
    /** What is still on the counter, and what each bag holds. */
    function draw() {
      switchBag.hidden = replacement >= 0 || !bags.flat().length || bags.flat().length === t.items.length;
      if (!switchBag.hidden) switchBag.textContent = "Use the customer’s bag instead of bag " + (bags.findIndex(b => b.length > 0) + 1);
      items.replaceChildren(
        ...t.items
          .filter(x => !bags.flat().includes(x[0]))
          /** One grocery item, picked up by pressing it. */
          .map(([id, name, pic]) => {
            const b = button(
              "",
              /** Picks this thing up and asks which bag. */
              () => {
                held = id;
                draw();
                tell(name + ". Which bag?");
                two.querySelector("button").focus();
              },
              "sort-item"
            );
            const p = el("span", pic, "sort-pic");
            p.setAttribute("aria-hidden", "true");
            b.append(p, el("span", name));
            b.setAttribute("aria-pressed", String(held === id));
            return b;
          })
      );
      two.replaceChildren(
        /** One bag: pressing it puts the picked-up item in, and the list shows what is inside. */
        ...bags.map((bag, i) => {
          const wrap = el("div", undefined, "sort-bin"),
            b = button(bagName(i), () => put(i), "sort-bin-button"),
            inside = el("ol", undefined, "sort-inside bag-inside");
          inside.setAttribute("aria-label", "In " + bagName(i).toLowerCase() + ", bottom first");
          // What is in this bag, bottom to top.
          for (const id of bag) inside.append(pictured(el("li"), of(id)[2], of(id)[1]));
          wrap.append(b, inside);
          if (bag.length)
            wrap.append(
              /** Takes the top thing out of the bag and holds it. */
              button("Take out the top one", () => {
                const id = bag.pop();
                held = null;
                draw();
                tell("Back on the counter. " + of(id)[1] + ".");
                items.querySelector("button").focus();
              })
            );
          return wrap;
        })
      );
    }
    /** Puts the held thing in bag `i`, or says why not. */
    function put(i) {
      if (!held) {
        tell("Pick something from the counter first.");
        items.querySelector("button")?.focus();
        return;
      }
      if (bags[i].length >= T.BAG_MAX) {
        tell("This bag is full. It would be hard to carry.");
        return;
      }
      const r = T.canBag(t, bags[i], held);
      if (!r.ok) {
        helped.add("Heavy things first");
        tell(r.message);
        return;
      }
      const name = of(held)[1];
      bags[i].push(held);
      held = null;
      draw();
      if (bags.flat().length === t.items.length) {
        two.querySelectorAll("button").forEach(b => (b.disabled = true));
        done("Nothing is squashed. The customer says thank you!");
      } else {
        tell((replacement === i ? "In the customer’s bag" : "In " + bagName(i).toLowerCase()) + ". " + name + ".");
        items.querySelector("button").focus();
      }
    }
  }
  /** Register task: scan each item, see the total, then take the money and give change. */
  function register(t, box, { tell, done, helped }) {
    const s = T.sale(),
      L = lemonadeStand,
      scanned = new Set(),
      items = el("div", undefined, "sort-items"),
      ul = el("ul", undefined, "receipt"),
      stage = el("div");
    items.setAttribute("role", "group");
    items.setAttribute("aria-label", "Things to scan");
    box.append(items, ul, stage);
    /** One item to scan. Each is scanned once. */
    s.items.forEach(([name, pic, price], i) => {
      const b = button(
        "",
        /** Scans this item: it goes on the receipt with its price, and the next item gets the focus. */
        () => {
          scanned.add(i);
          b.disabled = true;
          const li = el("li");
          li.append(el("span", name), el("strong", L.fmt(price)));
          ul.append(li);
          globalThis.soundFx?.play?.("chime");
          tell("Beep! " + name + ", " + L.fmt(price) + ".");
          const next = items.querySelector("button:not(:disabled)");
          next ? next.focus() : pay();
        },
        "sort-item"
      );
      b.append(el("span", pic, "sort-pic"), el("span", "Scan the " + name.toLowerCase()));
      items.append(b);
    });
    /** The customer pays, and the person gives change. */
    function pay() {
      let given = [];
      const line = el("li", undefined, "is-total");
      line.append(el("span", "Total"), el("strong", L.fmt(s.total)));
      ul.append(line);
      const h = el("h4", s.name + " gives you " + L.fmt(s.paid)),
        tray = el("p", undefined, "lemon-tray"),
        money = el("div", undefined, "lemon-money"),
        tools = el("div", undefined, "day-actions"),
        help = el("ol", undefined, "lemon-help");
      h.tabIndex = -1;
      tray.setAttribute("aria-live", "polite");
      money.setAttribute("role", "group");
      money.setAttribute("aria-label", "Bills and coins");
      /** Shows the change counted so far. */
      const draw = () => {
        tray.textContent = "Change so far: " + L.fmt(given.reduce((a, b) => a + b, 0));
      };
      // A button for each coin and bill.
      for (const [value, label] of L.money) {
        const b = button(
          label,
          /** Adds this coin or bill to the change. */
          () => {
            given.push(value);
            draw();
          },
          "lemon-coin"
        );
        b.dataset.value = value;
        money.append(b);
      }
      const hand = button(
        "Hand over the change",
        /** Hands over the change. If it is right, the task is done. */
        () => {
          const r = L.check(s, given);
          if (r.ok) {
            hand.disabled = true;
            done(r.message);
          } else {
            helped.add("Giving change");
            tell(r.message);
          }
        },
        "vs-primary"
      );
      tools.append(
        hand,
        /** Takes the last coin or bill back. */
        button("Take one back", () => {
          given.pop();
          draw();
        }),
        /** Counts up from the price to what was paid, step by step. */
        button("Count up for me", () => {
          helped.add("Counting the change");
          help.replaceChildren(...L.countUp(s).map(([, label, at]) => el("li", label + " makes " + L.fmt(at))));
        })
      );
      stage.replaceChildren(
        h,
        el("p", s.change ? "How much change do you give back?" : "That’s just right. No change this time."),
        tray,
        money,
        tools,
        help
      );
      draw();
      h.focus();
    }
  }
  /** For the person and their job coach: what they did, and what took more tries. */
  function coach() {
    const log = T.load(localStorage),
      h = el("h3", "What needed help"),
      rows = [];
    h.tabIndex = -1;
    // A section for each task done, with how many times and what took another try.
    for (const t of T.tasks) {
      const s = T.summary(log, t.id);
      if (!s.times) continue;
      const box = el("section", undefined, "maker-print");
      box.append(el("h4", t.title), el("p", "Done " + s.times + " time" + (s.times > 1 ? "s" : "") + ". On my own: " + s.alone + "."));
      if (s.help.length) {
        const ul = el("ul");
        // Each thing that took another try, and how often.
        for (const x of s.help) ul.append(el("li", x.text + " (" + x.times + ")"));
        box.append(el("p", "Took another try:"), ul);
      }
      rows.push(box);
    }
    page.replaceChildren(
      h,
      el("p", "This list stays on this device. Show it to your job coach if you want to."),
      ...(rows.length ? rows : [el("p", "Nothing here yet. Try a job first.")]),
      ...(rows.length
        ? [
            /** Prints the job practice log. */
            button("Print it", () =>
              printSheet(
                "My job practice",
                rows.map(r => r.cloneNode(true))
              )
            ),
            /** Empties the log. */
            button("Clear this list", () => {
              T.save(localStorage, []);
              coach();
            })
          ]
        : []),
      button("All jobs", () => list())
    );
    h.focus();
  }
  const wanted = T.find(taskId);
  if (wanted) play(wanted);
  else list();
}
