/**
 * ui-recreation.js — Illustrated recreational activities and preference panel. Audio playback is explicitly requested, local and cancellable; movement effects respect reduced motion.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Original vector artwork and untimed recreation controls. No external image or audio requests.
const recreationTitles={transit:"Town bus",golf:"Miniature golf",fishing:"Lakeside fishing",music:"Music studio",photo:"Photography walk",wardrobe:"Wardrobe",gallery:"Artwork gallery"};
// Immutable authored artwork: construct the catalogue and piano-key markup once, not per render.
const recreationArtBase='<rect width="320" height="160" rx="12" fill="#dce9e8"/><rect y="97" width="320" height="63" fill="#a8c49e"/>';
const recreationArtCatalogue=Object.freeze({
 transit:'<path d="M0 120H320" stroke="#66767a" stroke-width="38"/><path d="M0 120H320" stroke="#eee3bf" stroke-width="2" stroke-dasharray="12 10"/><g transform="translate(65 48)"><rect width="190" height="76" rx="12" fill="#216b65"/><rect x="12" y="10" width="166" height="32" rx="5" fill="#cbe6ec"/><path d="M55 10V42M100 10V42M145 10V42" stroke="#216b65" stroke-width="4"/><rect x="148" y="46" width="28" height="29" fill="#f2d48a"/><circle cx="38" cy="76" r="13" fill="#293a42"/><circle cx="149" cy="76" r="13" fill="#293a42"/></g>',
 golf:'<ellipse cx="160" cy="105" rx="142" ry="47" fill="#5e9569"/><path d="M38 115Q118 45 255 101" stroke="#b9d59f" stroke-width="30" fill="none"/><ellipse cx="260" cy="101" rx="10" ry="5" fill="#263c34"/><path d="M260 100V39L292 50L260 64" fill="#e7b85b" stroke="#38594f" stroke-width="2"/>',
 fishing:'<path d="M0 88Q150 70 320 90V160H0Z" fill="#649fb1"/><path d="M20 112H94M115 134H190M232 108H300" stroke="#d3edf0" stroke-width="3" stroke-linecap="round"/><path d="M0 90H85V105H0Z" fill="#8e6c4e"/><path d="M42 86Q115 5 170 94" stroke="#594b39" stroke-width="4" fill="none"/><path d="M170 94V115" stroke="#394e53"/><circle cx="170" cy="115" r="5" fill="#f3b565"/><path d="M226 132q18 -13 37 0q-19 13 -37 0l-11 8v-16z" fill="#e4cf95"/>',
 music:'<rect x="38" y="38" width="244" height="90" rx="10" fill="#334a50"/>'+Array.from({length:8},(_,i)=>'<rect x="'+(47+i*28)+'" y="48" width="25" height="69" rx="3" fill="#fff9ed"/>').join("")+'<path d="M75 48H89V86H75ZM131 48H145V86H131ZM159 48H173V86H159ZM215 48H229V86H215Z" fill="#34434d"/>',
 photo:'<circle cx="252" cy="34" r="19" fill="#f3d28a"/><path d="M0 115L70 43L137 112L217 52L320 123V160H0Z" fill="#75998c"/><path d="M0 140Q130 100 320 140V160H0Z" fill="#668ba0"/><rect x="112" y="75" width="96" height="63" rx="9" fill="#354b53"/><circle cx="160" cy="106" r="23" fill="#b9dfe5" stroke="#e8e3d3" stroke-width="5"/>',
 wardrobe:'<rect x="50" y="16" width="220" height="128" rx="8" fill="#bd9b78"/><path d="M68 36H252" stroke="#fff4d8" stroke-width="5"/><path d="M105 45l-26 18 13 22 13-8v50h45V77l13 8 13-22-26-18q-22 15-45 0" fill="#397e78"/><path d="M188 46l-17 15 11 19 8-4v51h44V76l8 4 11-19-19-15q-20 14-46 0" fill="#80658d"/>',
 gallery:'<rect x="15" y="14" width="290" height="112" fill="#eee2ce"/><rect x="38" y="30" width="100" height="71" fill="#faf3df" stroke="#89765d" stroke-width="6"/><path d="M47 89L75 51L99 72L128 48V91Z" fill="#638b78"/><rect x="173" y="30" width="100" height="71" fill="#f9e7be" stroke="#89765d" stroke-width="6"/><circle cx="223" cy="65" r="26" fill="#a57b99"/>',
 pet:'<rect x="20" y="102" width="280" height="38" rx="17" fill="#c7a78b"/><ellipse cx="160" cy="109" rx="53" ry="32" fill="#ae8669"/><circle cx="124" cy="68" r="32" fill="#c49d7c"/><path d="M96 53L95 24L117 42M131 41L152 25L151 58" fill="#ae8669"/><circle cx="115" cy="66" r="3" fill="#36433e"/><circle cx="136" cy="66" r="3" fill="#36433e"/><path d="M123 75l4 3 4-3" stroke="#36433e" fill="none"/><path d="M207 104Q260 87 240 56" stroke="#ae8669" stroke-width="12" fill="none" stroke-linecap="round"/>',
 dog:'<rect x="20" y="112" width="280" height="30" rx="15" fill="#c7a78b"/><ellipse cx="172" cy="100" rx="62" ry="30" fill="#b5936c"/><circle cx="108" cy="68" r="30" fill="#cda97e"/><ellipse cx="86" cy="72" rx="13" ry="29" fill="#81634d"/><ellipse cx="132" cy="73" rx="12" ry="25" fill="#81634d"/><ellipse cx="105" cy="86" rx="20" ry="13" fill="#eedac0"/><circle cx="98" cy="65" r="3" fill="#233b35"/><circle cx="119" cy="65" r="3" fill="#233b35"/><ellipse cx="105" cy="79" rx="7" ry="4" fill="#233b35"/><path d="M227 90Q272 80 260 49" stroke="#b5936c" stroke-width="12" stroke-linecap="round" fill="none"/>',
 rabbit:'<ellipse cx="169" cy="113" rx="58" ry="32" fill="#c6c2b4"/><circle cx="119" cy="86" r="28" fill="#ded8c8"/><ellipse cx="106" cy="43" rx="12" ry="35" fill="#ded8c8"/><ellipse cx="130" cy="43" rx="12" ry="35" fill="#ded8c8"/><ellipse cx="106" cy="42" rx="5" ry="24" fill="#d8a7a7"/><ellipse cx="130" cy="42" rx="5" ry="24" fill="#d8a7a7"/><circle cx="110" cy="83" r="3" fill="#303c39"/><circle cx="130" cy="83" r="3" fill="#303c39"/><circle cx="120" cy="94" r="4" fill="#b57e82"/><circle cx="224" cy="102" r="15" fill="#f1ede0"/>',
 "cafe-interior":'<rect x="0" y="0" width="320" height="100" fill="#eee0cd"/><rect x="18" y="13" width="85" height="67" rx="4" fill="#b7d7df" stroke="#fff8e9" stroke-width="5"/><path d="M60 13V80M18 47H103" stroke="#fff8e9" stroke-width="3"/><rect x="120" y="14" width="180" height="42" rx="4" fill="#435d54"/><path d="M137 27H282M137 39H238" stroke="#eee5c8" stroke-width="3"/><rect x="120" y="69" width="180" height="48" rx="5" fill="#a77b59"/><rect x="114" y="62" width="192" height="13" rx="4" fill="#e1c9a5"/><ellipse cx="64" cy="109" rx="44" ry="17" fill="#c5a480"/><path d="M64 109V145M42 145H86" stroke="#7f6752" stroke-width="6"/><rect x="38" y="99" width="14" height="12" rx="2" fill="#f5eee0"/><path d="M52 101Q62 101 52 109" stroke="#f5eee0" stroke-width="3" fill="none"/>',
 apartment:'<rect x="12" y="12" width="296" height="89" fill="#e9dfca"/><rect x="25" y="23" width="80" height="58" fill="#a4c6d0" stroke="#fff9e8" stroke-width="5"/><path d="M65 23V81M25 52H105" stroke="#fff9e8" stroke-width="3"/><rect x="166" y="59" width="130" height="56" rx="12" fill="#658e81"/><rect x="154" y="88" width="150" height="36" rx="9" fill="#48776c"/><rect x="45" y="109" width="93" height="22" rx="7" fill="#ad8969"/><path d="M82 109V73" stroke="#79644d" stroke-width="5"/><path d="M60 76Q82 44 104 76Z" fill="#edc681"/>'

});
/** Return fresh decorative SVG DOM using the shared authored scene catalogue. */
function recreationArt(kind){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 320 160");svg.setAttribute("aria-hidden","true");svg.classList.add("recreation-art");
 svg.innerHTML=recreationArtBase+(recreationArtCatalogue[kind]||recreationArtCatalogue.photo);
 return svg;
}
// The music studio owns one reusable audio context and a cancellable playback generation.
const recreationNoteFrequencies=Object.freeze({C:261.63,D:293.66,E:329.63,G:392,A:440});
let toneContext=null,toneNodes=new Set(),toneGeneration=0;

