/** ui-my-pet.js — A companion room with things to touch and the same actions available as native buttons. */
function openMyPet() {
  const { stage, side, keys, tell } = hobbyPlay.open("My pet", "my-pet-play");
  let pet = petCare.load(),
    action = null,
    room = petCare.roomStart(),
    aboutOpen = true;
  // The saved companion is authoritative; keep the shared town session in step.
  if (personal.pet !== pet.kind) personal = personalWorld.transition(personal, { type: "pet", id: pet.kind });
  const title = el("h3", "Choose a pet, or just visit"),
    picker = el("details", undefined, "setting-fold pet-picker"),
    pick = hobbyPlay.group("Choose a pet"),
    details = el("div"),
    commands = hobbyPlay.group("Things to do"),
    more = el("details", undefined, "setting-fold pet-more");
  title.tabIndex = -1;
  picker.append(el("summary", "Choose a pet"), pick);
  /** Something they did in another window can teach a trick or move the bed. It shows here when that window closes. */
  const back = () => {
    pet = petCare.load();
    refresh();
  };
  // Four more things to do together (ui-pet-together.js). Each opens on top of this window.
  more.append(
    el("summary", "More with my pet"),
    hobbyPlay.group(
      "More with my pet",
      button("Offer two toys", () => openPetToys(back)),
      button("A place to rest", () => openPetNest(back)),
      button("Tricks with hand signs", () => openPetTricks(back)),
      button("A quiet visitor", () => openPetVisitor(back))
    )
  );
  side.append(title, picker, details, more);
  keys.append(commands);
  /** This picture includes the pet and three large objects that can be touched. */
  function draw() {
    const svg = hobbyStage.petRoom(pet.kind, room.away ? "rest" : action);
    svg.setAttribute("viewBox", "0 0 720 360");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    if (pet.kind) {
      // The bed stands where someone put it. In the left corner it takes the brush's place, so the brush goes to the right.
      const [bx, by] = petCare.nests[pet.nest] || petCare.nests.shelf,
        brushAt = bx < 200 ? 536 : 0;
      const tools = document.createElementNS("http://www.w3.org/2000/svg", "g");
      tools.innerHTML =
        (room.away
          ? `<rect data-pet-tool="pet" x="${bx - 62}" y="${by - 186}" width="144" height="146" fill="transparent"/>`
          : '<rect data-pet-tool="pet" x="378" y="124" width="176" height="184" fill="transparent"/>') +
        `<g data-pet-tool="brush" transform="translate(${brushAt} 0)">` +
        '<rect x="36" y="245" width="132" height="100" rx="18" fill="#fff6df" stroke="#1b2150" stroke-width="3"/><path d="M64 310L125 266" stroke="#ac4906" stroke-width="16" stroke-linecap="round"/><rect x="95" y="258" width="50" height="27" rx="8" fill="#c78f61" stroke="#1b2150" stroke-width="3"/><path d="M102 285v13m12-13v13m12-13v13m12-13v13" stroke="#1b2150" stroke-width="4"/></g>' +
        '<g data-pet-tool="play"><rect x="178" y="245" width="132" height="100" rx="18" fill="#fff6df" stroke="#1b2150" stroke-width="3"/><circle cx="244" cy="295" r="34" fill="#e03e31" stroke="#1b2150" stroke-width="3"/><path d="M220 271Q258 295 220 319M268 271Q230 295 268 319" fill="none" stroke="#fff" stroke-width="6"/></g>';
      svg.append(tools);
      // The bed goes behind the pet and the ball, so a resting pet lies in it.
      const bed = document.createElementNS("http://www.w3.org/2000/svg", "g");
      bed.dataset.petTool = "rest";
      bed.innerHTML =
        `<rect x="${bx - 84}" y="${by - 38}" width="168" height="72" fill="transparent"/><ellipse cx="${bx}" cy="${by}" rx="80" ry="27" fill="#6a5abf" stroke="#1b2150" stroke-width="4"/>` +
        `<ellipse cx="${bx}" cy="${by - 8}" rx="66" ry="17" fill="${pet.nest ? "#ffcf4a" : "#d3b4f2"}"/>` +
        (pet.nest
          ? `<path d="M${bx - 32} ${by - 21}V${by + 5}M${bx} ${by - 24}V${by + 8}M${bx + 32} ${by - 21}V${by + 5}" stroke="#d9541e" stroke-width="4" stroke-linecap="round"/>`
          : "");
      svg.querySelector(".scene-people").before(bed);
    }
    /** Tapping the picture: a tool is used, the pet is petted, or a pet is chosen. */
    svg.addEventListener("click", e => {
      const tool = e.target.closest("[data-pet-tool]")?.dataset.petTool,
        animal = e.target.closest(".scene-pet");
      if (tool) interact(tool);
      else if (animal && pet.kind) interact("pet");
      else if (animal) choose(animal.dataset.pet);
    });
    stage.replaceChildren(svg);
  }
  /** Selecting a companion does not subtract any growth or care. */
  function choose(kind) {
    pet = petCare.choose(petCare.load(), kind);
    petCare.save(pet);
    personal = personalWorld.transition(personal, { type: "pet", id: kind });
    room = petCare.roomStart();
    action = null;
    if (kind) {
      picker.open = false;
      picker.querySelector("summary").focus({ preventScroll: true });
    }
    refresh();
    tell(kind ? "Your " + kind + " is here with you." : "You can visit any time.");
  }
  /** The pet may choose space. Sitting and inviting it back are always optional. */
  function interact(id) {
    if (!pet.kind) return;
    const result = petCare.roomAction(room, id);
    room = result.room;
    if (result.care) {
      const r = petCare.care(petCare.load(), result.care);
      pet = r.state;
      petCare.save(pet);
      action = result.care;
      personal = personalWorld.transition(personal, { type: "petAction", id: action });
      tell(r.trick ? result.words + " Your pet learned a trick: " + r.trick[1] + "!" : result.words);
    } else {
      if (id === "invite") action = null;
      tell(id === "sit" ? petCare.near(pet.kind) : result.words);
    }
    refresh();
  }
  /** Redraw only the scene and information. Buttons retain their identities. */
  function refresh() {
    title.textContent = pet.kind ? "Your " + pet.kind : "Choose a pet, or just visit";
    if (!pet.kind) picker.open = true;
    // Only the kind of pet chosen is pressed.
    for (const b of pick.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.kind === (pet.kind || "")));
    commands.hidden = !pet.kind;
    more.hidden = !pet.kind;
    keys.hidden = !pet.kind;
    const prior = details.contains(document.activeElement),
      focused = document.activeElement?.id;
    details.replaceChildren();
    if (pet.kind) {
      const known = petCare.learned(pet.plays),
        bring = el("label", "Bring my pet on outings to the park and town"),
        box = el("input");
      box.type = "checkbox";
      box.id = "pet-bring";
      box.checked = pet.bring;
      /** Remembers whether the pet comes along on outings, and says so. */
      box.onchange = () => {
        pet = { ...petCare.load(), bring: box.checked };
        petCare.save(pet);
        tell(box.checked ? "Your pet will come along on outings." : "Your pet will stay home.");
      };
      bring.prepend(box);
      const info = el("details", undefined, "setting-fold pet-growth"),
        days = pet.careDays.length;
      info.append(
        el("summary", "About my pet"),
        el("p", "Stage: " + petCare.stage(days) + " · Cared for on " + days + (days === 1 ? " day." : " days.")),
        el("p", known.length ? "Tricks: " + known.map(t => t[1]).join(", ") : "Play together to learn a trick."),
        el("p", "It’s glad to see you whenever you come."),
        bring,
        button("Pet school", () => openPetSchool()),
        button("A visit to the vet", () => openVetVisit()),
        hobbyPlay.memory("pets", tell)
      );
      // Someone who closes this finds it closed after the next tap, too.
      info.open = aboutOpen;
      info.addEventListener("toggle", () => (aboutOpen = info.open));
      details.append(
        el("p", "Tap your pet, the brush, the ball or the bed."),
        /** Says what the pet does when someone just sits with it. */
        button("Just sit with my pet", () => {
          tell(petCare.near(pet.kind));
        }),
        ...(room.away ? [button("Invite my pet back", () => interact("invite"))] : []),
        info
      );
      if (prior) (focused === "pet-bring" ? box : title).focus({ preventScroll: true });
    }
    draw();
  }
  // A button for each kind of pet to choose.
  for (const kind of petCare.kinds) {
    const b = button("Choose " + kind, () => choose(kind));
    b.dataset.kind = kind;
    b.dataset.scan = "true";
    b.prepend(hobbyStage.pet(kind));
    b.setAttribute("aria-label", "Choose " + kind);
    pick.append(b);
  }
  const none = button("No pet", () => choose(null));
  none.dataset.kind = "";
  none.dataset.scan = "true";
  pick.append(none);
  // The buttons for what to do with the pet.
  for (const [id, label] of [
    ["pet", "Pet my pet"],
    ["brush", "Brush my pet"],
    ["play", "Play with my pet"],
    ["rest", "Let my pet rest"]
  ]) {
    const b = button(label, () => interact(id));
    b.dataset.scan = "true";
    commands.append(b);
  }
  refresh();
  tell(pet.kind ? "Your " + pet.kind + " is here with you." : "Tap a pet to choose it, or just visit.");
  hobbyPlay.showKeysWithoutPictures(stage, keys);
}
