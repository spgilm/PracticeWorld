/**
 * ui-pet-together.js — Four windows from My pet: two toys to offer (796), a place of its own to rest (797), hand signs for tricks with a
 * short routine (798, 799), and a visitor who sits quietly (800). The choices and drawings are in pet-together.js. The pet can always say
 * no, everything can stop at any time, and nothing here takes away care or a trick.
 */
/**
 * Opens a window with the pet room in it. Without a pet there is only a way to choose one.
 * @param {string} title
 * @param {(() => void)} [after] Called when the window closes, so My pet can show what changed.
 * @returns {object|null} The window's parts, the pet, and `scene` to draw the room; or null when nobody has chosen a pet.
 */
function petWindow(title, after) {
  const { dialog, stage, side, keys, tell } = hobbyPlay.open(title, "pet-together-play", { poster: "pet-room" }),
    pet = petCare.load();
  // Everything here is a button beside the picture, so there is no second set of buttons.
  keys.hidden = true;
  if (after) dialog.addEventListener("close", after, { once: true });
  if (!pet.kind) {
    stage.append(hobbyStage.petRoom(null, null));
    tell("Choose a pet first. Then you can do this together.");
    side.append(
      hobbyPlay.group(
        "Go on",
        button(
          "Choose a pet",
          () => {
            dialog.close();
            openMyPet();
          },
          "vs-primary"
        )
      )
    );
    return null;
  }
  const size = petCare.stage(pet.careDays.length),
    NS = "http://www.w3.org/2000/svg";
  /**
   * Draws the room.
   * @param {object} look `art` is the pet's own drawing or a trick. `at` is where it stands. `behind` and `front` are drawn behind and in
   *   front of it. `doing` is what the player does. `nap` is true when the pet lies in its bed.
   */
  function scene({ art, at = { x: 470, y: 268 }, behind = "", front = "", doing, nap = false } = {}) {
    const bed = petCare.nests[petCare.load().nest];
    const svg = hobbyStage.stage("pets", [{ name: "Player", doing }], { animals: [], action: nap ? "rest" : null, bed });
    svg.setAttribute("viewBox", "0 0 720 360");
    const g = document.createElementNS(NS, "g"),
      spot = nap ? hobbyArt.petSpot("rest", bed) : at;
    g.setAttribute("class", "pet-here");
    g.innerHTML =
      behind + `<g transform="translate(${spot.x} ${spot.y}) scale(1.6)">${art || petCare.art(pet.kind, size, nap)}</g>` + front;
    svg.append(g);
    stage.replaceChildren(svg);
    return svg;
  }
  const name = "your " + pet.kind,
    Name = "Your " + pet.kind;
  /** Puts new things beside the picture. The keyboard goes to the first button, or to the heading when nothing should be pressed yet. */
  function show(heading, parts, focus) {
    const h = el("h3", heading);
    h.tabIndex = -1;
    side.replaceChildren(h, ...parts);
    if (focus) (focus === "title" ? h : side.querySelector(".hobby-buttons button") || h).focus({ preventScroll: true });
  }
  /** One care action, saved the same way as in My pet. Returns the trick it learned just now, if any. */
  function care(action) {
    const r = petCare.care(petCare.load(), action);
    petCare.save(r.state);
    personal = personalWorld.transition(personal, { type: "petAction", id: action });
    return r.trick;
  }
  return { dialog, stage, side, tell, pet, size, scene, show, care, name, Name };
}

/** How many times toys were put down on this visit, so the pet's answers take turns. */
let petToyTimes = 0;
/** Offer two toys: the pet goes to one of them, or to neither (796). */
function openPetToys(after) {
  const T = petTogether,
    w = petWindow("Offer two toys", after);
  if (!w) return;
  const { tell, scene, show, pet, name, Name } = w,
    word = id => T.toys.find(t => t[0] === id)[1].toLowerCase();
  let pair = T.toys.slice(0, 2).map(t => t[0]);
  /** The two toys on the floor, left and right of the pet. */
  const down = () => pair.map((id, i) => `<g transform="translate(${i ? 548 : 388} 344)">${T.toyArt[id]}</g>`).join("");
  /** First: which two toys. Nothing is on the floor yet. */
  function pick(focus) {
    scene();
    show(
      "Pick two toys",
      [
        pickRow(
          "Two toys",
          T.toys,
          () => pair,
          /** A third toy takes the place of the one picked first. */
          id => {
            if (!pair.includes(id)) pair = [pair[1], id];
          },
          true
        ),
        hobbyPlay.group("Go on", button("Put them on the floor", offer, "vs-primary"))
      ],
      focus && "title"
    );
  }
  /** The toys are down, and the pet answers in its own way. */
  function offer() {
    const toy = T.goesTo(pet.kind, pair, petToyTimes++);
    scene({ at: { x: toy ? (toy === pair[0] ? 424 : 508) : 466, y: toy ? 262 : 240 }, front: down() });
    tell(toy ? Name + " goes to the " + word(toy) + "." : Name + " looks at both toys and stays where it is. That means “not now.”");
    show(
      toy ? "It likes the " + word(toy) : "Neither one today",
      [
        hobbyPlay.group(
          "Go on",
          ...(toy ? [button("Play with the " + word(toy) + " together", () => play(toy), "vs-primary")] : []),
          button("Put both toys away", away, toy ? undefined : "vs-primary")
        )
      ],
      true
    );
  }
  /** Playing together counts as care, the same as in My pet. */
  function play(toy) {
    const trick = w.care("play");
    scene({ at: { x: toy === pair[0] ? 424 : 508, y: 250 }, front: down() });
    soundFx.play("tick");
    tell("You and " + name + " play with the " + word(toy) + "." + (trick ? " It learned a trick: " + trick[1] + "!" : ""));
    show("Playing together", [hobbyPlay.group("Go on", button("Put both toys away", away, "vs-primary"))], true);
  }
  /** Both toys go away. That never takes anything from the pet. */
  function away() {
    pick(true);
    tell("The toys are away. " + Name + " is fine.");
  }
  pick();
  tell("Pick two toys. " + Name + " can go to one, or to neither.");
}