/** Cancel all scheduled tones and invalidate pending context-resume callbacks. */
function stopRecreationTone(){
 toneGeneration++;
 // Clear ownership first: an older onended callback cannot remove a newer tone.
 const previous=toneNodes;
 toneNodes=new Set();
 for(const node of previous){
  try{node.stop();}catch{}
 }
}

/**
 * Schedule one explicitly requested note in the current local audio context.
 * @param {string} note Authored note identifier.
 * @param {number} time AudioContext clock time.
 * @returns {void} Registers cleanup for the oscillator and gain.
 */
function scheduleRecreationNote(note,time){
 const oscillator=toneContext.createOscillator(),gain=toneContext.createGain();
 oscillator.frequency.value=recreationNoteFrequencies[note];
 gain.gain.setValueAtTime(.065,time);
 gain.gain.exponentialRampToValueAtTime(.001,time+.20);
 oscillator.connect(gain).connect(toneContext.destination);
 toneNodes.add(oscillator);
 oscillator.onended=()=>{
  oscillator.disconnect();
  gain.disconnect();
  toneNodes.delete(oscillator);
 };
 oscillator.start(time);
 oscillator.stop(time+.21);
}

/**
 * Play the authored sequence locally; do not begin after a cancellation.
 * @param {string[]} notes Committed fictional melody.
 * @param {number} spacing Seconds between note starts; defaults to standard pace.
 * @returns {void} Starts or resumes an available audio context.
 */
