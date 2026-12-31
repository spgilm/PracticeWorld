/**
 * ui-garden.js — My garden: plant, water, pick, then keep, share or sell (roadmap item 177). Each bed can have a plan for what comes
 * next, and be looked at in every season.
 */
function openMyGarden() {
  const G = myGarden,
    dialog = dayWorkspace.open("My garden"),
    page = el("div");
  dialog.classList.add("lessons", "my-garden");
  dialog.append(page);
  const NS = "http://www.w3.org/2000/svg",
    fmt = c => "$" + (c / 100).toFixed(2),
    today = new Date(),
    when = G.season(today),
    v = G.visit(G.load(localStorage), today);
  let s = v.state,
    // The season the pictures show. Looking at another one changes nothing in the garden.
    look = when;
  /** Saves the garden, or says the browser isn't saving. */
  const keep = () => {
    if (!G.save(localStorage, s)) announce("This browser is not saving right now.");
  };
  keep();
  const say = el("p", undefined, "lesson-feedback");
  say.setAttribute("role", "status");
  say.textContent = G.away(v.days);
  /** A picture of the plant `p`, in snow when looking at winter. */
  const picture = p => {
    const a = document.createElementNS(NS, "svg");
    a.setAttribute("viewBox", "0 0 120 130");
    a.setAttribute("aria-hidden", "true");
    a.innerHTML = G.art(p, look === "winter");
    return a;
  };
  /** A heading that can take the focus. */
  const title = words => {
    const h = el("h3", words);
    h.tabIndex = -1;
    return h;
  };
  /** The garden: each bed with what grows there, what it needs today, and the basket of what was picked. */
  function draw(focus) {
    const beds = el("div", undefined, "garden-beds"),
      basket = el("section", undefined, "garden-basket");
    /** A bed for each plot: its plant and picture, and the buttons for what it needs. */
    s.plots.forEach((p, i) => {
      const x = p && G.find(p.k),
        planned = G.find(s.plans[i]),
        bed = el("div", undefined, "garden-bed"),
        h = el("h4", p ? x.name : "Empty bed"),
        tools = el("div", undefined, "day-actions");
      bed.dataset.bed = i;
      if (!p) {
        // A plan is only an offer. Nothing is planted until someone presses it.
        if (planned) tools.append(button("Plant the " + planned.name.toLowerCase(), () => plantIn(i, planned), "vs-primary"));
        tools.append(
          button(
            planned ? "Something else in bed " + (i + 1) : "Plant in bed " + (i + 1),
            () => seeds(i),
            planned ? undefined : "vs-primary"
          )
        );
      } else if (G.ready(p))
        tools.append(
          button(
            "Pick the " + x.name.toLowerCase(),
            /** Picks what is ripe in this bed and says how much. */
            () => {
              s = G.pick(s, i);
              keep();
              say.textContent = "You picked " + x.gives + " " + x.name.toLowerCase() + ".";
              draw(i);
            },
            "vs-primary"
          )
        );
      else {
        const wet = p.w === G.dayOf(today),
          /** Waters this bed, once a day. */
          b = button(wet ? "Watered today" : "Water the " + x.name.toLowerCase(), () => {
            s = G.water(s, i, today);
            keep();
            say.textContent = "The " + x.name.toLowerCase() + " got water.";
            draw(i);
          });
        b.disabled = wet;
        tools.append(
          b,
          /** Takes the plant out of this bed, with Undo. */
          button("Take out the " + x.name.toLowerCase(), () => {
            const old = s;
            s = G.takeOut(s, i);
            keep();
            say.textContent = "Bed " + (i + 1) + " is empty now.";
            draw(i);
            /** Puts the plant back. */
            undoNote("The " + x.name.toLowerCase() + " came out.", () => {
              s = old;
              keep();
              draw(i);
            });
          })
        );
      }
      bed.append(picture(p), h, el("p", p ? G.words[G.stage(p)] : "Ready for seeds", "vs-note"));
      if (planned) bed.append(el("p", "Next: " + planned.name, "garden-next"));
      bed.append(tools);
      if (p) {
        const more = el("details", undefined, "garden-more"),
          ways = el("div", undefined, "day-actions"),
          /** A button for this bed. Its name says which bed, for someone who can't see where it is. */
          go = (words, act) => {
            const b = button(words, act);
            b.setAttribute("aria-label", words + ", bed " + (i + 1));
            return b;
          };
        ways.append(
          go(planned ? "Change the plan" : "Plan what’s next", () => seeds(i, true)),
          go("See it in each season", () => seasonsOf(i))
        );
        more.append(el("summary", "More for bed\u00a0" + (i + 1)), ways);
        bed.append(more);
      }
      beds.append(bed);
    });
    basket.append(el("h3", "My basket"));
    const list = Object.entries(s.basket);
    if (!list.length) basket.append(el("p", "Your basket is empty. Things you pick go here."));
    // A row for each thing in the basket, with Share and Sell.
    for (const [id, n] of list) {
      const x = G.find(id),
        row = el("div", undefined, "garden-row"),
        name = x.name.toLowerCase();
      row.append(
        el("strong", x.pic + " " + n + " " + name),
        /** Gives them to a neighbor. */
        button("Share the " + name, () => {
          s = G.share(s, id);
          keep();
          say.textContent = "“Thank you! These look great,” says your neighbor.";
          draw("basket");
        }),
        // Two uses for one basket: some to share, the rest to keep (792).
        ...(n > 1 ? [button("Share some " + name + ", keep some", () => some(id))] : []),
        /** Sells them at the market. */
        button("Sell the " + name + " for " + fmt(n * x.price), () => {
          s = G.sell(s, id);
          keep();
          say.textContent = "You sold them at the market for " + fmt(n * x.price) + ".";
          draw("basket");
        })
      );
      basket.append(row);
    }
    basket.append(el("p", "Money jar: " + fmt(s.jar) + ". Shared with neighbors: " + s.shared + "."));
    const [sky, idea, then] = G.weather(today, when),
      day = el("section", undefined, "garden-day"),
      did = el("p", undefined, "vs-note"),
      seasons = el("details", undefined, "garden-seasons");
    did.setAttribute("role", "status");
    day.append(
      el("strong", "Today in the garden: "),
      document.createTextNode(sky + " "),
      /** Says what happened after doing today's idea. */
      button(idea, () => {
        did.textContent = then;
      }),
      did
    );
    seasons.open = look !== when;
    seasons.append(
      el("summary", "Look at another season"),
      pickRow(
        "Season",
        [
          ["spring", "Spring", "🌷"],
          ["summer", "Summer", "☀️"],
          ["fall", "Fall", "🍂"],
          ["winter", "Winter", "❄️"]
        ],
        () => [look],
        /** Looks at the garden in another season. */
        id => {
          look = id;
          draw("season");
        }
      ),
      el("p", "Grows fast in " + look + ": " + G.likes(look).join(", ").toLowerCase() + ".")
    );
    page.replaceChildren(
      el("p", "Plants grow between your visits. You can come back tomorrow or next month. Nothing dies."),
      day,
      seasons,
      el(
        "p",
        {
          winter: "It’s winter, so most plants grow slowly. Kale likes the cold.",
          spring: "It’s spring. Lettuce, carrots and strawberries grow fast.",
          summer: "It’s summer. Tomatoes and sunflowers grow fast.",
          fall: "It’s fall. Pumpkins and kale grow fast."
        }[when],
        "vs-note"
      ),
      say,
      beds,
      basket
    );
    if (focus === "season") seasons.querySelector('[aria-pressed="true"]').focus();
    else if (focus === "basket") (basket.querySelector("button") || basket.querySelector("h3")).focus?.();
    else if (focus !== undefined)
      (
        beds.children[focus].querySelector("button:not(:disabled)") || beds.children[(focus + 1) % G.PLOTS].querySelector("button")
      )?.focus();
  }
  /** Plants `x` in bed `i` and says so. */
  function plantIn(i, x) {
    s = G.plant(s, i, x.id);
    keep();
    say.textContent = "You planted " + x.name.toLowerCase() + " in bed " + (i + 1) + ".";
    draw(i);
  }
  /** Writes down what comes next in bed `i`, or takes the note away. The plant that is there stays. */
  function planIn(i, x) {
    s = G.plan(s, i, x && x.id);
    keep();
    say.textContent = x
      ? "Next in bed " + (i + 1) + ": " + x.name.toLowerCase() + ". You can plant it when the bed is empty."
      : "Bed " + (i + 1) + " has no plan.";
    draw(i);
  }
  /**
   * How many to share: a number to make smaller or bigger, and what stays. Nothing leaves the basket before Share, and going back
   * leaves it as it was.
   */
  function some(id) {
    const all = s.basket[id],
      x = G.find(id),
      name = x.name.toLowerCase(),
      h = title("How many will you share?"),
      words = el("p", undefined, "garden-split"),
      ways = el("div", undefined, "day-actions"),
      end = el("div", undefined, "day-actions");
    words.setAttribute("role", "status");
    let give = Math.ceil(all / 2);
    /** One more or one fewer to share. */
    const fewer = button("Share one fewer", () => count(-1)),
      more = button("Share one more", () => count(1)),
      go = button(
        "",
        /** Shares that many. The rest stays in the basket. */
        () => {
          s = G.share(s, id, give);
          keep();
          say.textContent = "“Thank you! These look great,” says your neighbor. You kept " + (all - give) + ".";
          draw("basket");
        },
        "vs-primary"
      );
    /** Changes the number and shows both parts: what goes and what stays. */
    function count(by) {
      give = Math.min(all - 1, Math.max(1, give + by));
      words.textContent = x.pic + " " + give + " to share. " + (all - give) + " to keep.";
      go.textContent = "Share " + give + ", keep " + (all - give);
      fewer.disabled = give === 1;
      more.disabled = give === all - 1;
      // A button that just became gray gives the keyboard to the other one.
      if (document.activeElement === document.body || document.activeElement?.disabled) (fewer.disabled ? more : fewer).focus();
    }
    ways.append(fewer, more);
    end.append(
      go,
      button("Go back", () => draw("basket"))
    );
    page.replaceChildren(h, el("p", "You have " + all + " " + name + "."), words, ways, end);
    count(0);
    h.focus();
  }
  /** What grows in one bed, full-grown, in each of the four seasons. It is only a look: the plant and its dates stay as they are (793). */
  function seasonsOf(i) {
    const x = G.find(s.plots[i].k),
      h = title(x.name + " in each season"),
      list = el("ul", undefined, "garden-year");
    // A card for each season: how the bed looks then, and how fast this plant grows.
    for (const [id, label] of [
      ["spring", "Spring"],
      ["summer", "Summer"],
      ["fall", "Fall"],
      ["winter", "Winter"]
    ]) {
      const card = el("li"),
        view = document.createElementNS(NS, "svg"),
        { words, days } = G.pace(x, id);
      view.setAttribute("viewBox", "0 0 120 130");
      view.setAttribute("aria-hidden", "true");
      view.innerHTML = G.sky(id) + G.art({ k: x.id, g: x.need, w: "" }, id === "winter");
      card.append(view, el("strong", label + (id === when ? " (now)" : "")), el("span", words + ". About " + days + " days from seed."));
      list.append(card);
    }
    page.replaceChildren(
      h,
      el("p", "This is how it looks when it’s ready to pick. It is only a look. Your plant stays just as it is."),
      list,
      button("Back to my garden", () => draw(i), "vs-primary")
    );
    h.focus();
  }
  /** What will you plant: the seeds to choose for an empty bed, or with `later` for the bed's plan. */
  function seeds(i, later) {
    const h = title(later ? "What comes next in bed " + (i + 1) + "?" : "What will you plant?");
    const list = el("div", undefined, "garden-seeds");
    // A button for each plant that can go in the bed.
    for (const x of G.kinds) {
      const b = button("", () => (later ? planIn(i, x) : plantIn(i, x))),
        days = Math.ceil(x.need / G.speed(x, when));
      b.append(
        picture({ k: x.id, g: x.need, w: "" }),
        el("strong", x.name),
        el("span", "About " + days + " days" + (x.like.includes(when) ? ". Likes this season" : ""))
      );
      list.append(b);
    }
    page.replaceChildren(
      h,
      ...(later ? [el("p", "This is a plan. Nothing is planted yet.")] : []),
      list,
      ...(later && s.plans[i] ? [button("No plan", () => planIn(i, null))] : []),
      button("Back to my garden", () => draw(i))
    );
    h.focus();
  }
  draw();
}
