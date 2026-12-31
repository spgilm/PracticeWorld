/**
 * ui-fishing.js — Fishing at the lake: tap the water, wait for a fish as long as you like, and pull it in. A catch can be looked at up
 * close, next to another fish (790). The rules are in hobby-rules.js and fish-look.js.
 */
const fishingGame = (() => {
  "use strict";
  const R = hobbyRules,
    ink = "#212659";
  /** How many fish are in the bucket on the dock, until the page is opened again. */
  let bucket = 0;
  /** The sides of each kind of fish. All of them look left, from 12 to 186. `low` and `high` are the edges of the body. */
  const bodies = {
    round: {
      high: "Q44 12 104 16Q160 22 186 58",
      low: "Q160 98 104 102Q44 104 12 60",
      mid: "Q90 44 186 58",
      fin: "M74 18Q104 -8 146 26Z",
      under: "M96 100Q112 122 136 92Z"
    },
    usual: {
      high: "Q56 22 112 28Q160 36 186 58",
      low: "Q160 84 112 90Q56 94 12 60",
      mid: "Q96 48 186 58",
      fin: "M84 28Q108 2 140 36Z",
      under: "M100 90Q112 110 134 84Z"
    },
    long: {
      high: "Q60 38 124 42Q168 46 186 58",
      low: "Q168 74 124 78Q60 80 12 60",
      mid: "Q96 52 186 58",
      fin: "M136 44Q150 22 170 50Z",
      under: "M136 77Q150 96 168 70Z"
    }
  };
  const eyeAt = { round: [42, 50], usual: [44, 52], long: [48, 55] };
  /**
   * A fish as SVG markup, 220 wide and 120 high.
   * @param {string} id A key of hobbyRules.fish, or "boot".
   * @param {boolean} [met] Someone they haven't met yet is only a shape.
   */
  function art(id, met = true) {
    if (id === "boot")
      return `<path d="M70 14H124V66Q168 70 174 92V104H70Z" fill="${met ? "#774622" : "#a3caee"}" stroke="${met ? "#522814" : "#8db8df"}" stroke-width="4" stroke-linejoin="round"/>${met ? '<path d="M66 104H178V112H66Z" fill="#2d2234"/><path d="M80 30H112M80 46H112M82 62H112" stroke="#e5c079" stroke-width="4" stroke-linecap="round"/><path d="M138 84Q150 60 142 40M150 86Q168 66 158 50" stroke="#32a754" stroke-width="5" fill="none" stroke-linecap="round"/>' : ""}`;
    const look = R.fish[id][3],
      b = bodies[look.shape],
      whole = "M12 60" + b.high + b.low + "Z",
      tail = "M178 58L212 28Q202 58 212 90Z",
      [ex, ey] = eyeAt[look.shape];
    if (!met) return `<path d="${tail}${b.fin}${b.under}${whole}" fill="#a3caee"/>`;
    const clip = "fish-" + id,
      marks = [];
    if (look.bars)
      // Stripes across the fish's body, every 21 pixels.
      for (let x = 66; x < 170; x += 21) marks.push(`<path d="M${x} 6L${x + 8} 78L${x + 15} 6Z" fill="${look.bars}" opacity=".75"/>`);
    if (look.line) marks.push(`<path d="M50 60Q110 50 186 58" stroke="${look.line}" stroke-width="9" fill="none" opacity=".85"/>`);
    if (look.chain)
      // A chain of six rings along its side.
      for (let i = 0; i < 6; i++)
        marks.push(`<ellipse cx="${74 + i * 18}" cy="58" rx="10" ry="7" fill="none" stroke="${look.chain}" stroke-width="3"/>`);
    if (look.dots)
      // Twelve dots in a wavy row.
      for (let i = 0; i < 12; i++) marks.push(`<circle cx="${68 + i * 9}" cy="${[40, 50, 36, 46][i % 4]}" r="2.8" fill="${look.dots}"/>`);
    return (
      `<g stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"><path d="${tail}" fill="${look.back}"/><path d="${b.fin}" fill="${look.back}"/><path d="${b.under}" fill="${look.belly}"/></g>` +
      `<clipPath id="${clip}"><path d="${whole}"/></clipPath><path d="${whole}" fill="${look.belly}"/><g clip-path="url(#${clip})"><path d="M12 60${b.high}Q96 ${look.shape === "long" ? 58 : 60} 12 60Z" fill="${look.back}"/>${marks.join("")}</g>` +
      `<path d="${whole}" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="M${ex + 20} ${ey - 14}Q${ex + 29} ${ey + 8} ${ex + 18} ${ey + 26}" fill="none" stroke="${ink}" stroke-width="2.4" opacity=".6"/>` +
      `<path d="M12 60Q${id === "bass" ? "34 72 52 66" : "24 66 32 65"}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="${ex}" cy="${ey}" r="7.5" fill="#ffffff" stroke="${ink}" stroke-width="2"/><circle cx="${ex - 1}" cy="${ey}" r="3.6" fill="${ink}"/>` +
      (look.whiskers
        ? `<path d="M18 62Q2 74 6 92M24 66Q18 84 26 98M18 54Q4 46 2 34" fill="none" stroke="${look.whiskers}" stroke-width="3" stroke-linecap="round"/>`
        : "")
    );
  }
  const card = (id, met, label) => hobbyPlay.picture("-4 -10 226 134", label, art(id, met));

  /** Lakeside fishing: tap the water to cast, wait for a bite, pull it in, then keep it or let it go. */
  function open() {
    const { dialog, stage, side, keys, tell } = hobbyPlay.open("Lakeside fishing", "fishing-play");
    keys.after(hobbyPlay.quietGame(dialog, "fishing"));
    /** `at` is the float. `who` is the fish on the line. */
    let at = null,
      spot = null,
      who = null,
      got = null,
      water;
    const dark = () => ["evening", "night"].includes(globalThis.practiceSky?.now().phase);
    const kept = () => R.load(localStorage);
    /** The lake, closer in, so there is more water to tap. */
    function draw() {
      water = hobbyStage.stage("lake", [{ name: "Player", doing: "rod" }], { cast: !!at, at: at || undefined, fish: bucket });
      water.setAttribute("viewBox", "132 62 566 298");
      /** Tapping the lake: pulls in a fish that is biting, or casts where the water was tapped. */
      water.addEventListener("click", e => {
        const [x, y] = hobbyPlay.pointIn(water, e);
        if (got) return;
        if (who) return pull();
        if (y < 232 || (x < 330 && y < 330)) return tell("Tap the water to cast your line.");
        cast(Math.min(690, Math.max(344, x)), Math.min(350, Math.max(240, y)));
      });
      stage.replaceChildren(water);
    }
    /** Puts the float on the water and sends a fish to look at it. */
    function cast(x, y) {
      at = [Math.round(x), Math.round(y)];
      spot = R.spotAt(x, y);
      who = null;
      draw();
      soundFx.play("whoosh", { game: "fishing" });
      tell("Your line is in the water. Wait and see.");
      actions();
      const id = R.bite(spot[0], kept().fish, dark()),
        here = at,
        swim = document.createElementNS("http://www.w3.org/2000/svg", "g");
      swim.innerHTML = `<path d="M0 0Q14 -12 32 -3L46 -12V12L32 3Q14 12 0 0Z" fill="#394178" opacity=".6"/>`;
      water.querySelector(".lake-float").before(swim);
      const from = x > 520 ? -90 : 90,
        flip = from > 0 ? 1 : -1;
      hobbyPlay.move(
        water,
        60,
        2600,
        /** Each of the 60 steps moves the fish a little closer to the float. */
        i =>
          swim.setAttribute(
            "transform",
            `translate(${(at[0] + (from * (59 - i)) / 59 + 8 * flip).toFixed(1)} ${at[1] + 16}) scale(${flip} 1)`
          ),
        () => {
          // Someone may have cast again in the meantime.
          if (at !== here || got) return;
          who = id;
          water.classList.add("is-biting");
          soundFx.play("tick", { game: "fishing" });
          tell("Something is on the line! Pull it in when you are ready.");
          actions();
        }
      );
    }
    /** Brings the line back, with or without a fish. */
    function pull() {
      const id = who;
      at = null;
      who = null;
      if (!id) {
        draw();
        tell("Your line is back. No fish this time.");
        actions();
        return;
      }
      got = id;
      const d = kept(),
        fresh = !d.fish[id];
      R.save(localStorage, { ...d, fish: { ...d.fish, [id]: (d.fish[id] || 0) + 1 } });
      draw();
      soundFx.play("chime", { game: "fishing" });
      hobbyPlay.played("fishing");
      tell(
        id === "boot"
          ? "It’s an old boot!"
          : "You caught a " + R.fish[id][0].toLowerCase() + "!" + (fresh ? " That is a new one for you." : "")
      );
      actions();
      side.querySelector("button")?.focus({ preventScroll: true });
    }
    /** What happens to the catch. */
    function letGo(words, keep) {
      if (keep) bucket++;
      got = null;
      draw();
      tell(words);
      actions();
      side.querySelector("h3").focus({ preventScroll: true });
    }
    /** Everyone who lives in the lake. The ones someone hasn't met are only shapes. */
    function journal() {
      const met = kept().fish,
        ids = Object.keys(R.fish),
        n = ids.filter(id => met[id]).length,
        box = el("details", undefined, "setting-fold fish-book"),
        list = el("ul");
      box.append(el("summary", "Fish you have met: " + n + " of " + ids.length), list);
      // Each fish in the book: its picture and name once met, otherwise Not met yet.
      for (const id of ids) {
        const li = el("li");
        li.append(card(id, !!met[id], met[id] ? R.fish[id][0] : "Not met yet"), el("span", met[id] ? R.fish[id][0] : "Not met yet"));
        if (met[id]) li.append(el("small", R.fish[id][2]));
        list.append(li);
      }
      box.open = !!dialog.querySelector(".fish-book[open]");
      return box;
    }
    /** The catch and another fish side by side, large, with what is the same and what isn't. The choice about the catch waits. */
    function closer(other = fishLook.others(got, kept().fish)[0]) {
      const name = id => R.fish[id][0],
        title = el("h3", "A closer look"),
        two = el("div", undefined, "fish-two"),
        choices = fishLook.others(got, kept().fish);
      title.tabIndex = -1;
      // Each of the two, with its name.
      for (const id of [got, other]) {
        const box = el("figure");
        // The other fish can be one they haven't caught yet. This is like a page in a fish book.
        box.append(card(id, true, name(id)), el("figcaption", name(id) + (id === got ? " (yours)" : "")));
        two.append(box);
      }
      side.replaceChildren(
        title,
        two,
        ...fishLook.compare(got, other, id => name(id).toLowerCase()).map(words => el("p", words)),
        hobbyPlay.group(
          "Go on",
          /** Back to the same choice: let it go, or put it in the bucket. */
          button(
            "Back to my fish",
            () => {
              actions();
              side.querySelector("h3").focus({ preventScroll: true });
            },
            "vs-primary"
          )
        ),
        // With only one other fish there is nothing to pick.
        ...(choices.length > 1
          ? [
              el("h4", "Look at it next to"),
              pickRow(
                "Look at it next to",
                choices.map(id => [id, name(id)]),
                () => [other],
                /** Another fish to compare with. The keyboard stays on the pick. */
                id => {
                  closer(id);
                  side.querySelector('[data-value="' + id + '"]').focus();
                }
              )
            ]
          : [])
      );
    }
    /** What someone can do beside the picture. */
    function actions() {
      // These buttons are new each time. Someone on a keyboard goes on from the one that takes the old one's place.
      const here = [side, keys].some(box => box.contains(document.activeElement)),
        parts = [],
        title = el("h3", got ? (got === "boot" ? "An old boot" : R.fish[got][0]) : at ? spot[1] : "Where will you cast?");
      title.tabIndex = -1;
      parts.push(title);
      if (got) {
        const pic = card(got, true, title.textContent);
        pic.classList.add("fish-big");
        parts.push(pic);
        if (got === "boot")
          parts.push(
            el("p", "Someone’s litter. The lake is cleaner without it."),
            hobbyPlay.group(
              "The boot",
              button("Put it in the trash", () => letGo("In the trash. Thank you, says the lake."), "vs-primary")
            )
          );
        else {
          const [name, size, fact] = R.fish[got];
          parts.push(
            el("p", size + " " + fact),
            hobbyPlay.group(
              "The fish",
              button("Let it go", () => letGo("The " + name.toLowerCase() + " swims away."), "vs-primary"),
              button("Put it in the bucket", () => letGo("The " + name.toLowerCase() + " is in the bucket.", true)),
              /** Looks at it up close first. Nothing is decided by looking. */
              button("Look closer", () => {
                closer();
                side.querySelector("h3").focus({ preventScroll: true });
              })
            )
          );
        }
      } else if (at)
        parts.push(
          el("p", who ? "Tap the water, or press the button." : "You can wait, or tap another place to cast again."),
          hobbyPlay.group("Your line", button(who ? "Pull it in" : "Bring the line back", pull, who ? "vs-primary" : undefined))
        );
      else parts.push(el("p", "Different fish live in different places."));
      side.replaceChildren(
        ...parts,
        journal(),
        el("p", "In real life, most adults need a fishing license. Ask where you live.", "vs-note")
      );
      keys.hidden = !!got || !!at;
      if (here) (side.querySelector(".hobby-buttons button") || title).focus({ preventScroll: true });
    }
    keys.append(hobbyPlay.group("Where to cast", ...R.spots.map(([, words, x, y]) => button(words, () => cast(x, y)))));
    draw();
    actions();
    tell("Tap the water to cast your line.");
    // "Simplify scenery" hides the lake, so the buttons take over.
    if (!water.getClientRects().length) keys.open = true;
  }
  return { open, art };
})();
/** Opens the lake. */
function openFishing() {
  fishingGame.open();
}
