/**
 * ui-hobby.js — Puts people and pets into the hobby scenes from hobby-art.js, for the recreation, personal and market screens.
 * Decorative: the same facts are always in the text and buttons below the picture.
 */
const hobbyStage = (() => {
  "use strict";
  const ns = "http://www.w3.org/2000/svg",
    /** Adds a piece of SVG markup to the picture `parent`. */
    add = (parent, markup) => {
      const g = document.createElementNS(ns, "g");
      g.innerHTML = markup;
      parent.append(...g.childNodes);
    };
  /**
   * @param {string} kind A kind from hobbyArt.
   * @param {Array} people Cast names, or {name, doing}.
   * @param {object} state What the scene shows.
   * @returns {SVGElement} A scene that "Simplify scenery" and "Fewer pictures" can hide.
   */
  function stage(kind, people = [], state = {}) {
    const svg = sceneWithPeople(kind, "recreation-art hobby-scene", people, undefined, state);
    if (kind === "lake") tieLine(svg, !!state.cast, state.at);
    if (kind === "wardrobe") reflect(svg);
    return svg;
  }
  /** A fishing line from the tip of the rod to the float. Someone whose hands are full has the rod in a holder on the dock. */
  function tieLine(svg, cast, [fx, fy] = [470, 304]) {
    const held = svg.querySelector('.scene-prop[data-prop="rod"]'),
      person = held?.closest(".scene-person");
    let tip = [336, 196];
    if (held) {
      const [x, y, size = 1] = person
          .getAttribute("transform")
          .match(/[\d.]+/g)
          .map(Number),
        [hx, hy] = held
          .getAttribute("transform")
          .match(/[\d.]+/g)
          .map(Number);
      const seated = /chair/.test(person.dataset.mobility);
      tip = [x + size * (hx + 230), y + size * (hy - 190 + (seated ? 182 : 0))];
    } else
      add(
        svg,
        '<path d="M262 292L336 196" stroke="#d9930f" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M252 306L268 284" stroke="#522814" stroke-width="8" stroke-linecap="round" fill="none"/>'
      );
    const [x, y] = tip.map(n => +n.toFixed(1));
    add(
      svg,
      cast
        ? `<path d="M${x} ${y}Q${((x + fx) / 2 + 3).toFixed(1)} ${fy + 20} ${fx} ${fy - 4}" fill="none" stroke="#ffffff" stroke-width="1.8" opacity=".9"/>`
        : `<path d="M${x} ${y}V${y + 66}" fill="none" stroke="#ffffff" stroke-width="1.8" opacity=".9"/><path d="M${x} ${y + 66}v9a5 5 0 0 1 -9 0" fill="none" stroke="#d3e8ff" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x}" cy="${y + 58}" r="5" fill="#dd3d28"/>`
    );
  }
  /** The mirror shows the player's own look, so a new outfit appears twice. */
  function reflect(svg) {
    const { mirror } = hobbyArt.draw("wardrobe"),
      me = characterIllustration("Player"),
      glass = document.createElementNS(ns, "svg");
    // Place the mirror's picture where the wardrobe drawing has its mirror.
    for (const [k, v] of Object.entries({ x: mirror.x, y: mirror.y, width: mirror.w, height: mirror.h, viewBox: "20 -10 200 685" }))
      glass.setAttribute(k, v);
    if (me.dataset.accessory) glass.dataset.accessory = me.dataset.accessory;
    glass.innerHTML = '<g transform="translate(240 0) scale(-1 1)">' + me.innerHTML + "</g>";
    glass.querySelectorAll(".avatar-mouth-open").forEach(node => node.remove());
    svg.querySelector(".scene-people").before(glass);
    const shine = document.createElementNS(ns, "g");
    shine.innerHTML = hobbyArt.mirrorShine(mirror);
    glass.after(shine);
  }
  /** The pet room with the chosen pet, or with three pets to meet. The bed stands where someone put it. */
  function petRoom(kind, action) {
    const saved = petCare.load(),
      size = petCare.stage(saved.careDays.length),
      bed = (kind && petCare.nests[saved.nest]) || undefined;
    const animals = kind
      ? [{ art: petCare.art(kind, size, action === "rest"), ...hobbyArt.petSpot(action, bed), size: 1.6 }]
      : Object.keys(hobbyArt.visitors).map(k => ({ art: petCare.art(k, "older"), ...hobbyArt.visitors[k] }));
    return stage("pets", [{ name: "Player", doing: action === "brush" ? "petbrush" : kind ? undefined : "wave" }], {
      animals,
      action: kind ? action : null,
      bed
    });
  }
  /** What a town event looks like. */
  function event(name) {
    if (name === "Art exhibition")
      return stage("gallery", [{ name: "Rosa", doing: "wave" }, { name: "Player" }, { name: "Sofia" }], { art: myArt() });
    if (name === "Music in the square")
      return stage(
        "square",
        [
          { name: "Nia", doing: "mic" },
          { name: "Kwame", doing: "guitar" },
          { name: "Player", doing: "wave" }
        ],
        { event: "music" }
      );
    if (name === "Garden gathering")
      return stage("square", [{ name: "Walt", doing: "can" }, { name: "Player", doing: "cup" }, { name: "Mei" }], { event: "garden" });
    return stage("square", [{ name: "Morgan", doing: "wave" }, { name: "Player" }]);
  }
  /** A small picture of one pet, for a button. */
  function pet(kind) {
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "-70 -112 140 156");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("recreation-art");
    svg.innerHTML = petCare.art(kind, "older");
    return svg;
  }
  return { stage, petRoom, event, pet };
})();