function playRecreationNotes(notes, spacing = .24){
 stopRecreationTone();
 if(!notes.length)return;
 const owner=toneGeneration;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  toneContext=toneContext||new AC();
  const run=()=>{
   if(owner!==toneGeneration||toneContext.state!=="running")return;
   notes.forEach((note,i)=>scheduleRecreationNote(note,toneContext.currentTime+i*spacing));
  };
  if(toneContext.state==="running")run();
  else Promise.resolve(toneContext.resume()).then(run,()=>{});
 }catch{announce("Music audio is unavailable. You can still arrange notes.");}
}
// Fixed room dispatch; function declarations are available before shell startup.
const recreationRenderers=Object.freeze({
 transit:renderRecreationTransit,golf:renderRecreationGolf,
 fishing:renderRecreationFishing,music:renderRecreationMusic,
 photo:renderRecreationPhoto,wardrobe:renderRecreationWardrobe,gallery:renderRecreationGallery
});

/** Leave recreation, releasing the fictional bus ride when applicable. */
function leaveRecreation(){
 recPaused=false;
 if(recRoom==="transit")rec=recreation.transition(rec,{type:"leave"});
 returnFromVenue();
}

/** Commit a recreation action and restore focus before optional visual feedback. */
function applyRecreationAction(type,id,extra={}){
 rec=recreation.transition(rec,{type,id,...extra});
 if(type==="accessory")syncAvatar(avatarKit.update(avatarProfile,"accessory",id));
 render();
 focusTitle();
 if(reduceMotion||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 if(type==="putt")screen.querySelector(".golf-ball")?.animate([{transform:"scale(.75)"},{transform:"scale(1)"}],{duration:230});
 if(type==="advance")screen.querySelector(".recreation-art")?.animate([{opacity:.7},{opacity:1}],{duration:250});
}

/** Enter an authored recreation room; unknown IDs leave state unchanged. */
function openRecreation(id){if(!Object.hasOwn(recreationTitles,id))return;recRoom=id;recPaused=false;mode="recreation";render();focusTitle();}
/** Mount the active room with shared pause, navigation and scanning controls. */
function renderRecreation() {
  const p = panel(recreationTitles[recRoom]);
  const back = leaveRecreation;
  const act = applyRecreationAction;

  if (recPaused) {
    p.append(
      el("p", "Take as much time as you need."),
      button("Resume recreation", () => {
        recPaused = false;
        render();
        focusTitle();
      }, "primary"),
      button("Return to town", back)
    );
    return;
  }

  const scene = el("section", undefined, "recreation-scene");
  scene.append(recreationArt(recRoom));
  const board = el("div", undefined, "grid");

  // Keep action order consistent with the manual scan order.
  function add(label, action, pressed) {
    const control = button(label, action, "primary");
    control.dataset.scan = "true";
    if (pressed !== undefined) {
      control.setAttribute("aria-pressed", String(pressed));
    }
    board.append(control);
    return control;
  }

  const renderer = recreationRenderers[recRoom];
  if (renderer) renderer(scene, add, act, p, back);

  p.append(
    scene,
    board,
    ...manualScanControls(board),
    button("Take a break", () => {
      recPaused = true;
      render();
      focusTitle();
    }),
    button("Return to town", back),
    guidance("Fictional play only. No timer or required response.")
  );
}

/**
 * Open the venue at the current bus stop after releasing the ride.
 * Leaving the bus clears spatial state before entering another venue.
 */
function visitRecreationStop(stop, back) {
  rec = recreation.transition(rec, { type: "leave" });
  if (X.current(exploration).id === "bus") {
    exploration = X.move(exploration, "street");
    spatial = null;
    sceneSelection = null;
  }
  if (stop === "Garden") openPersonal("garden");
  else if (stop === "Lakeside") openRecreation("fishing");
  else if (stop === "Arts center") openPersonal("studio");
  else back();
}

/** Present the current stop and actions permitted by the ride state. */
function renderRecreationTransit(scene, add, act, p, back) {
  add("Practice Bus journey", () => openPracticeRound("transportation"));
  const stop = recreation.stops[rec.stop];
  scene.append(
    el("p", "Current stop: " + stop),
    el("p", "Destination: " + (rec.destination || "Not selected"))
  );
  for (const id of recreation.stops) {
    add("Choose " + id, () => act("destination", id), rec.destination === id).disabled = rec.riding;
  }
  add("Board bus", () => act("board")).disabled =
    rec.riding || !rec.destination || rec.destination === stop;
  add("Next stop", () => act("advance")).disabled = !rec.riding;
  add("Leave bus", () => act("leave"));

  if (!rec.riding && rec.destination === stop) {
    add("Visit " + stop, () => visitRecreationStop(stop, back));
  }
  if (rec.access.help) {
    p.append(el("p", "Choose a destination, board, then move one stop at a time."));
  }
}

/** Display the current ball position and available putts. */
function renderRecreationGolf(scene, add, act, p) {
  const track = el("div", undefined, "golf-track");
  const finished = rec.golf === 6;
  for (let i = 0; i < 7; i++) {
    const ball = i === rec.golf;
    track.append(el("span", ball ? "●" : i === 6 ? "⚑" : "·", ball ? "golf-ball" : undefined));
  }
  scene.append(track, el("p", finished ? "Ball reached the hole." : "Ball position: " + rec.golf + " of 6"));
  for (const id of ["short", "medium", "long"]) {
    add(id + " putt", () => act("putt", id)).disabled = finished;
  }
  add("Reset course", () => act("resetGolf"));
  if (rec.access.help) {
    p.append(el("p", "A longer putt moves the ball farther. Try any distance."));
  }
}

function renderRecreationFishing(scene, add, act) {
  scene.append(
    el("p", rec.cast ? "Line in the water." : "Line is out of the water."),
    el("p", "Fictional fish collection: " + (rec.fish.join(", ") || "Empty"))
  );
  add("Cast line", () => act("cast")).disabled = rec.cast;
  add("Reel in", () => act("reel")).disabled = !rec.cast;
  add("Bring line back without catching", () => act("release")).disabled = !rec.cast;
}

/** Offer a voluntary shared melody without removing independent play. */
function renderRecreationMusic(scene, add, act) {
  if (downtownReturn && townWalk.invitation === "join") {
    scene.append(
      characterIllustration("Morgan", "waiting"),
      el("p", "Morgan: We can make a melody together, or you can play on your own.")
    );
    add("Add Morgan’s three notes", () => {
      for (const id of ["C", "E", "G"]) {
        rec = recreation.transition(rec, { type: "note", id });
      }
      render();
      focusTitle();
    });
    add("Play on my own", () => {
      townWalk = downtown.transition(townWalk, { type: "invite", id: null });
      render();
      focusTitle();
    });
  }
  scene.append(el("p", "Your melody: " + (rec.music.join(" · ") || "Empty")));
  for (const id of recreation.notes) {
    add("Add note " + id, () => act("note", id));
  }
  add("Gentle music pace", () => act("musicPace", "gentle"), rec.musicPace === "gentle");
  add("Standard music pace", () => act("musicPace", "standard"), rec.musicPace === "standard");
  const play = add("Play my melody", () => playRecreationNotes(rec.music, recreation.musicPaces[rec.musicPace]));
  play.dataset.explicitAudio = "true";
  play.disabled = !rec.music.length;
  add("Stop melody", stopRecreationTone);
  add("Clear melody", () => act("clearMusic"));

  add("Undo last note", () => act("undoNote")).disabled = !rec.music.length;
  add("Save melody", () => act("saveMelody")).disabled =
    !rec.music.length || rec.melodies.length >= recreation.melodyCollectionLimit;
  renderSavedMelodies(scene, add, act);
}

/** Saved music stays in the session; listening requires an explicit action. */
function renderSavedMelodies(scene, add, act) {
  const collection = el("section", undefined, "market-container");
  collection.append(el("h3", "My saved melodies"));
  collection.append(el("p", rec.melodies.length + " of " + recreation.melodyCollectionLimit + " saved melodies"));
  if (!rec.melodies.length) {
    collection.append(el("p", "Save a melody to listen to it again or make a variation."));
  } else if (rec.music.length) {
    collection.append(el("p", "Clear your current melody before loading a saved one."));
  }
  for (const [index, notes] of rec.melodies.entries()) {
    const name = "Melody " + (index + 1);
    const card = el("div", undefined, "memory-card");
    card.append(el("h4", name), el("p", notes.join(" · ")));
    collection.append(card);
    const play = add("Play saved melody " + (index + 1), () => playRecreationNotes(rec.melodies[index] || [], recreation.musicPaces[rec.musicPace]));
    play.dataset.explicitAudio = "true";
    add("Load melody " + (index + 1), () => act("loadMelody", null, {index})).disabled = !!rec.music.length;
    add("Remove melody " + (index + 1), () => act("removeMelody", null, {index}));
  }
  scene.append(collection);
}

const recreationPhotoArt=Object.freeze({"Town square":"photo",Lakeside:"fishing",Garden:"golf","Arts center":"gallery"});

/** Render the fictional scenery collection and its voluntary add/remove actions. */
function renderRecreationPhoto(scene,add,act,p,back){
 scene.append(el("p","Fictional scenery collection: "+(rec.photos.join(", ")||"Empty")));
 for(const id of recreation.views){
  const collected=rec.photos.includes(id);
  if(collected){
   const card=el("div",undefined,"memory-card");
   card.append(recreationArt(recreationPhotoArt[id]),el("p",id));
   scene.append(card);
  }
  // Evaluate the current state again when the action executes.
  add(collected?"Remove photo of "+id:"Take illustrated photo of "+id,()=>act(rec.photos.includes(id)?"removePhoto":"photo",id));
 }
}

/** Render wardrobe from committed recreation state; actions commit through the venue shell. */
function renderRecreationWardrobe(scene, add, act) {
  add("Customize my avatar", openAvatarEditor);
  scene.append(
    characterIllustration("Player", "waiting", personal.outfit),
    el("p", "Accessory: " + rec.accessory)
  );
  for (const id of personalWorld.outfits) {
    add(id + " outfit", () => {
      personal = personalWorld.transition(personal, {type: "outfit", id});
      syncAvatar(avatarKit.update(avatarProfile, "outfit", id));
      render();
      focusTitle();
    }, personal.outfit === id);
  }
  for (const id of ["none", "hat", "scarf", "bag", "headphones"]) {
    add("Accessory: " + id, () => act("accessory", id), rec.accessory === id);
  }
}

/** Present saved fictional artwork with a separate removal action for each frame. */
function renderRecreationGallery(scene, add, act) {
  for (const [index, tiles] of rec.art.entries()) {
    const frame = el("div", undefined, "gallery-frame");
    frame.setAttribute("aria-label", "Artwork " + (index + 1));
    for (const color of tiles) frame.append(el("span", undefined, "paint-" + color));
    scene.append(frame);
    add("Remove artwork " + (index + 1), () => act("removeArt", null, {index}));
    add("Edit a copy of artwork " + (index + 1), () => editGalleryCopy(index)).disabled =
      !personalWorld.isBlankPainting(personal);
  }
  if (!rec.art.length) {
    scene.append(el("p", "Save a painting from the creative studio to display it here."));
  }
  if (rec.art.length && !personalWorld.isBlankPainting(personal)) {
    scene.append(el("p", "Clear your studio canvas before editing a saved copy."));
  }
  add("Open creative studio", () => openPersonal("studio"));
}

/** Open a copy in the studio only when the current canvas is blank. */
function editGalleryCopy(index) {
  if (!Number.isInteger(index) || index < 0 || index >= rec.art.length) return;
  const next = personalWorld.transition(personal, {type: "loadPainting", tiles: rec.art[index]});
  if (next === personal) return;
  personal = next;
  openPersonal("studio");
}

/** Project current preferences into the shell, including the OS motion preference. */
function applyPlayPreferences() {
  document.body.classList.toggle("simple-play", rec.access.density === "simple");
  document.body.classList.toggle("high-contrast-play", rec.access.contrast);
  document.body.classList.toggle("no-play-motion", !rec.access.motion);
  reduceMotion = !rec.access.motion || matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Create one preference control. The panel persists outside the replaceable screen,
 * so the input can regain focus even after an activity redraw.
 */
function playPreferenceCheckbox(key, label) {
  const wrapper = el("label", label);
  const input = el("input");
  input.type = "checkbox";
  input.checked = rec.access[key];
  input.addEventListener("change", () => {
    rec = recreation.transition(rec, {type: "access", key, value: input.checked});
    applyPlayPreferences();
    if (mode !== "home") render();
    input.focus();
  });
  wrapper.prepend(input);
  return wrapper;
}

/** Install the persistent preference panel next to the mode navigation. */
function installPlayPreferences() {
  const nav = document.querySelector('nav[aria-label="Practice modes"]');
  const root = el("section", undefined, "shared-aac");
  root.id = "play-preferences";
  root.hidden = true;
  root.setAttribute("aria-label", "Play preferences");

  const toggle = button("Play preferences", () => {
    root.hidden = !root.hidden;
    toggle.setAttribute("aria-expanded", String(!root.hidden));
    if (!root.hidden) show();
    else toggle.focus();
  });
  toggle.dataset.secondaryScan = "true";
  toggle.setAttribute("aria-controls", root.id);
  toggle.setAttribute("aria-expanded", "false");
  nav.append(toggle);
  nav.after(root);

  function show() {
    root.replaceChildren(el("h2", "Play preferences"));
    for (const [key, label] of [["motion", "Allow motion"], ["help", "Show recreation hints"], ["contrast", "High contrast"]]) {
      root.append(playPreferenceCheckbox(key, label));
    }

    const density = button(rec.access.density === "simple" ? "Show full scenery" : "Simplify scenery", () => {
      rec = recreation.transition(rec, {
        type: "access",
        key: "density",
        value: rec.access.density === "simple" ? "full" : "simple"
      });
      applyPlayPreferences();
      show();
      root.querySelector("button").focus();
    });
    root.append(density, button("Close preferences", () => {
      root.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }));
  }
}
