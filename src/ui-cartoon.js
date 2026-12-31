/**
 * ui-cartoon.js — Original SVG stickers, portraits and illustrated welcome scenes. Authored artwork only; no user input is interpolated into markup.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Original local cartoon artwork, inspired by a friendly illustrated interface.
// Decorative only: each native control retains its own visible text and accessible name.
function worldSticker(kind){
 const svg=toolIcon(kind);
 svg.classList.add("world-sticker","symbol-"+kind);
 return svg;
}
function worldTile(label,fn,kind,tone){const b=button(label,fn,"primary visual-mode world-tile tone-"+tone);b.prepend(worldSticker(kind));return b;}

/* Portraits and welcome scenery are original, local SVG; no external image service. */
function worldMorgan(){
 const svg=characterPortrait("Morgan");
 svg.classList.add("world-morgan");
 return svg;
}
/** The top of Home and of Start playing: the town right now, at this hour and in this season, with the player and two neighbors in it. */
function townHero(){
  const card=el("section",undefined,"town-hero"), copy=el("div",undefined,"town-hero-copy");
  const scene=sceneWithPeople("banner","town-hero-scene",[{name:"Player",doing:"wave"},{name:"Morgan",doing:"cup"},{name:"Priya"}]);
  copy.append(el("h3","Welcome to PracticeWorld"),el("p","What would you like to do?"));
  card.append(scene,copy);
  // The bar with the tools has the color of the sky, so it is one picture from the top of the screen.
  document.body.style.setProperty("--sky",townBanner.sky(scene.dataset.phase));
  // Only someone who picked what they celebrate sees decorations (celebrations.js).
  try { if((localStorage.getItem("practiceworld.holidays.v1")||"").includes('"picks":["')) practiceLoader.loadGroup("celebrations").then(()=>decorateTown(scene)).catch(()=>{}); } catch {}
  return card;
}
/** A quick tile on the world screen, with its picture and color. */
function worldQuickTile(label,fn,kind,tone,activity){
  const symbol={garden:"quiet",shop:"shop",pet:"pet"}[activity] || kind;
  const b=button(label,fn,"primary visual-mode world-tile world-quick-tile tone-"+tone);
  const icon=toolIcon(symbol);
  icon.classList.add("world-sticker");
  b.replaceChildren(icon,document.createTextNode(label));
  return b;
}