/** A place of its own: where the bed stands, with a blanket on it (797). */
function openPetNest(after) {
  const T = petTogether,
    w = petWindow("A place to rest", after);
  if (!w) return;
  const { tell, scene, show, pet, Name } = w,
    /** The place someone picked, or null when the bed is where it always was. */
    here = () => petCare.load().nest || null,
    words = id => T.nests.find(n => n[0] === id)[1].toLowerCase();
  let times = 0;
  /** Saves where the bed stands. Everything else about the pet stays. */
  function put(id) {
    const now = { ...petCare.load() };
    delete now.nest;
    petCare.save(id ? { ...now, nest: id } : now);
  }
  /** The places, and what to do with the one that is picked. */
  function draw(focus) {
    show(
      "Where will it rest?",
      [
        pickRow(
          "Where the bed goes",
          T.nests,
          () => [here()],
          /** The bed and a blanket go there right away. */
          id => {
            put(id);
            scene();
            tell("The bed is " + words(id) + ", with a soft blanket on it.");
            draw();
            w.side.querySelector('[data-value="' + id + '"]').focus();
          }
        ),
        ...(here()
          ? [
              hobbyPlay.group(
                "The place",
                button("Show your pet", ask, "vs-primary"),
                button("Take the blanket away", () => {
                  put(null);
                  scene();
                  tell("The bed is back by the shelf, without the blanket.");
                  draw("title");
                })
              )
            ]
          : [])
      ],
      focus
    );
  }
  /** The pet looks at its place. It lies down, or it stays where it is. */
  function ask() {
    const yes = T.settles(pet.kind, times++);
    scene({ nap: yes });
    tell(
      yes
        ? Name + " turns around once and lies down on the blanket."
        : Name + " smells the blanket and stays where it is. It knows the place now."
    );
  }
  scene();
  draw();
  tell("Pick a place for the bed. " + Name + " can rest there, or not.");
}

