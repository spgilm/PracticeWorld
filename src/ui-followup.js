/**
 * ui-followup.js — Render optional folding/unpacking rooms and native station controls. Domain transitions own transfer outcomes.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Optional room UI. Only the owning daily session changes; the renderer is disposable.

/**
 * Draw a decorative original SVG backdrop for the folding or unpacking room.
 * @param {string} id - Authored activity ID.
 * @returns {SVGElement} Non-interactive background; controls provide all semantics.
 */
function followupBackdrop(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 800 300");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("followup-backdrop");
  const common =
    '<rect width="800" height="300" fill="#e4eee8"/><path d="M0 200H800V300H0Z" fill="#d0bc9c"/><path d="M0 250H800M100 200L50 300M300 200L280 300M500 200L520 300M700 200L750 300" stroke="#b5a184" stroke-width="2"/>';
  const laundry =
    '<rect x="55" y="10" width="180" height="90" rx="6" fill="#b9d5dc" stroke="#f7f2df" stroke-width="6"/><path d="M145 10V100M55 55H235" stroke="#f7f2df" stroke-width="5"/><rect x="295" y="110" width="220" height="85" rx="8" fill="#c0a481"/><path d="M320 195V280M490 195V280" stroke="#836a4f" stroke-width="12"/><rect x="580" y="15" width="200" height="230" rx="8" fill="#b59672" stroke="#87674c" stroke-width="4"/><path d="M590 90H770M590 155H770M640 50H720M640 120H720M640 188H720" stroke="#87674c" stroke-width="5"/>';
  const shopping =
    '<rect x="20" y="15" width="230" height="85" rx="6" fill="#b8cfc6"/><path d="M135 15V100" stroke="#739587" stroke-width="4"/><rect x="280" y="110" width="235" height="105" rx="10" fill="#c3aa85"/><path d="M300 215V290M490 215V290" stroke="#876c4e" stroke-width="12"/><rect x="565" y="10" width="215" height="235" rx="10" fill="#f1e8d1" stroke="#b29c7f" stroke-width="4"/><path d="M575 80H770M575 155H770" stroke="#a78d6a" stroke-width="6"/><rect x="600" y="22" width="55" height="50" rx="6" fill="#b6cbd4"/><rect x="670" y="24" width="60" height="48" rx="6" fill="#d0b28d"/>';
  svg.innerHTML = common + (id === "laundry" ? laundry : shopping);
  return svg;
}

/**
 * Find the active room's authored station or inventory node.
 * @param {string} slot - Authored slot identifier.
 * @returns {HTMLElement|null} Current connected node, or null.
 */
function followupSlot(slot) {
  return screen.querySelector('[data-followup-slot="' + slot + '"]');
}

/**
 * Commit a room action before drawing, announcing or playing optional local sound.
 * @param {object} action - Authored follow-up action.
 */
function followupAct(action) {
  const result = followupKit.transition(daily, action);
  if (!result.accepted) return;
  const plan = followupKit.transfer(daily.followup, result.session.followup, result.cue);
  const reduced = reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Capture old geometry only when animation is possible; never hold detached DOM nodes.
  const origin = plan && !reduced ? followupSlot(plan.from)?.getBoundingClientRect() : null;
  daily = result.session;
  render();
  const heading = document.getElementById("followup-title");
  if (heading) heading.focus();
  else focusTitle();
  announce(daily.followup.notice);
  if (result.cue) globalThis.skillSound?.play(result.cue);
  if (origin) skillRoom.animate(plan, origin, followupSlot(plan.to), dailyArt.art, reduced);
}

/**
 * Construct the room's three native-control stations in authored order.
 * @param {object} room - Authored room definition.
 * @param {object} state - Current room state.
 * @returns {HTMLElement} Illustrated board with explicit pick and place actions.
 */
function followupStations(room, state) {
  const board = el("div", undefined, "followup-board");
  board.append(followupBackdrop(state.id));
  const items = followupKit.items(state);
  const held = items.find(item => item.id === state.held);
  /** One station in the room, with the things placed there and a button to put the held thing down. */
  room.stations.forEach((name, index) => {
    const station = el("section", undefined, "followup-station");
    station.setAttribute("aria-label", name);
    station.dataset.followupSlot = "station-" + index;
    station.append(el("h4", name));
    const visible = items.filter(item => item.station === index && item.id !== state.held);
    if (!visible.length) station.append(el("p", "Empty"));
    // Each thing kept at this place. The shelf (place 2) shows it as a stored card; the others as a button to pick up.
    for (const item of visible) {
      if (index === 2) {
        const card = el("div", undefined, "followup-stored");
        card.append(dailyArt.art(item.art), el("span", item.label));
        station.append(card);
      } else {
        const pick = button("Pick up " + item.label + " from " + name, () => followupAct({ type: "pick", id: item.id }));
        pick.prepend(dailyArt.art(item.art));
        pick.disabled = !!held;
        station.append(pick);
      }
    }
    if (index > 0) {
      const place = button(
        room.verbs[index - 1] + " carried item at " + name,
        () => followupAct({ type: "place", station: index }),
        "primary"
      );
      place.disabled = !held || held.station + 1 !== index;
      station.append(place);
    }
    board.append(station);
  });
  return board;
}

/**
 * Render a voluntary continuation after a completed laundry or shopping activity.
 * @param {HTMLElement} parent - Current daily activity panel.
 * @param {object} session - Daily state, including optional follow-up state.
 */
function renderFollowup(parent, session) {
  const room = followupKit.available(session);
  if (!room || session.paused) return;
  const state = session.followup;
  const section = el("section", undefined, "followup-room");
  section.setAttribute("aria-labelledby", "followup-title");
  const title = el("h3", room.title);
  title.id = "followup-title";
  title.tabIndex = -1;
  section.append(title, el("p", room.guidance));
  if (!state?.open) {
    section.append(button((state ? "Resume " : "Explore ") + room.title, () => followupAct({ type: "open" }), "primary"));
    parent.append(section);
    return;
  }
  section.append(el("p", state.notice, "followup-notice"), followupStations(room, state));
  const held = followupKit.items(state).find(item => item.id === state.held);
  const inventory = el("div", undefined, "followup-inventory");
  inventory.dataset.followupSlot = "inventory";
  if (held) inventory.append(dailyArt.art(held.art));
  inventory.append(el("p", held ? "Carrying: " + held.label : "Hands empty"));
  const putBack = button("Return room object", () => followupAct({ type: "return" }));
  putBack.disabled = !held;
  const hear = button("Hear follow-up room", () => practiceAudio.readAuthored(followupKit.describe(state), { character: room.person }));
  hear.dataset.explicitAudio = "true";
  const actions = el("div", undefined, "actions");
  actions.append(
    putBack,
    hear,
    button("Reset follow-up room", () => followupAct({ type: "reset" })),
    button("Leave follow-up room", () => followupAct({ type: "close" }))
  );
  section.append(inventory, actions);
  parent.append(section);
}
