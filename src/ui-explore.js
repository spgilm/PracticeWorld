/**
 * ui-explore.js — Town map, room navigation and contextual encounter UI. Preserve location, role, movement focus and return routes.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Exploration, spatial scenes, contextual encounters and inventory.
// Definitions only: app.js owns session state and startup.

/** The player's avatar in a room of the town, or in the staff residence. */
function newAvatarRoom(role) {
  return { ...roomPlay.start(role), avatar: avatarProfile.outfit };
}
/**
 * Start a walk through the fictional town or the staff residence, with nothing carried and nobody met yet.
 * @param {string} role "learner" for the town, "staff" for the residence.
 * @returns {void} Sets the shared walk and room state; it does not draw anything.
 */
function startWalk(role) {
  exploration = exploreKit.start(role, Math.floor(Math.random() * 4294967296));
  roomGame = newAvatarRoom(role);
}
/** Opens the walkable town on its map. */
function openTownWalk(role = "learner") {
  startWalk(role);
  mode = "explore";
  render();
  focusTitle();
}
/** Draws where the person is: the map, the room and what can be done there. */
function renderExplore() {
  // Search and direct links open a hobby or a room on its own. "Return to town" then begins the walk here.
  if (!exploration) startWalk("learner");
  const p = panel(exploration.role === "learner" ? "Town · Explore" : "Staff residence · Explore"),
    here = exploreKit.current(exploration),
    learner = exploration.role === "learner",
    nodes = exploreKit.map(exploration.role);
  const where = el("p", "You are at " + here.label + ".", "explore-where");
  globalThis.soundFx?.ambient(here.id);
  if (learner) globalThis.practiceEvents?.emit("place-visited", { id: here.id });
  if (exploration.paused) {
    p.append(
      where,
      el("p", "No response is required."),
      /** Goes on exploring after a break. */
      button("Resume exploration", () => {
        exploration = exploreKit.resume(exploration);
        render();
        focusTitle();
      }),
      /** Ends the practice and goes Home. */
      button("End practice", () => {
        home();
        focusTitle();
      })
    );
    return;
  }
  // The page reads top to bottom: where you are and who is here, walking around, things to do, where to go, your things.
  const part = (cls, title) => {
    const box = el("section", undefined, "explore-section " + cls);
    if (title) box.append(el("h3", title));
    p.append(box);
    return box;
  };
  const hero = part("explore-hero"),
    heroActions = el("div", undefined, "explore-hero-actions");
  hero.append(where, guidance("Pick a place next to you to go there. You decide if you talk to anyone."));
  if (!spatialEnabled) hero.append(characterLocationPreview(here, roomGame.avatar));
  if (here.person)
    heroActions.append(
      button(
        "Talk to " + here.person,
        /** Goes up to the person here, then talks with them. */
        () => {
          if (spatialEnabled) spatial = spatialKit.approach(spatial, "person");
          openEncounter();
        },
        "primary explore-talk"
      )
    );
  heroActions.append(
    button(
      "Play in game view",
      /** Turns on the room view with pictures and audio. */
      () => {
        spatialEnabled = true;
        document.body.classList.add("picture-view", "game-view");
        document.getElementById("picture-view").setAttribute("aria-pressed", "true");
        render();
        focusTitle();
        globalThis.practiceAudio.readAuthored("Tap a person or object to approach it. Choose a picture below the room to interact.");
      },
      // A light button: Talk to is the one filled button here.
      "game-entry"
    ),
    button(
      spatialEnabled ? "Use location controls only" : "Explore on foot",
      /** Turns the room view on or off. */
      () => {
        spatialEnabled = !spatialEnabled;
        render();
        focusTitle();
      },
      "explore-walk-toggle"
    )
  );
  hero.append(heroActions);
  if (!here.person) hero.append(el("p", "No one is here to talk to right now. You can explore or rest.", "muted"));
  if (spatialEnabled) {
    if (!spatial || spatial.id !== here.id || spatial.role !== exploration.role) spatial = spatialKit.start(exploration.role, here.id);
    renderSpatial(part("explore-walk"));
  }
  if (learner) {
    const choices = dailyKit.available(exploration.role, here.id),
      // Only the names are here. The activities load when one is picked (group "leisure" in src/loader.js).
      leisureTitle = { cafe: "Order at the café", store: "Choose groceries", home: "Decorate your room", street: "Pack for a picnic" }[
        here.id
      ],
      doing = el("section", undefined, "explore-section explore-do"),
      places = el("div", undefined, "explore-place-grid");
    doing.append(el("h3", "Things to do here"));
    if (choices.length || here.id === "home") {
      const cards = el("div", undefined, "grid visual-launcher skill-links");
      // A card for each daily task here.
      for (const d of choices) cards.append(skillCard(d.title, d.art, () => openDaily(d.id, true)));
      if (here.id === "home")
        // At home, a card for each recipe.
        for (const r of kitchenKit.recipes)
          cards.append(
            /** Opens this recipe, going on where it stopped, and comes back here after. */
            skillCard(r.name, { sandwich: "sandwich", fruit: "fruitbowl", cereal: "cerealbowl" }[r.id] || "plate", () => {
              skillReturn = true;
              kitchen = skillCache["kitchen-" + r.id] || kitchenKit.start(r.id);
              mode = "kitchen";
              render();
              focusTitle();
            })
          );
      doing.append(cards);
    }
    if (leisureTitle) {
      places.append(
        pictureTiles.dress(
          button(leisureTitle, () => openLeisure(here.id), "primary visual-mode"),
          here.id === "street" ? ["kitchen", "Player/basket"] : [here.id, "Player"]
        )
      );
    }
    if (here.id === "home")
      places.append(
        pictureTiles.dress(
          worldTile("Open my kitchen cupboard", () => openMarketPlay("pantry"), "home", "mint"),
          "snack"
        )
      );
    if (here.id === "store")
      places.append(
        pictureTiles.dress(
          worldTile("Go grocery shopping", () => openMarketPlay("shop"), "town", "sky"),
          "shop"
        )
      );
    if (here.id === "street") {
      const market = id => () => openMarketPlay(id),
        venue = id => () => openPersonal(id),
        hobby = id => () => openRecreation(id);
      // A picture button for each outing.
      for (const [title, scene, open] of [
        ["Picnic in the park", "picnic", market("picnic")],
        ["Play with a pet", "pet", market("pet")],
        ["Walkable downtown", "town", () => openDowntown()],
        ["Recreation center", "center", () => openCenter()],
        ["Potted plants", "garden", () => openPottedPlants()],
        ["Go bowling", "lane", () => openBowling()],
        ["Make a mosaic", "studio", () => openMosaic()],
        ["My pet", "pets", venue("pets")],
        ["Community events", "festival", venue("festival")],
        ...["golf", "fishing", "music", "photo", "gallery"].map(id => [recreationTitles[id], id, hobby(id)])
      ])
        places.append(pictureTiles.dress(button(title, open, "primary visual-mode"), scene));
    }
    if (here.id === "bus")
      places.append(
        pictureTiles.dress(
          button("Town bus", () => openRecreation("transit"), "primary"),
          "route"
        )
      );
    if (places.childElementCount) doing.append(places);
    if (doing.childElementCount > 1) p.append(doing);
  }
  // Places you can walk to now come first; farther places say which stop leads there.
  const go = part("explore-go", "Go somewhere"),
    map = el("div", undefined, "explore-map");
  if (learner) {
    map.classList.add("illustrated-town");
    map.setAttribute("aria-label", "Connected town map");
  }
  const ordered = [
    ...nodes.filter(n => n.id === here.id),
    ...nodes.filter(n => here.links.includes(n.id)),
    ...nodes.filter(n => n.id !== here.id && !here.links.includes(n.id))
  ];
  // A tile for each place on the map, with who is there.
  for (const n of ordered) {
    const cell = el("div", undefined, "map-tile");
    if (learner) cell.dataset.place = n.id;
    cell.append(n.person ? sceneWithPeople(n.id, "mode-art", [n.person]) : placeArt.draw(n.id, "mode-art"), el("strong", n.label));
    if (n.id === here.id) {
      cell.classList.add("here");
      cell.setAttribute("aria-current", "location");
      cell.append(el("p", "You are here"));
    } else if (here.links.includes(n.id)) {
      cell.append(
        /** Goes to this place. */
        button("Go to " + n.label, () => {
          exploration = exploreKit.move(exploration, n.id);
          spatial = null;
          sceneSelection = null;
          render();
          focusTitle();
        })
      );
    } else {
      const via = nodes.find(m => here.links.includes(m.id) && m.links.includes(n.id));
      cell.classList.add("far");
      cell.append(el("small", via ? "Go through " + via.label + " first." : "Farther away.", "optional-guidance"));
    }
    map.append(cell);
  }
  go.append(map);
  // Main Street (Phase 4): ten more places, a short walk from the town square.
  if (learner && here.id === "street" && typeof openMainStreet === "function") {
    const ms = button("Walk to Main Street", () => openMainStreet(), "main-street-link");
    ms.dataset.secondaryScan = "true";
    go.append(ms);
  }
  if (learner) {
    const mine = part("explore-mine", "My things"),
      row = el("div", undefined, "explore-mine-row");
    row.append(el("p", "Town wallet: $" + personal.wallet, "wallet-chip"));
    if (here.id === "home")
      row.append(
        button("My apartment", () => openPersonal("apartment"), "primary"),
        button("Wardrobe", () => openRecreation("wardrobe"))
      );
    row.append(button("Adventure album", () => openPersonal("album")));
    mine.append(row);
  }
  const exit = el("div", undefined, "actions explore-exit");
  exit.append(
    /** Takes a break. */
    button("Take a break", () => {
      exploration = exploreKit.pause(exploration);
      render();
      focusTitle();
    }),
    /** Ends the practice and goes Home. */
    button("End practice", () => {
      home();
      focusTitle();
    })
  );
  p.append(exit);
}
/** Meets the person in this place and starts the talk. */
function openEncounter() {
  sceneSelection = null;
  stopSpeech();
  const result = exploreKit.encounter(exploration);
  exploration = result.world;
  life = result.conversation;
  lifeMethod = "choice";
  lifeCategory = "all";
  tokens = [];
  typed = "";
  mode = "life";
  render();
  focusTitle();
}
/** The walk-around view of a room: tiles, furniture and the person there. Every tile is also a button. */
function renderSpatial(p) {
  const r = spatialKit.current(spatial);
  p.append(
    el("h3", "Walk around " + r.label),
    guidance("Select an open tile or use direction buttons. Focus the map to move with arrow keys. Approach a character to talk.")
  );
  const map = el("div", undefined, "spatial-map theme-" + r.theme);
  map.tabIndex = 0;
  map.setAttribute("role", "group");
  map.setAttribute("aria-label", "Room movement map");
  /** Moves to a new spot. The steps are shown one by one unless movement is off. */
  function change(next, focusMap = false) {
    const previous = spatial,
      previousRoom = spatialKit.current(previous),
      path = spatialKit.route(previousRoom, previous, next),
      beforeNpc = previousRoom.npc;
    const active = document.activeElement,
      control = active?.dataset?.roomControl;
    spatial = next;
    render();
    if (focusMap) document.querySelector(".spatial-map")?.focus();
    else if (control) {
      const target = [...document.querySelectorAll("[data-room-control]")].find(b => b.dataset.roomControl === control);
      if (target && !target.disabled) target.focus();
      else focusTitle();
    } else focusTitle();
    if (!reduceMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const sprite = document.querySelector(".spatial-tile.avatar .room-sprite"),
        newMap = document.querySelector(".spatial-map");
      if (sprite && path?.length && typeof sprite.animate === "function") {
        const tile = newMap.querySelector(".spatial-tile"),
          gap = parseFloat(getComputedStyle(newMap).columnGap) || 0,
          dx = tile.offsetWidth + gap,
          dy = tile.offsetHeight + gap;
        /** Each step along the way, for the figure to walk through. */
        const frames = [previous, ...path].map(q => ({
          transform: "translate(" + (q.x - next.x) * dx + "px," + (q.y - next.y) * dy + "px)"
        }));
        sprite.animate(frames, { duration: Math.min(700, 90 * path.length), easing: "linear" });
      }
      const afterNpc = spatialKit.current(next).npc,
        npcSprite = document.querySelector(".spatial-tile.npc .room-sprite");
      if (
        npcSprite &&
        beforeNpc &&
        afterNpc &&
        typeof npcSprite.animate === "function" &&
        (beforeNpc.x !== afterNpc.x || beforeNpc.y !== afterNpc.y)
      ) {
        const tile = newMap.querySelector(".spatial-tile"),
          gap = parseFloat(getComputedStyle(newMap).columnGap) || 0;
        npcSprite.animate(
          [
            {
              transform:
                "translate(" +
                (beforeNpc.x - afterNpc.x) * (tile.offsetWidth + gap) +
                "px," +
                (beforeNpc.y - afterNpc.y) * (tile.offsetHeight + gap) +
                "px)"
            },
            { transform: "translate(0,0)" }
          ],
          { duration: 180 }
        );
      }
    }
    animatePerspective(previous, next);
    announce(spatial.notice);
  }
  const status = el("div", undefined, "walk-status");
  status.append(el("p", "Avatar position: column " + (spatial.x + 1) + ", row " + (spatial.y + 1) + "."));
  const motionLabel = el("label", " Reduce motion"),
    motion = el("input");
  motion.type = "checkbox";
  motion.checked = reduceMotion;
  /** Turns movement in the room on or off. */
  motion.addEventListener("change", () => {
    rec = recreation.transition(rec, { type: "access", key: "motion", value: !motion.checked });
    applyPlayPreferences();
    motion.checked = reduceMotion;
    document.querySelectorAll(".room-sprite").forEach(n => n.getAnimations?.().forEach(a => a.cancel()));
  });
  motionLabel.prepend(motion);
  status.append(motionLabel);
  p.append(status);
  const keys = { ArrowUp: "north", ArrowDown: "south", ArrowLeft: "west", ArrowRight: "east" };
  /** Arrow keys move the player around the room. */
  map.addEventListener("keydown", e => {
    if (e.target === map && Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      change(spatialKit.step(spatial, keys[e.key]), true);
    }
  });
  // A row of the room at a time.
  for (let y = 0; y < r.height; y++)
    // Each square: the player, a thing, a person, or the floor.
    for (let x = 0; x < r.width; x++) {
      const here = spatial.x === x && spatial.y === y,
        o = r.props.find(a => a.x === x && a.y === y),
        npc = r.npc && r.npc.x === x && r.npc.y === y;
      const b = button(
        here ? "You" : o ? "▦" : npc ? "●" : "·",
        /** Picks the thing or person in this square, or walks there when it is empty. */
        () => {
          if (o || npc) {
            const next = scenePlay.select(spatial, o ? o.id : "person");
            sceneSelection = next.selection;
            change(next.spatial);
            if (document.body.classList.contains("game-view")) {
              const v = scenePlay.describe(roomGame, spatial, sceneSelection);
              if (v) globalThis.practiceAudio.readAuthored(v.name + ". " + v.actions.map(a => a.label).join(". "));
            }
          } else {
            sceneSelection = null;
            change(spatialKit.walk(spatial, { x, y }));
          }
        },
        "spatial-tile" + (here ? " avatar" : o ? " furniture" : npc ? " npc" : "")
      );
      b.setAttribute(
        "aria-label",
        here
          ? "Your avatar, column " + (x + 1) + ", row " + (y + 1)
          : o
            ? "Approach " + o.label
            : npc
              ? "Approach " + r.npc.name
              : "Move to column " + (x + 1) + ", row " + (y + 1)
      );
      if (here) b.setAttribute("aria-current", "location");
      if (sceneSelection?.room === r.id && sceneSelection?.id === (o ? o.id : npc ? "person" : null)) b.classList.add("scene-selected");
      if (here || npc || o) {
        const art = el(
          "span",
          undefined,
          "room-sprite " + (here ? "sprite-player" : npc ? "sprite-person" : "sprite-object object-" + o.id)
        );
        art.setAttribute("aria-hidden", "true");
        if (o) art.dataset.object = o.label;
        if (here) art.dataset.avatar = roomGame.avatar;
        if (npc) art.dataset.person = r.npc.name.toLowerCase();
        if (here || npc) art.append(characterIllustration(here ? "Player" : r.npc.name, "waiting", here ? roomGame.avatar : undefined));
        const cap = el("span", here ? "You" : npc ? r.npc.name : o.label, "tile-caption");
        cap.setAttribute("aria-hidden", "true");
        b.replaceChildren(art, cap);
      }
      b.tabIndex = -1;
      map.append(b);
    }
  if (document.body.classList.contains("game-view")) {
    renderPerspectiveRoom(
      p,
      change,
      /** Picks this thing or person in the room. */
      id => {
        const next = scenePlay.select(spatial, id);
        sceneSelection = next.selection;
        change(next.spatial);
      },
      /** Goes to another place. */
      id => {
        exploration = exploreKit.move(exploration, id);
        spatial = null;
        sceneSelection = null;
        render();
        focusTitle();
      }
    );
  }
  p.append(map);
  renderSceneActions(p, change);
  const directions = el("div", undefined, "actions walk-pad");
  // A button to move each way.
  for (const dir of Object.keys(spatialKit.dirs)) {
    const b = button("Move " + dir, () => change(spatialKit.step(spatial, dir)), "pad-" + dir);
    b.dataset.roomControl = dir;
    directions.append(b);
  }
  const advance = button("See what happens next", () => change(spatialKit.advance(spatial)));
  advance.dataset.roomControl = "advance";
  advance.classList.add("pad-advance");
  directions.append(advance);
  p.append(directions, el("p", spatial.notice, "muted"));
  if (r.npc) p.append(el("p", r.npc.name + " · " + r.npc.routine, "muted"));
  const objects = el("section", undefined, "room-objects");
  objects.append(el("h4", "In this room"));
  /** A new row of buttons. */
  const row = () => {
    const r0 = el("div", undefined, "room-object-row");
    objects.append(r0);
    return r0;
  };
  // Go up to and look at each thing in the room.
  for (const o of r.props) {
    row().append(
      button("Approach " + o.label, () => change(spatialKit.approach(spatial, o.id))),
      button("Inspect " + o.label, () => change(spatialKit.inspect(spatial, o.id)))
    );
  }
  if (r.npc) {
    const npcRow = row();
    npcRow.append(button("Approach " + r.npc.name, () => change(spatialKit.approach(spatial, "person"))));
    /** Talks with the person nearby, when there is one. */
    const talk = button("Start nearby conversation", () => {
      if (spatialKit.canTalk(spatial)) openEncounter();
    });
    talk.disabled = !spatialKit.canTalk(spatial);
    npcRow.append(talk);
  }
  objects.classList.add("extended-room-controls");
  p.append(objects);
  renderContextOffer(p, change);
  renderRoomActivities(p, r, change);
}
/** Starts what is offered at this spot. */
function openContext(id) {
  stopSpeech();
  const out = contextPlay.open(exploration, roomGame, spatial, id);
  exploration = out.world;
  roomGame = out.game;
  life = out.conversation;
  sceneSelection = null;
  lifeMethod = "choice";
  lifeCategory = "all";
  tokens = [];
  typed = "";
  mode = "life";
  render();
  focusTitle();
}
/** What the person carries, and what they can do with it here. */
function renderSceneActions(p, change) {
  const inv = scenePlay.inventory(roomGame),
    strip = el("section", undefined, "scene-actions");
  strip.setAttribute("aria-label", "Scene interactions");
  const bag = el("div", undefined, "scene-inventory"),
    symbol = el("span", inv.symbol);
  symbol.setAttribute("aria-hidden", "true");
  bag.append(roomInventoryArt(roomViewKit.carried(roomGame)), el("span", inv.label));
  strip.append(bag);
  const view = scenePlay.describe(roomGame, spatial, sceneSelection);
  if (view) {
    strip.append(el("h3", view.name));
    const row = el("div", undefined, "scene-action-row");
    // A button for each thing that can be done in the room.
    for (const a of view.actions) {
      const b = button(
        a.label,
        /** Does one action in the room. A refused action changes nothing. */
        () => {
          const out = scenePlay.dispatch(roomGame, spatial, sceneSelection, a.type, a.id);
          if (!out.accepted) return;
          if (out.conversation) {
            try {
              if (out.encounter) openContext(out.encounter);
              else openEncounter();
            } catch (err) {
              announce(err.message);
            }
            return;
          }
          roomGame = out.game;
          change(out.spatial);
          const msg = a.type === "inspect" ? spatial.notice : roomGame.notice;
          announce(msg);
          if (document.body.classList.contains("game-view")) globalThis.practiceAudio.readText(msg);
        },
        "scene-action"
      );
      b.setAttribute("aria-label", "Scene: " + a.label);
      b.dataset.roomControl = "scene-" + a.type + "-" + a.id;
      const icon = el("span", a.symbol, "scene-action-icon");
      icon.setAttribute("aria-hidden", "true");
      b.replaceChildren(icon, el("span", a.label));
      row.append(b);
    }
    strip.append(row);
    if (!view.near) strip.append(el("p", "Move closer to interact."));
  } else strip.append(guidance("Tap a person or object in the room to interact."));
  p.append(strip);
}
/** A small card when something can be done right here. */
function renderContextOffer(p, change) {
  const e = contextPlay.candidate(roomGame, spatial);
  if (!e) return;
  const card = el("section", undefined, "context-offer");
  card.append(
    el("h3", "Something happening nearby"),
    el("p", e.role === "staff" ? "Jordan would like to update their preference." : e.name + " has something to ask you.")
  );
  const engage = button(
    "Listen to " + e.name,
    /** Opens the situation here, or says it can't open. */
    () => {
      try {
        openContext(e.id);
      } catch (err) {
        announce(err.message);
      }
    },
    "primary"
  );
  engage.disabled = !spatialKit.canTalk(spatial);
  card.append(
    button("Move closer to " + e.name, () => change(spatialKit.approach(spatial, "person"))),
    engage
  );
  if (contextPlay.canDefer(e.id))
    card.append(
      /** Skips this situation for now. */
      button("Skip this encounter", () => {
        roomGame = contextPlay.defer(roomGame, spatial, e.id);
        change(spatial);
        announce(roomGame.notice);
      })
    );
  else
    card.append(
      el(
        "p",
        "You may listen now, leave the activity or take a break. Once Jordan communicates a changed preference, it is respected independently of your reply."
      )
    );
  p.append(card);
}
/** Changing the avatar and the things to do in this room. */
function renderRoomActivities(p, r, change) {
  const g = roomGame,
    actions = el("div", undefined, "actions");
  p.append(el("h3", "Avatar appearance"));
  // A button for each outfit.
  for (const name of roomPlay.avatars) {
    /** Puts on this outfit. */
    const b = button(name + " outfit", () => {
      roomGame = roomPlay.transition(roomGame, spatial, { type: "avatar", id: name });
      syncAvatar(avatarKit.update(avatarProfile, "outfit", name));
      change(spatial);
    });
    b.setAttribute("aria-pressed", String(g.avatar === name));
    actions.append(b);
  }
  p.append(actions);
  p.append(
    el("h3", "Optional room activities"),
    el("p", g.held ? "Carrying: " + roomPlay.task(g.role, g.held).label : "Carrying: nothing"),
    el("p", g.notice, "room-activity-notice")
  );
  const tasks = roomPlay.relevant(g, spatial);
  if (!tasks.length) {
    p.append(el("p", "No activity here. You can explore or talk."));
    return;
  }
  /** Does one thing in the room and says what happened. */
  function act(type, id) {
    roomGame = roomPlay.transition(roomGame, spatial, { type, id });
    change(spatial);
    announce(roomGame.notice);
  }
  if (g.role === "staff" && spatial.id === "living") {
    p.append(el("p", g.permission ? "Jordan has requested a book near the sofa." : "No current request to prepare a book."));
    const ask = button("Ask Jordan about a book", () => act("ask"));
    ask.disabled = !spatialKit.canTalk(spatial);
    const check = button("Check for a changed preference", () => act("withdraw"));
    check.disabled = !spatialKit.canTalk(spatial) || !g.permission;
    p.append(ask, check);
  }
  // A section for each task in the room.
  for (const t of tasks) {
    const box = el("section", undefined, "room-task");
    box.append(
      el("h4", t.title),
      el("p", g.placed.includes(t.id) ? t.label + " is placed." : t.label + " is available for optional practice.")
    );
    const row = el("div", undefined, "actions");
    // Pick up, return or place the thing, at its place.
    for (const [type, label, where] of [
      ["pick", "Pick up " + t.label, t.source],
      ["return", "Return " + t.label, t.source],
      ["place", "Place " + t.label, t.dest],
      ["retrieve", "Retrieve " + t.label, t.dest]
    ])
      if (spatial.id === where) {
        const b = button(label, () => act(type, t.id));
        b.disabled = !roomPlay.can(roomGame, spatial, type, t.id);
        row.append(b);
      }
    box.append(row);
    p.append(box);
  }
}