/** Hand signs for the tricks the pet knows, and two of them in a row with a break (798, 799). */
function openPetTricks(after) {
  const T = petTogether,
    w = petWindow("Tricks with hand signs", after);
  if (!w) return;
  const { dialog, tell, scene, show, pet, size, Name } = w,
    known = petCare.learned(pet.plays),
    skin = wornBelow("Player").skin,
    label = id => known.find(t => t[0] === id)[1];
  /** Shows the pet doing a trick, once. With reduced motion only the end of it shows. */
  function act(id) {
    const own = petCare.art(pet.kind, size),
      svg = scene({ art: T.pose(pet.kind, own, id, 1, size, skin), doing: ["wave", "high-five"].includes(id) ? "wave" : undefined }),
      place = svg.querySelector(".pet-here>g");
    hobbyPlay.move(
      svg,
      45,
      1100,
      i => (place.innerHTML = T.pose(pet.kind, own, id, i / 44, size, skin)),
      () => {}
    );
    soundFx.play("tick");
    return T.signs[id][0] + ". " + Name + " " + T.signs[id][1](pet.kind) + ".";
  }
  /** The cue cards, and a routine once two tricks are known. */
  function cards(focus) {
    const row = el("div", undefined, "pet-signs");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Hand signs");
    // A card for each trick: the sign as a picture, the trick's name, and the sign in words.
    for (const [id, name] of known) {
      const b = button("", () => tell(act(id)), "pet-sign"),
        pic = hobbyPlay.picture("0 0 100 100", "", T.sign(id, skin));
      pic.setAttribute("aria-hidden", "true");
      b.dataset.trick = id;
      b.dataset.scan = "true";
      b.append(pic, el("strong", name), el("small", T.signs[id][0]));
      row.append(b);
    }
    show(
      "Pick a hand sign",
      [
        row,
        known.length > 1
          ? hobbyPlay.group(
              "Two in a row",
              button("Make a short routine", () => plan(true))
            )
          : el("p", "When " + w.name + " knows two tricks, you can do them in a row.", "vs-note")
      ],
      focus && "title"
    );
  }
  let first = known[0]?.[0],
    second = known[1]?.[0],
    rest = true;
  /** Which two tricks, in which order, and whether there is a break between them. */
  function plan(focus) {
    const row = (name, now, set) =>
        pickRow(
          name,
          known.map(([id, words]) => [id, words]),
          () => [now()],
          set
        ),
      pause = button("A break between them", () => {
        rest = !rest;
        pause.setAttribute("aria-pressed", String(rest));
      });
    pause.setAttribute("aria-pressed", String(rest));
    show(
      "A short routine",
      [
        el("h4", "First"),
        row(
          "First trick",
          () => first,
          id => (first = id)
        ),
        el("h4", "Then"),
        row(
          "Second trick",
          () => second,
          id => (second = id)
        ),
        hobbyPlay.group("The break", pause),
        hobbyPlay.group(
          "Go on",
          button("Start the routine", () => step(T.routine(first, second, rest), 0), "vs-primary"),
          button("Back to the hand signs", () => cards(true))
        )
      ],
      focus && "title"
    );
  }
  /** One part of the routine. Someone goes on when they are ready, or stops there. */
  function step(parts, at) {
    const now = parts[at],
      next = parts[at + 1];
    if (now === "break") {
      scene({ nap: true });
      tell("A break. " + Name + " lies down and drinks some water.");
    } else tell(act(now));
    /** The routine is over, all of it or a part. What the pet knows stays the same. */
    const stop = () => {
      scene();
      tell(next ? "You stopped there. " + Name + " still knows its tricks." : "That was the whole routine. Good job, both of you!");
      cards(true);
    };
    show(
      now === "break" ? "A break" : (at ? "Then: " : "First: ") + label(now),
      [
        hobbyPlay.group(
          "Go on",
          ...(next ? [button(next === "break" ? "Take the break" : "Go on: " + label(next), () => step(parts, at + 1), "vs-primary")] : []),
          button(next ? "Stop here" : "Finish", stop, next ? undefined : "vs-primary")
        )
      ],
      true
    );
  }
  scene();
  if (known.length) {
    cards();
    tell("Pick a hand sign. " + Name + " watches your hand.");
  } else {
    show("No tricks yet", [
      el("p", Name + " learns its first trick after you play together two times. There is no hurry."),
      hobbyPlay.group(
        "Go on",
        button("Back to my pet", () => dialog.close(), "vs-primary")
      )
    ]);
    tell(Name + " is still learning.");
  }
}

/** How many times a visitor held out a hand on this visit, so the pet's answers take turns. */
let petHandTimes = 0;
/** Someone from town sits with the pet. It doesn't have to do anything for them (800). */
function openPetVisitor(after) {
  const T = petTogether,
    w = petWindow("A quiet visitor", after);
  if (!w) return;
  const { tell, scene, show, pet, Name } = w;
  let who = null,
    // After a no, the pet has its space until the visit ends.
    space = false;
  /** The room with the visitor in an armchair. The pet stands on the rug, comes closer, or rests in its bed. */
  const room = closer =>
    scene({
      nap: space,
      at: { x: closer ? 372 : 470, y: 268 },
      behind: who ? T.chair(118, 340) + hobbyPlay.person(who, 118, 340, 300, true, undefined, "right") : ""
    });
  /** Who comes to visit. */
  function invite(focus) {
    who = null;
    space = false;
    room();
    show(
      "Who comes to visit?",
      [
        pickRow(
          "Who comes",
          Object.keys(T.visitors).map(n => [n, n, "@" + n]),
          () => [who],
          /** They come in and sit down. */
          n => {
            who = n;
            room();
            tell(n + " sits down. " + T.visitors[n][0]);
            visit(true);
          }
        )
      ],
      focus && "title"
    );
  }
  /** What someone can do during the visit. Doing nothing is one of the things. */
  function visit(focus) {
    show(
      who + " is here",
      [
        hobbyPlay.group(
          "The visit",
          button(
            "Sit together quietly",
            () => {
              room();
              tell(petCare.near(pet.kind) + " " + who + " smiles.");
            },
            "vs-primary"
          ),
          ...(space
            ? []
            : [
                /** They wait with an open hand. The pet decides. */
                button("Let " + who + " hold out a hand", () => {
                  const yes = T.comesCloser(pet.kind, petHandTimes++);
                  room(yes);
                  tell(
                    who +
                      " holds out a hand and waits. " +
                      Name +
                      (yes ? " comes closer and smells it." : " stays where it is. " + who + " puts the hand down again.")
                  );
                }),
                /** The pet doesn't want to play. Then it has its space for the rest of the visit. */
                button("Ask your pet to play", () => {
                  space = true;
                  room();
                  tell(Name + " walks to its bed. It doesn’t want to play. " + who + ": " + T.visitors[who][1]);
                  visit(true);
                })
              ]),
          button("Say goodbye", () => {
            const bye = who + ": " + T.visitors[who][2];
            invite(true);
            tell(bye);
          })
        )
      ],
      focus
    );
  }
  invite();
  tell("Someone can sit with you both. " + Name + " doesn’t have to do anything.");
}
