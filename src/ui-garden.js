/** ui-garden.js — My garden: plant, water, pick, then keep, share or sell (roadmap item 177). */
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
  /** The garden: each bed with what grows there, what it needs today, and the basket of what was picked. */
  function draw(focus) {
    const beds = el("div", undefined, "garden-beds"),
      basket = el("section", undefined, "garden-basket");
    /** A bed for each plot: its plant and picture, and the buttons for what it needs. */
    s.plots.forEach((p, i) => {
      const x = p && G.find(p.k),
        bed = el("div", undefined, "garden-bed"),
        h = el("h4", p ? x.name : "Empty bed"),
        tools = el("div", undefined, "day-actions");
      bed.dataset.bed = i;
      if (!p) tools.append(button("Plant in bed " + (i + 1), () => seeds(i), "vs-primary"));
      else if (G.ready(p))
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
      bed.append(picture(p), h, el("p", p ? G.words[G.stage(p)] : "Ready for seeds", "vs-note"), tools);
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
  /** What will you plant: the seeds to choose for an empty bed. */
  function seeds(i) {
    const h = el("h3", "What will you plant?");
    h.tabIndex = -1;
    const list = el("div", undefined, "garden-seeds");
    // A button for each plant that can go in an empty bed.
    for (const x of G.kinds) {
      /** Plants it in this bed and says so. */
      const b = button("", () => {
          s = G.plant(s, i, x.id);
          keep();
          say.textContent = "You planted " + x.name.toLowerCase() + " in bed " + (i + 1) + ".";
          draw(i);
        }),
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
      list,
      button("Back to my garden", () => draw(i))
    );
    h.focus();
  }
  draw();
}