/** Solid icons for the menu and the tools at the top. `cut` is what is cut out of the shape, in the color behind it (11-pages.css). */
function menuIcon(key){
  const shapes={
    home:'<path d="M3 11.5L12 3l9 8.5V21H3z"/><path class="cut" d="M9.5 21v-6.5h5V21z"/>',
    day:'<circle cx="12" cy="12" r="5"/><path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M19.2 4.8l-1.7 1.7M6.5 17.5l-1.7 1.7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    practice:'<rect x="4" y="3" width="16" height="19" rx="3"/><rect class="cut" x="8" y="1" width="8" height="5" rx="2"/><path class="cut-line" d="M8 14l3 3 5.5-6" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    play:'<path d="M7 6h10q4.5 0 5.3 6T20 19q-2.3.7-4.4-3.8H8.4Q6.3 19.7 4 19 .9 18 1.7 12T7 6z"/><path class="cut-line" d="M7.5 8.7v4.6M5.2 11h4.6" stroke-width="2.2" stroke-linecap="round"/><circle class="cut" cx="17.3" cy="9.8" r="1.5"/><circle class="cut" cx="15" cy="12.6" r="1.5"/>',
    talk:'<path d="M3 6q0-3 3-3h12q3 0 3 3v8q0 3-3 3h-7l-5 5v-5q-3 0-3-3z"/><circle class="cut" cx="8" cy="10" r="1.5"/><circle class="cut" cx="12" cy="10" r="1.5"/><circle class="cut" cx="16" cy="10" r="1.5"/>',
    find:'<circle cx="10.3" cy="10.3" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="3.8" stroke-linecap="round"/>',
    sound:'<path d="M2.5 9H7l6-5v16l-6-5H2.5z"/><path d="M16 8.5q3 3.5 0 7M19 5.5q5.2 6.5 0 13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
    no:'<circle cx="12" cy="12" r="10"/><path class="cut-line" d="M8 8l8 8M16 8l-8 8" stroke-width="2.8" stroke-linecap="round"/>',
    quiet:'<path d="M20.5 3Q4.5 3 4 13.5q0 6 6 6Q20.5 19.5 20.5 3z"/><path class="cut-line" d="M8.5 16Q11 11.5 15.5 8.5" fill="none" stroke-width="1.8" stroke-linecap="round"/><path d="M3.5 21.5L7.5 17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    adjust:'<path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="8" cy="6" r="3.4"/><circle cx="16" cy="12" r="3.4"/><circle cx="9" cy="18" r="3.4"/><circle class="cut" cx="8" cy="6" r="1.4"/><circle class="cut" cx="16" cy="12" r="1.4"/><circle class="cut" cx="9" cy="18" r="1.4"/>'
  };
  const svg=toolIcon(key);
  if(shapes[key]) svg.innerHTML='<g fill="currentColor">'+shapes[key]+"</g>";
  return svg;
}
/** Matching line icons for the permanent tool row. */
function toolIcon(key) {
  const paths={
    bus:"M4 17V5Q4 2 12 2t8 3v12H4ZM4 11h16M7 17v4m10-4v4M8 14h.1M16 14h.1",
    yes:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M7 12l3 3 7-7",
    no:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M8 8l8 8M16 8l-8 8",
    water:"M5 3h14l-2 18H7ZM6 11q3-3 6 0t6 0",
    audio:"M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
    help:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 5l4 4m6 6 4 4M5 19l4-4m6-6 4-4",
    time:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 3",
    play:"M8 6h8q4-1 5 5l1 6q0 4-4 1l-3-3H9l-3 3q-4 3-4-1l1-6q1-6 5-5ZM6 11h4m-2-2v4m7-2h.1M18 9h.1",
    bag:"M3 7h18v14H3zM8 7V3h8v4M3 12h18M11 12v2h2v-2",
    note:"M5 3h14v18H5zM9 8h6M9 12h6M9 16h4",
    box:"M2 7l10-5 10 5v11l-10 4-10-4zM2 7l10 5 10-5M12 12v10M7 5l10 5v4",
    pen:"M4 16 17 3l4 4-13 13-5 1zM14 6l4 4",
    calendar:"M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5",
    bank:"M3 10 12 4l9 6ZM5 10v8m5-8v8m4-8v8m5-8v8M3 21h18",
    home:"M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10",
    pause:"M9 9v6m6-6v6M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
    talk:"M7 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7l-5 4zM7 11h.2m4.8 0h.2m4.8 0h.2",
    adjust:"M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9M7 4h4v4H7zM13 10h4v4h-4zM8 16h4v4H8z",
    sound:"M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
    cafe:"M3 5h14v8a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 7h2a3 3 0 0 1 0 6h-2M2 22h18",
    bowling:"M20 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 9h.3M12 7h.3M12 12h.3",
    book:"M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14",
    heart:"M12 21 3 12C-2 4 8 0 12 7c4-7 14-3 9 5zM5 12h4l2-3 2 6 2-3h4",
    shop:"M2 3h3l3 13h11l3-9H6M9 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0m11 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
    pet:"M6 16q6-13 12 0c4 7-3 5-6 4s-10 3-6-4M3 10v1m5-6v1m8-1v1m5 4v1",
    town:"M2 21h20M4 21V8h6v13M10 21V5l7-3v19m0-11h4v11M7 12v1m0 3v1m6-9v1m0 4v1",
    calm:"M12 21Q2 20 2 10q5 0 7 3M12 21q10-1 10-11-5 0-7 3M12 21Q4 11 12 3q8 8 0 18Z",
    day:"M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5m0-14.2-1.5 1.5M6.4 17.6l-1.5 1.5",
    practice:"M5 4h14v17H5zM9 2h6v4H9zM8.5 13l2.5 2.5 4.5-5",
    find:"M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0M15.5 15.5 21 21",
    back:"M20 12H5m6-7-7 7 7 7",
    phone:"M7 2h10v20H7zM11 18h2",
    quiet:"M5 18C0 6 13 7 20 3c1 15-7 20-15 15Zm-2 4 12-12"
  };
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  svg.classList.add("tool-icon");
  svg.innerHTML='<path d="'+(paths[key]||paths.talk)+'" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  return svg;
}

