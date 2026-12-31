/**
 * ui-potted-plants.js — Potted plants: five pots on a bench. Tap one to plant, water and pick. The pots can change places (794), and when
 * Walt says no there is something else to offer (795). Words and drawings are in potted-plants.js.
 */
/** The pots from left to right, for this visit. */
let pottedOrder = null;
/** Opens the bench with the pots as they were left. */
function openPottedPlants() {
  const P = pottedPlants,
    { stage, side, keys, tell } = hobbyPlay.open("Potted plants", "potted-play");
  pottedOrder ||= [...P.ids];
  const act = (type, id) => (personal = personalWorld.transition(personal, { type, id }));
  // The garden behind the bench: Walt with his watering can, and you.
  const garden = sceneWithPeople("garden", "potted-garden", [{ name: "Walt", doing: "can" }, { name: "Player" }], {
    phase: "day",
    season: "none"
  });
  // The garden picture's size.
  for (const [k, v] of Object.entries({ width: 720, height: 360 })) garden.setAttribute(k, v);
  // The garden is paler than the pots, so the pots are easy to find.
  const pale = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  // A pale layer over the garden, behind the person.
  for (const [k, v] of Object.entries({ width: 720, height: 360, fill: "#e8f9e0", opacity: 0.5 })) pale.setAttribute(k, v);
  garden.querySelector(".scene-person").before(pale);
  const left = i => 10 + i * 140,
    /** The left side of a pot's place on the bench. */
    leftOf = id => left(pottedOrder.indexOf(id)),
    svg = hobbyPlay.picture(
      "0 56 720 344",
      "",
      '<rect y="356" width="720" height="44" fill="#6b472d"/><rect y="326" width="720" height="34" rx="4" fill="#a7774f"/><path d="M0 343H720" stroke="#8f6340" stroke-width="2"/>' +
        P.ids
          .map(
            /** A place for each pot, with its name under it. */
            id =>
              `<g data-pot="${id}"></g><text data-name="${id}" y="388" text-anchor="middle" font-size="25" font-weight="700" fill="#fffaf0">${P.plants[id].name}</text>`
          )
          .join("")
    );
  svg.prepend(garden);
  svg.addEventListener("click", e => {
    // A tap on a plant's name counts, too.
    const { pot, name } = e.target.closest("[data-pot],[data-name]")?.dataset || {};
    if (pot || name) return tap(pot || name);
    if (e.target.closest('.scene-person[data-character="Walt"]')) tell(P.tip(personal.garden));
  });
  stage.append(svg);
  /** A watering can tips over the pot, and three drops fall. It is only for show: the plant has its water already. */
  function pour(id) {
    const can = document.createElementNS("http://www.w3.org/2000/svg", "g"),
      x = leftOf(id);
    can.setAttribute("class", "potted-can");
    can.setAttribute("pointer-events", "none");
    can.innerHTML =
      '<g class="can"><path d="M0 0H52V44H0Z" fill="#148ef0" stroke="#2b3270" stroke-width="3" stroke-linejoin="round"/><path d="M0 14L-34 -8M-40 -2L-28 -14" stroke="#2b3270" stroke-width="7" stroke-linecap="round"/><path d="M52 6Q80 8 72 30Q66 42 52 38" fill="none" stroke="#2b3270" stroke-width="6"/></g><g class="drops" fill="#1aa4ed"><circle r="5" cx="-6"/><circle r="5" cx="4"/><circle r="5" cx="14"/></g>';
    svg.append(can);
    const body = can.querySelector(".can"),
      drops = can.querySelector(".drops");
    hobbyPlay.move(
      svg,
      40,
      1000,
      /** Each of the 40 steps tips the can a little more, then the drops fall. */
      i => {
        const lean = Math.min(1, i / 12);
        body.setAttribute("transform", `translate(${x + 96} 128) rotate(${(-34 * lean).toFixed(1)})`);
        drops.setAttribute("transform", `translate(${x + 56} ${148 + ((i * 7) % 90)})`);
        drops.setAttribute("opacity", i < 12 ? "0" : "1");
      },
      () => can.remove()
    );
  }
  /** One tap does the next thing this pot needs. */
  function tap(id) {
    const was = personal.garden[id],
      type = P.next(was);
    act(type, id);
    svg.querySelector(".potted-can")?.remove();
    show();
    if (type === "plant") hobbyPlay.played("garden");
    if (type === "water") pour(id);
    soundFx.play(type === "water" ? "whoosh" : type === "harvest" ? "chime" : "tick");
    tell(P.after(id, was));
  }
  /** A button for each pot, which waters or tends it. */
  const pots = P.ids.map(id => {
      const b = button("", () => tap(id));
      b.dataset.plant = id;
      return b;
    }),
    potButtons = hobbyPlay.group("Pots", ...pots),
    second = el("div"),
    basket = el("div", undefined, "potted-basket"),
    title = el("h3", "Your basket");
  title.tabIndex = -1;
  /** Offers one plant to Walt. He can say no, and then it stays in the basket. */
  function offer(id) {
    const { walt, no } = P.plants[id],
      more = no ? P.instead(personal.harvests, id) : [];
    if (!no) act("give", id);
    second.replaceChildren();
    show();
    tell("Walt: " + walt + (no ? " It stays in your basket." : ""));
    if (!more.length) return;
    // A no is only about that one thing. Someone can offer another, or keep it all.
    const [first, ...rest] = more.map(x => button("Offer " + P.plants[x].some, () => offer(x)));
    second.append(
      hobbyPlay.group(
        "Offer something else",
        first,
        ...rest,
        button("Keep everything", () => {
          second.replaceChildren();
          tell("You keep it all. Walt: “Enjoy it!”");
          title.focus({ preventScroll: true });
        })
      )
    );
    first.focus({ preventScroll: true });
  }
  /** Which pot someone is moving. */
  let moving = pottedOrder[0];
  const rows = pickRow(
      "Which pot",
      P.ids.map(id => [id, P.plants[id].name]),
      () => [moving],
      /** Picks the pot to move and says where it is. */
      id => {
        moving = id;
        tell(P.place(pottedOrder, id));
        ends();
      }
    ),
    /** Moves the picked pot one place, with what grows in it. */
    shift = (words, by) =>
      button(words, () => {
        pottedOrder = P.move(pottedOrder, moving, by);
        svg.querySelector(".potted-can")?.remove();
        show();
        soundFx.play("tick");
        tell(P.place(pottedOrder, moving));
        ends();
      }),
    toLeft = shift("Move it left", -1),
    toRight = shift("Move it right", 1),
    bench = el("details", undefined, "setting-fold potted-move");
  /** A pot at the end of the bench can only go one way. The keyboard goes to the button that still works. */
  function ends() {
    const at = pottedOrder.indexOf(moving);
    toLeft.disabled = at === 0;
    toRight.disabled = at === pottedOrder.length - 1;
    if (toLeft.disabled && [toLeft, document.body].includes(document.activeElement)) toRight.focus();
    if (toRight.disabled && [toRight, document.body].includes(document.activeElement)) toLeft.focus();
  }
  bench.append(el("summary", "Move the pots"), rows, hobbyPlay.group("Move the pot", toLeft, toRight));
  /** Draws the pots, the names of their buttons and the basket. */
  function show() {
    const seen = [];
    // Draw each plant as it is now, and list what it looks like for the picture's name.
    for (const id of pottedOrder) {
      const at = personal.garden[id],
        x = leftOf(id),
        pot = svg.querySelector(`[data-pot="${id}"]`);
      pot.setAttribute("transform", `translate(${x} 140)`);
      svg.querySelector(`[data-name="${id}"]`).setAttribute("x", x + 70);
      pot.innerHTML = '<rect width="140" height="200" fill="transparent"/>' + P.art(id, at);
      seen.push(id + ", " + P.state(at).toLowerCase());
    }
    svg.setAttribute("aria-label", "Five pots on a bench, with Walt behind them: " + seen.join("; ") + ".");
    // Each pot's button says what the plant is and how it is, and the buttons stand in the same order as the pots.
    if ([...potButtons.children].map(b => b.dataset.plant).join() !== pottedOrder.join())
      potButtons.append(...pottedOrder.map(id => pots.find(b => b.dataset.plant === id)));
    // The words on each button.
    for (const b of pots) {
      const at = personal.garden[b.dataset.plant];
      b.replaceChildren(el("span", P.label(b.dataset.plant, at)), el("small", P.state(at)));
    }
    const here = basket.contains(document.activeElement),
      got = P.ids.filter(id => personal.harvests[id]);
    basket.replaceChildren(
      ...(got.length
        ? /** One thing I picked, with its picture. */
          got.map(id => {
            const row = el("div", undefined, "potted-row"),
              pic = hobbyPlay.picture("0 0 60 60", "", P.picked(id)),
              give = button("Offer to Walt", () => offer(id));
            pic.setAttribute("aria-hidden", "true");
            give.setAttribute("aria-label", "Offer to Walt: " + P.plants[id].some);
            give.dataset.scan = "true";
            row.append(pic, el("span", P.plants[id].name + ": " + personal.harvests[id]), give);
            return row;
          })
        : [el("p", "Nothing yet. Pick a plant when you see stars.")])
    );
    if (here) (basket.querySelector("button") || title).focus({ preventScroll: true });
  }
  side.append(
    el("p", "A drop means it needs water. Stars mean it’s ready."),
    title,
    basket,
    second,
    bench,
    hobbyPlay.group(
      "The garden",
      button("Ask Walt", () => tell(P.tip(personal.garden))),
      hobbyPlay.memory("garden", tell)
    )
  );
  keys.append(potButtons);
  show();
  ends();
  tell("Tap a pot to plant something.");
}
