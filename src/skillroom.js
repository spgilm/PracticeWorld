/**
 * skillroom.js — Interactive activity-room projection and temporary transfer animation. Commit state before effects; cancel animations when leaving or redrawing.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Spatial layout and cancelable post-commit transfer animation. Presentation never owns gameplay state.
  const H = typeof module !== "undefined" ? require("./skillplay.js") : globalThis.skillPlay;
  const layouts = {
    kitchen: { sink: [1, 2, 1, 1], item0: [2, 2, 1, 1], item1: [3, 2, 1, 1], item2: [4, 2, 1, 1], destination: [2, 3, 3, 1] },
    laundry: { item0: [1, 2, 1, 1], item1: [2, 2, 1, 1], destination: [3, 2, 2, 2] },
    tidy: { item0: [1, 2, 1, 1], item1: [2, 2, 1, 1], destination: [3, 2, 2, 2] },
    shopping: { item0: [1, 2, 1, 1], item1: [2, 2, 1, 1], item2: [3, 2, 1, 1], destination: [2, 3, 3, 1] },
    travel: { item0: [1, 2, 1, 1], item1: [2, 2, 1, 1], item2: [3, 2, 1, 1], destination: [2, 3, 3, 1] },
    routine: { item0: [1, 2, 1, 1], item1: [2, 2, 1, 1], item2: [3, 2, 1, 1], destination: [2, 3, 3, 1] }
  };
  /** Where things are in the room for this skill, with the kitchen shared by all kitchen skills. */
  function layout(kind, id) {
    const d = H.definition(kind, id),
      key = kind === "kitchen" ? "kitchen" : id;
    const l = layouts[key];
    return {
      key,
      slots: [
        ...(kind === "kitchen" ? [{ id: "sink", box: [...l.sink] }] : []),
        ...d.items.map((i, n) => ({ id: i.id, box: [...l["item" + n]] })),
        { id: "destination", box: [...l.destination] }
      ]
    };
  }
  /** Whether `r` is a usable place in the room: [column, row, width, height] in whole cells that fit the 4 by 3 grid. */
  function bounds(r) {
    return (
      Array.isArray(r) &&
      r.length === 4 &&
      r.every(Number.isInteger) &&
      r[0] >= 1 &&
      r[1] >= 1 &&
      r[2] >= 1 &&
      r[3] >= 1 &&
      r[0] + r[2] <= 5 &&
      r[1] + r[3] <= 4
    );
  }
  /** Whether two places in the room's grid, [column, row, width, height], overlap. */
  function overlap(a, b) {
    return a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  }
  /** What to animate after an accepted step: the item and where it goes from and to (picked up, put down or taken out). Null when the step was not accepted. */
  function transfer(kind, id, type, before, after, accepted) {
    if (!accepted) return null;
    const d = H.definition(kind, id);
    let item, from, to;
    if (type === "pick") {
      item = after;
      from = item;
      to = "inventory";
    } else if (type === "place") {
      item = before;
      from = "inventory";
      to = "destination";
    } else if (type === "remove") {
      item = after;
      from = "destination";
      to = "inventory";
    } else if (type === "return") {
      item = before;
      from = "inventory";
      to = item;
    } else return null;
    const i = d.items.find(x => x.id === item);
    return i ? { item, art: i.art, from, to } : null;
  }
  /** The move from one box on screen to another: where it starts and how far it goes. Null when either box is unusable. */
  function geometry(a, b) {
    if (
      !a ||
      !b ||
      ![a.x, a.y, a.width, a.height, b.x, b.y, b.width, b.height].every(Number.isFinite) ||
      a.width <= 0 ||
      a.height <= 0 ||
      b.width <= 0 ||
      b.height <= 0
    )
      return null;
    return {
      x: a.x + a.width / 2,
      y: a.y + a.height / 2,
      dx: b.x + b.width / 2 - a.x - a.width / 2,
      dy: b.y + b.height / 2 - a.y - a.height / 2
    };
  }
  /** The line under the room: what to do next, or a calm note when paused. */
  function instruction(kind, s, h) {
    const d = H.definition(kind, s.id);
    if (s.paused) return "Take as much time as you need.";
    if (!h.enabled) return "Choose a picture to select an object, or use hands-on mode to carry it.";
    if (kind === "kitchen" && !s.washed) return "Tap the sink to wash your hands.";
    if (h.held) {
      const i = d.items.find(i => i.id === h.held);
      if (i) return "You are carrying " + i.label + ". Tap the placement control at " + d.destination + ", or return it.";
    }
    if (kind === "daily" && s.stage === "review") return "Check your plan. Confirm only if you want to continue.";
    if (s.finished || s.stage === "done") return "You can change your choices or finish practice.";
    return "Choose an object to carry. You can ask " + d.person + " for help or take a break.";
  }
  // The kitchen has its own room with a sink and counter. The other activities happen in the places of the town.
  const kitchenRoom =
    '<rect width="800" height="440" fill="#dce9e5"/><rect y="305" width="800" height="135" fill="#d2b48b"/><g stroke="#b29a76" stroke-width="2"><path d="M0 350H800M0 395H800M120 305L70 440M280 305L255 440M440 305L440 440M600 305L625 440M760 305L810 440"/></g><g fill="#f2dfba" stroke="#a88a64" stroke-width="3"><rect x="25" y="12" width="220" height="76" rx="4"/><path d="M135 12V88"/><rect x="565" y="12" width="210" height="76" rx="4"/><path d="M670 12V88"/></g><rect x="310" y="12" width="180" height="76" rx="5" fill="#97c4d0"/><path d="M400 12V88M310 50H490" stroke="#f5f6df" stroke-width="5"/><rect x="12" y="110" width="776" height="148" rx="10" fill="#dcc19b"/><rect x="12" y="251" width="776" height="58" fill="#967652"/><path d="M205 251V309M400 251V309M595 251V309" stroke="#70583c" stroke-width="3"/><rect x="200" y="322" width="588" height="106" rx="14" fill="#ebd8b7" stroke="#a58a64" stroke-width="5"/>';
  const rooms = { laundry: "laundromat", tidy: "home", shopping: "store", travel: "bus", routine: "home" };
  /** Sets up the room's picture: each object in its place, ready to be chosen or carried. */
  function mount(scene, kind, id) {
    const l = layout(kind, id);
    scene.classList.add("skill-room", "skill-room-" + l.key);
    {
      const cards = l.slots.length - 1;
      scene.style.setProperty("--cards", cards === 4 ? 2 : Math.min(3, cards));
    }
    let svg;
    if (rooms[l.key]) svg = placeArt.draw(rooms[l.key], "skill-room-art");
    else {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 800 440");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      svg.classList.add("skill-room-art");
      svg.innerHTML = kitchenRoom;
    }
    scene.prepend(svg);
    // Put each thing of the room in its place on the grid.
    for (const slot of l.slots) {
      const n = [...scene.children].find(n => n.dataset.sceneSlot === slot.id);
      if (!n) continue;
      const [x, y, w, h] = slot.box;
      n.style.gridColumn = x + " / span " + w;
      n.style.gridRow = y + " / span " + h;
    }
  }
  let active = null;
  /** Stops a carrying animation that is still running and removes the moving copy. */
  function cancel() {
    if (active) {
      const a = active;
      active = null;
      a.animation?.cancel();
      a.node.remove();
    }
  }
  // Animation starts only after the state transition has committed.
  function animate(plan, from, to, art, reduced) {
    cancel();
    if (!plan || reduced || !from || !to) return false;
    const g = geometry(from, to.getBoundingClientRect());
    if (!g) return false;
    const n = art(plan.art);
    n.classList.add("skill-transfer");
    n.setAttribute("aria-hidden", "true");
    n.style.left = g.x + "px";
    n.style.top = g.y + "px";
    document.body.append(n);
    if (!n.animate) {
      n.remove();
      return false;
    }
    const animation = n.animate(
      [{ transform: "translate(-50%,-50%)" }, { transform: "translate(calc(-50% + " + g.dx + "px),calc(-50% + " + g.dy + "px))" }],
      { duration: 360, easing: "ease-in-out" }
    );
    active = { animation, node: n };
    /** When the move ends, remove the moving copy. */
    const done = () => {
      n.remove();
      if (active?.node === n) active = null;
    };
    animation.onfinish = done;
    animation.oncancel = done;
    return true;
  }
  const api = { layout, bounds, overlap, transfer, geometry, instruction, mount, animate, cancel };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.skillRoom = api;
})();
