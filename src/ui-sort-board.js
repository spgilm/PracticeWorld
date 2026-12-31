/**
 * ui-sort-board.js — Things on one side, places on the other: pick a thing, then pick where it goes. Works by touch,
 * keyboard and switch. Used by Sort it, the sharing circles and the job tasks.
 * @param {HTMLElement} host Emptied and filled.
 * @param {string|object} from A set name from game-sort.js, or a set of the same shape.
 * @param {{tell?:Function,onDone?:Function,onTry?:Function,done?:string,again?:string,itemsLabel?:string,binsLabel?:string,placed?:object,onPlace?:Function}} [opts] `tell` says what happened. `onTry` hears about each wrong place.
 */
function sortBoard(host, from, opts = {}) {
  let state = sortGame.start(from);
  // A decision board can reopen with cards in place. Other games always start empty.
  if (opts.placed) state.placed = { ...opts.placed };
  const set = sortGame.setOf(state),
    items = el("div", undefined, "sort-items"),
    bins = el("div", undefined, "sort-bins");
  const say = el("p", undefined, "vs-note");
  say.setAttribute("role", "status");
  const tell =
    opts.tell ||
    /** Without its own way to speak, the board says things in its note. */
    (text => {
      say.textContent = text;
    });
  items.setAttribute("role", "group");
  items.setAttribute("aria-label", opts.itemsLabel || "Things to sort");
  bins.setAttribute("role", "group");
  bins.setAttribute("aria-label", opts.binsLabel || "Where they go");
  // Long names in narrow tiles turn into towers of short lines, so those boards get wider tiles.
  items.classList.toggle(
    "has-long-names",
    set.items.some(([, label]) => label.length > 16)
  );
  host.replaceChildren(items, bins, ...(opts.tell ? [] : [say]));
  /** The picture beside a name. A screen reader hears only the name. */
  const picture = pic => {
    const p = el("span", pic, "sort-pic");
    p.setAttribute("aria-hidden", "true");
    return p;
  };
  /** Draws the things left to sort and the bins with what is in each. */
  function draw() {
    items.replaceChildren(
      ...set.items
        .filter(x => !state.placed[x[0]])
        /** One thing to pick up. Picking it again puts it down. */
        .map(([id, label, pic]) => {
          const b = button(
            "",
            /** Picks this thing up, says so, and moves to the places it can go. */
            () => {
              state = sortGame.hold(state, id);
              draw();
              tell(label + ". Now pick where it goes.");
              bins.querySelector("button")?.focus();
            },
            "sort-item"
          );
          b.append(picture(pic), el("span", label));
          b.setAttribute("aria-pressed", String(state.held === id));
          return b;
        })
    );
    bins.replaceChildren(
      /** One bin: pressing it drops the held thing in. */
      ...set.bins.map(([id, label, pic]) => {
        const box = el("div", undefined, "sort-bin");
        const b = button("", () => drop(id), "sort-bin-button");
        b.append(picture(pic), el("span", label));
        const inside = el("ul", undefined, "sort-inside");
        inside.setAttribute("aria-label", "In " + label);
        // List the things already in this place.
        for (const [itemId, binId] of Object.entries(state.placed))
          if (binId === id) {
            const it = set.items.find(x => x[0] === itemId);
            const row = pictured(el("li"), it[2], it[1]);
            if (opts.placed) {
              /** Pick up just this card. Other placements stay where the person put them. */
              const move = button("Move", () => {
                const placed = { ...state.placed };
                delete placed[itemId];
                state = sortGame.hold({ ...state, placed }, itemId);
                opts.onPlace?.(placed);
                draw();
                tell(it[1] + ". Pick a new place.");
                bins.querySelector("button").focus();
              });
              move.setAttribute("aria-label", "Move " + it[1]);
              row.append(move);
            }
            inside.append(row);
          }
        box.append(b, inside);
        return box;
      })
    );
  }
  /** Drops the held thing in a bin. A wrong bin gives a hint and the thing stays in hand. */
  function drop(binId) {
    const held = set.items.find(x => x[0] === state.held);
    if (!held) {
      tell("Pick a thing first.");
      items.querySelector("button")?.focus();
      return;
    }
    state = sortGame.drop(state, binId);
    // Whoever made the board can have words of its own for what just went in.
    const said = state.event !== "try" && opts.onPlace?.(state.placed, held);
    draw();
    if (state.event === "try") {
      tell("Try another place. " + state.hint);
      opts.onTry?.(held, binId);
    } else if (state.event === "done") {
      tell(opts.done || "All sorted!");
      opts.onDone?.(state);
    } else {
      tell(said || held[1] + " is in. Pick the next thing.");
      items.querySelector("button")?.focus();
    }
  }
  draw();
}
