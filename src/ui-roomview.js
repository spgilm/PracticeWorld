/**
 * ui-roomview.js — Perspective room controls and object projection; native targets preserve accessible names and keyboard interaction.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Perspective view of the same spatial model. The legacy grid is still available.
/** Create original furniture artwork from a finite authored label, with no participant input. */
function roomFurniture(label) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 160 120");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("room-furniture-art");
  const seat =
    '<rect x="15" y="20" width="130" height="62" rx="17" fill="#74b99c" stroke="#32705f" stroke-width="4"/><rect x="8" y="52" width="144" height="43" rx="13" fill="#3a9578"/><rect x="28" y="57" width="104" height="26" rx="8" fill="#b5dabd"/><path d="M24 94V108M136 94V108" stroke="#7b5231" stroke-width="7"/>';
  const shelf =
    '<rect x="18" y="6" width="124" height="108" rx="5" fill="#bb8046" stroke="#775738" stroke-width="4"/><path d="M25 39H135M25 74H135" stroke="#775738" stroke-width="5"/><g fill="#e29f18"><rect x="31" y="15" width="19" height="22"/><rect x="76" y="47" width="22" height="24"/></g><g fill="#54a2a6"><rect x="57" y="13" width="15" height="24"/><rect x="103" y="46" width="19" height="25"/></g><g fill="#cc4d48"><rect x="85" y="12" width="34" height="25"/><circle cx="46" cy="94" r="12"/><circle cx="74" cy="94" r="12"/></g>';
  const table =
    '<path d="M20 43L36 25H125L145 43L129 62H35Z" fill="#d9a24a" stroke="#946934" stroke-width="4"/><path d="M32 60L26 111M130 60L137 111M67 62V99M104 62V99" stroke="#946934" stroke-width="8"/>';
  const cart =
    '<path d="M14 15H30L47 77H127L144 30H34" fill="#8ed4e2" stroke="#31819f" stroke-width="6" stroke-linejoin="round"/><path d="M45 43H138M51 57H134M66 32L74 77M99 32L100 77" stroke="#31819f" stroke-width="3"/><circle cx="53" cy="100" r="10" fill="#444d83"/><circle cx="121" cy="100" r="10" fill="#444d83"/><rect x="52" y="20" width="35" height="33" rx="4" fill="#b6814f"/>';
  const tree =
    '<path d="M80 38V110" stroke="#8d5b30" stroke-width="16"/><g fill="#4f9e56"><circle cx="80" cy="39" r="35"/><circle cx="46" cy="53" r="28"/><circle cx="111" cy="51" r="29"/></g>';
  const lamp =
    '<path d="M80 48V106M52 108H108" stroke="#7a663b" stroke-width="7"/><path d="M49 12H111L126 57H34Z" fill="#f4c33b" stroke="#b68502" stroke-width="4"/>';
  const shelter =
    '<path d="M16 13H144V106M22 17V106M22 68H138" stroke="#027e8c" stroke-width="8" fill="none"/><rect x="27" y="21" width="106" height="42" fill="#8bdff3" opacity=".8"/><path d="M40 85H120M47 87V106M113 87V106" stroke="#9a7a4b" stroke-width="7"/>';
  const door =
    '<rect x="38" y="7" width="84" height="106" rx="4" fill="#825736"/><rect x="44" y="12" width="72" height="100" rx="3" fill="#d9a051"/><rect x="53" y="23" width="54" height="40" rx="3" fill="#71d3e2" stroke="#90663a" stroke-width="4"/><circle cx="105" cy="80" r="4" fill="#59442e"/>';
  const rack =
    '<path d="M80 11V108M45 109H115M80 32L48 19M80 47L117 29" stroke="#8c683f" stroke-width="8" stroke-linecap="round"/><path d="M47 22L27 39 40 75H66L72 39Z" fill="#1291b2"/>';
  svg.innerHTML = /sofa|armchair|bench/i.test(label)
    ? seat
    : /shelf|display|boxes/i.test(label)
      ? shelf
      : /cart/i.test(label)
        ? cart
        : /tree/i.test(label)
          ? tree
          : /lamp/i.test(label)
            ? lamp
            : /shelter/i.test(label)
              ? shelter
              : /rack/i.test(label)
                ? rack
                : /door/i.test(label)
                  ? door
                  : table;
  return svg;
}
/** Move one decorative scene entity to its projected position. */
function roomPosition(node, entity) {
  node.style.left = entity.x + "%";
  node.style.top = entity.y + "%";
  node.style.setProperty("--depth-scale", String(entity.scale));
  node.style.zIndex = String(entity.z);
}
/** Render a selectable perspective room with accessible native hotspots. */
function renderPerspectiveRoom(parent, change, select, moveRoom) {
  const room = spatialKit.current(spatial),
    stage = el("div", undefined, "perspective-room");
  stage.setAttribute("role", "group");
  stage.setAttribute("aria-label", "Interactive illustrated room");
  stage.dataset.room = room.id;
  stage.append(characterBackdrop(room.id));
  const floor = el("div", undefined, "perspective-floor");
  floor.setAttribute("aria-hidden", "true");
  stage.append(floor);
  // Each person and thing in the room is placed where the room view says, the player as a figure.
  for (const entity of roomViewKit.entities(spatial)) {
    const node =
      entity.kind === "player"
        ? el("div", undefined, "perspective-entity perspective-player")
        : button("Interact with " + entity.label, () => select(entity.id), "perspective-entity perspective-" + entity.kind);
    node.dataset.entity = entity.id;
    roomPosition(node, entity);
    const art =
      entity.kind === "object"
        ? roomFurniture(entity.label)
        : characterIllustration(
            entity.kind === "player" ? "Player" : entity.label,
            "listening",
            entity.kind === "player" ? roomGame.avatar : undefined
          );
    node.replaceChildren(art, el("span", entity.kind === "player" ? "You" : entity.label, "perspective-caption"));
    if (entity.kind === "player") node.setAttribute("aria-hidden", "true");
    else {
      node.setAttribute("aria-label", "Interact with " + entity.label);
      node.setAttribute("aria-pressed", String(sceneSelection?.id === entity.id && sceneSelection.room === room.id));
    }
    if (entity.kind === "player" && roomViewKit.carried(roomGame))
      node.append(roomInventoryArt(roomViewKit.carried(roomGame), "perspective-carried"));
    stage.append(node);
  }
  const doors = el("div", undefined, "perspective-exits");
  // A door button for each way out of this room.
  for (const exit of roomViewKit.exits(exploration)) {
    const b = button("Enter " + exit.label, () => moveRoom(exit.id), "perspective-door");
    b.prepend(roomFurniture("door"));
    doors.append(b);
  }
  parent.append(stage, doors);
}
/** Use item-specific SVG where available, retaining a recognizable fallback. */
function roomInventoryArt(item, cls = "") {
  const wrap = el("span", undefined, cls || "room-inventory-art");
  wrap.setAttribute("aria-hidden", "true");
  if (item && dailyArt.ids.includes(item.art)) wrap.append(dailyArt.art(item.art));
  else if (item) wrap.append(el("span", item.id === "cereal" ? "🥣" : "📦"));
  else wrap.append(el("span", "👐"));
  return wrap;
}
/** Animate visual projection after committed movement, without changing position. */
function animatePerspective(previous, next) {
  if (reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (previous.id !== next.id) return;
  const stage = document.querySelector(".perspective-room"),
    node = stage?.querySelector('[data-entity="player"]');
  if (!node || typeof node.animate !== "function") return;
  const room = spatialKit.current(previous),
    route = spatialKit.route(room, previous, next);
  if (!route?.length) return;
  const end = roomViewKit.project(room, next),
    bounds = stage.getBoundingClientRect();
  /** The positions to animate along the route, from where the person was to where they are going. */
  const frames = [previous, ...route].map(p => {
    const q = roomViewKit.project(room, p);
    return {
      transform:
        "translate(-50%,-100%) translate(" +
        ((q.x - end.x) * bounds.width) / 100 +
        "px," +
        ((q.y - end.y) * bounds.height) / 100 +
        "px) scale(" +
        q.scale +
        ")"
    };
  });
  node.animate(frames, { duration: Math.min(1200, route.length * 120), easing: "linear" });
}
