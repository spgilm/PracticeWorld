/**
 * ui-skills.js — Daily living and kitchen renderer, hands-on control and contextual help. Preserve current choices through pauses and return-to-town caching.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Kitchen, daily skills, hands-on interaction and helper dialogue.
// Definitions only: app.js owns session state and startup.

function renderKitchen() {
  prepareHands("kitchen", kitchen);
  const r = kitchenKit.recipe(kitchen.id),
    p = panel(r.name + (kitchen.paused ? " · Paused" : ""));
  function act(type, id) {
    if (!["pause", "resume"].includes(type)) clearSkillHelper();
    if (type === "reset") hands = skillPlay.initial("kitchen", kitchen.id);
    kitchen = kitchenKit.transition(kitchen, { type, id });
    render();
    focusTitle();
    announce(kitchen.notice);
  }
  const instruction = el("p", kitchen.notice, "reply");
  if (skillReturn) p.append(button("Return to town", returnSkill));
  const hear = button("Hear cooking instructions", () => globalThis.practiceAudio.readAuthored(kitchen.notice), "character-audio");
  hear.dataset.explicitAudio = "true";
  visualKit.decorate(hear, "🔊");
  p.append(instruction, hear);
  if (kitchen.paused) {
    p.append(
      button("Resume when ready", () => act("resume"), "primary"),
      button("End practice", () => {
        home();
        focusTitle();
      })
    );
    return;
  }
  const scene = el("div", undefined, "kitchen-scene immersive-kitchen");
  function tile(label, symbol, fn) {
    const b = button(label, fn, "kitchen-tile"),
      i = el("span", symbol, "kitchen-symbol");
    i.setAttribute("aria-hidden", "true");
    b.replaceChildren(i, el("span", label));
    return b;
  }
  const sink = tile("Wash hands", "🚰", () => act("wash"));
  sink.classList.add("scene-sink");
  sink.dataset.sceneSlot = "sink";
  sink.firstChild.replaceWith(dailyArt.art("sink"));
  sink.setAttribute("aria-pressed", String(kitchen.washed));
  scene.append(sink);
  for (const [id, label, symbol] of r.ingredients) {
    const chosen = kitchen.items.includes(id),
      b = tile((chosen ? "Remove " : "Add ") + label, symbol, () =>
        hands.enabled ? skillAct(chosen ? "remove" : "pick", id) : act(chosen ? "remove" : "add", id)
      );
    b.setAttribute("aria-pressed", String(chosen));
    b.firstChild.replaceWith(dailyArt.art(id));
    b.classList.add("scene-ingredient");
    b.dataset.sceneSlot = id;
    if (hands.enabled) {
      b.setAttribute("aria-label", "Scene: " + (chosen ? "Retrieve " : "Pick up ") + label);
      b.lastChild.textContent = (chosen ? "Retrieve " : "Pick up ") + label;
      b.disabled = !!hands.held;
      scene.append(b);
    } else scene.append(b);
  }
  const plate = el("div", undefined, "kitchen-plate");
  plate.dataset.sceneSlot = "destination";
  plate.append(el("h3", "Your plate"));
  const food = el("div", undefined, "plate-food");
  food.append(dailyArt.art("plate"));
  for (const id of kitchen.items) food.append(dailyArt.art(id));
  plate.append(food);
  plate.append(
    el(
      "p",
      kitchen.items.length
        ? r.ingredients
            .filter(i => kitchen.items.includes(i[0]))
            .map(i => i[1])
            .join(", ")
        : "Empty"
    )
  );
  scene.append(plate);
  skillRoom.mount(scene, "kitchen", kitchen.id);
  p.append(scene);
  renderHands(p, "kitchen", kitchen);
  renderSkillHelper(p, "kitchen", kitchen);
  const actions = el("div", undefined, "actions");
  actions.append(
    tile("Food is ready", "✅", () => {
      if (!hands.held) act("finish");
      else announce("Place or return the carried ingredient first.");
    }),
    tile("Start over", "↩️", () => act("reset")),
    tile("Take a break", "⏸️", () => act("pause")),
    button("End practice", () => {
      home();
      focusTitle();
    })
  );
  p.append(actions);
  p.append(
    guidance(
      "Virtual practice only. Ingredients are pictured as already prepared. No knives, heat or real food are used. Choose your own ingredients; there is no score."
    )
  );
}
function skillCard(title, art, fn) {
  const b = button(title, fn, "primary visual-mode skill-card");
  b.prepend(dailyArt.art(art));
  return b;
}
/** Opens a daily living activity. From town it goes on where it was left. */
function openDaily(id, fromTown) {
  skillReturn = fromTown;
  daily = fromTown && skillCache[id] ? skillCache[id] : dailyKit.start(id);
  mode = "daily";
  render();
  focusTitle();
}
// Cache only fictional activity and held-object state for this in-memory town session.
function returnSkill() {
  stopSpeech();
  if (hands) skillCache["hands-" + hands.kind + "-" + hands.id] = hands;
  hands = null;
  clearSkillHelper();
  if (mode === "daily") {
    skillCache[daily.id] = daily;
    daily = null;
  } else if (mode === "kitchen") {
    skillCache["kitchen-" + kitchen.id] = kitchen;
    kitchen = null;
  }
  skillReturn = false;
  mode = "explore";
  render();
  focusTitle();
}
/** Draws the activity: the scene, the next step and the ways to do it. */
function renderDaily() {
  prepareHands("daily", daily);
  const d = dailyKit.get(daily.id),
    p = panel(d.title + (daily.paused ? " · Paused" : ""));
  /** Sends one action to the rules, then draws the result. */
  function act(type, id) {
    if (!["pause", "resume"].includes(type)) clearSkillHelper();
    if (type === "reset") hands = skillPlay.initial("daily", daily.id);
    daily = dailyKit.transition(daily, { type, id });
    render();
    focusTitle();
    announce(daily.notice);
  }
  const hear = button("Hear activity instructions", () => practiceAudio.readAuthored(daily.notice), "character-audio");
  hear.dataset.explicitAudio = "true";
  visualKit.decorate(hear, "🔊");
  p.append(el("p", daily.notice, "reply"), hear);
  if (skillReturn) p.append(button("Return to town", returnSkill));
  if (daily.paused) {
    p.append(
      button("Resume when ready", () => act("resume"), "primary"),
      button("End practice", () => {
        home();
        focusTitle();
      })
    );
    return;
  }
  const scene = el("div", undefined, "daily-scene daily-" + d.id);
  // Routine steps are already verbs, so they don't get "Choose" in front.
  const routine = d.id === "routine",
    things = { brush: "toothbrush", shirt: "clothes", bag: "bag" };
  for (const [id, label, art, price] of d.items) {
    const chosen = daily.chosen.includes(id),
      thing = routine ? things[id] : label,
      ask = routine ? (chosen ? "Undo: " : "") : chosen ? "Remove " : "Choose ",
      b = skillCard(ask + label, art, () =>
        hands.enabled ? skillAct(chosen ? "remove" : "pick", id) : act(chosen ? "remove" : "select", id)
      );
    b.classList.add("daily-object");
    b.dataset.sceneSlot = id;
    if (hands.enabled) {
      b.setAttribute("aria-label", "Scene: " + (chosen ? "Retrieve " : "Pick up ") + thing);
      b.lastChild.textContent = (chosen ? "Retrieve " : "Pick up ") + thing;
    }
    b.setAttribute("aria-pressed", String(chosen));
    b.disabled = daily.stage !== "choosing" || (hands.enabled && !!hands.held);
    if (price) b.append(document.createTextNode(" "), el("small", "$" + price));
    scene.append(b);
  }
  const destination = el("div", undefined, "daily-destination");
  destination.dataset.sceneSlot = "destination";
  destination.append(dailyArt.art(d.art), el("h3", d.destination));
  const selected = el("div", undefined, "daily-selected");
  for (const id of daily.chosen) {
    const item = d.items.find(i => i[0] === id);
    selected.append(dailyArt.art(item[2]));
  }
  destination.append(
    selected,
    el(
      "p",
      daily.chosen.length
        ? d.items
            .filter(i => daily.chosen.includes(i[0]))
            .map(i => i[1])
            .join(", ")
        : "Empty"
    )
  );
  if (d.id === "shopping") destination.append(el("p", "Practice money: $" + (10 - dailyKit.cost(daily)) + " remaining"));
  scene.append(destination);
  skillRoom.mount(scene, "daily", daily.id);
  p.append(scene);
  renderHands(p, "daily", daily);
  renderFollowup(p, daily);
  renderSkillHelper(p, "daily", daily);
  const actions = el("div", undefined, "actions");
  const next = button(dailyKit.actionLabel(daily), () => act("continue"), "primary");
  next.disabled = daily.stage === "done" || !!hands.held;
  visualKit.decorate(next, "▶");
  actions.append(
    next,
    button("Change plan", () => act("back")),
    button("Ask " + d.person + " for help", () => act("help")),
    button("Take a break", () => act("pause")),
    button("Start over", () => act("reset")),
    button("End practice", () => {
      home();
      focusTitle();
    })
  );
  p.append(actions);
  if (daily.stage === "done" && !reduceMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    destination.animate?.([{ transform: "scale(.98)" }, { transform: "scale(1)" }], { duration: 180 });
  p.append(guidance("This is fictional practice. You can choose, change, observe or stop. No real money, travel or equipment is used."));
}
/** Ends the talk about the activity. */
function clearSkillHelper() {
  helper = null;
  helperMethod = "choice";
  helperTokens = [];
  helperText = "";
  helperWords = [];
  helperGroup = "all";
}
/** Gets the hands-on controls ready for this activity, or brings back the ones that were in use. */
function prepareHands(kind, s) {
  if (!hands || hands.kind !== kind || hands.id !== s.id) {
    const cached = skillReturn && skillCache["hands-" + kind + "-" + s.id];
    hands = cached || { ...skillPlay.initial(kind, s.id), enabled: skillReturn && document.body.classList.contains("game-view") };
  }
}
// Commit the domain action before rendering, narration, sound or disposable animation.
function skillAct(type, id) {
  const s = mode === "kitchen" ? kitchen : daily,
    was = hands.held,
    result = skillPlay.operate(hands, s, { type, id }),
    plan = skillRoom.transfer(hands.kind, s.id, type, was, result.hands.held, result.accepted);
  const locate = slot =>
    slot === "inventory"
      ? screen.querySelector(".hands-inventory")
      : Array.from(screen.querySelectorAll("[data-scene-slot]")).find(n => n.dataset.sceneSlot === slot);
  const origin = plan ? locate(plan.from)?.getBoundingClientRect() : null;
  hands = result.hands;
  if (mode === "kitchen") kitchen = result.activity;
  else daily = result.activity;
  clearSkillHelper();
  render();
  focusTitle();
  announce(result.notice);
  if (document.getElementById("audio-auto").checked) practiceAudio.readAuthored(result.notice);
  if (result.accepted && ["pick", "place", "remove", "return"].includes(type)) {
    globalThis.skillSound?.play(type);
    skillRoom.animate(
      plan,
      origin,
      plan && locate(plan.to),
      dailyArt.art,
      reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }
}
/** The hands-on way to do a step: pick something up, then use it. */
function renderHands(p, kind, s) {
  const d = skillPlay.definition(kind, s.id),
    box = el("section", undefined, "hands-panel");
  box.setAttribute("aria-label", "Hands-on scene controls");
  const toggle = button(hands.enabled ? "Use quick selection" : "Use hands-on mode", () => skillAct("toggle"));
  toggle.setAttribute("aria-pressed", String(hands.enabled));
  box.append(toggle);
  if (!hands.enabled) {
    const play = button(
      "Play with pictures and audio",
      () => {
        document.body.classList.add("picture-view");
        document.getElementById("picture-view").setAttribute("aria-pressed", "true");
        document.getElementById("audio-auto").checked = true;
        globalThis.practiceAudio?.showListen();
        skillAct("toggle");
      },
      "primary"
    );
    visualKit.decorate(play, "🔊");
    box.append(play);
  }
  if (hands.enabled) {
    const item = d.items.find(i => i.id === hands.held),
      inv = el("div", undefined, "hands-inventory");
    if (item) inv.append(dailyArt.art(item.art));
    inv.append(el("p", item ? "Carrying: " + item.label : "Hands empty"));
    box.append(inv);
    const guide = button("Hear next step", () => practiceAudio.readAuthored(skillRoom.instruction(kind, s, hands)));
    guide.dataset.explicitAudio = "true";
    visualKit.decorate(guide, "🔊");
    box.append(guide);
    // Explicit inventory narration describes only authored objects, never private draft text.
    const review = button("Hear scene contents", () => practiceAudio.readAuthored(skillPlay.review(hands, s)));
    review.dataset.explicitAudio = "true";
    visualKit.decorate(review, "🔊");
    box.append(review);
    const row = el("div", undefined, "actions");
    const place = button("Place in " + d.destination, () => skillAct("place"), "primary scene-destination-action");
    place.disabled = !item;
    visualKit.decorate(place, "📥");
    const target = p.querySelector(".kitchen-plate,.daily-destination");
    if (target) {
      target.classList.toggle("ready-to-receive", !!item);
      target.append(place);
    } else row.append(place);
    const back = button("Return carried object", () => skillAct("return"));
    back.disabled = !item;
    row.append(back);
    box.append(row);
  }
  p.append(box);
}
/** A person to talk to about the activity. Answers can be picked, written or made with pictures. */
function renderSkillHelper(p, kind, s) {
  const d = skillPlay.definition(kind, s.id),
    section = el("section", undefined, "skill-helper");
  section.setAttribute("aria-label", "Activity conversation");
  if (!helper) {
    const b = button(
      "Talk with " + d.person,
      () => {
        clearSkillHelper();
        helper = skillPlay.conversation(kind, s.id);
        render();
        focusTitle();
        if (document.getElementById("audio-auto").checked)
          practiceAudio.readAuthored(helper.reply, { character: helper.person, tone: characterKit.tone(helper) });
      },
      "primary"
    );
    visualKit.decorate(b, "💬");
    b.classList.add("avatar-partner-launch");
    b.prepend(characterIllustration(d.person, "listening"));
    section.append(b);
    p.append(section);
    return;
  }
  const scene = el("div", undefined, "life-scene avatar-conversation");
  const replay = () => practiceAudio.readAuthored(helper.reply, { character: helper.person, tone: characterKit.tone(helper) });
  const art = characterStage(d.person, helper.pose || "listening", kind === "kitchen" ? "kitchen" : s.id, replay);
  const talk = el("div", undefined, "skill-dialog");
  talk.dataset.speechTone = characterKit.tone(helper);
  talk.append(el("h3", d.person), el("p", helper.reply, "skill-helper-reply"));
  const hear = button("Hear activity partner", replay);
  hear.dataset.explicitAudio = "true";
  visualKit.decorate(hear, "🔊");
  talk.append(hear);
  if (dialogueBank.lookup(helper.reply, { authored: true, character: helper.person })) {
    const b = button(
      "Play recorded dialogue",
      () => practiceAudio.readRecording(helper.reply, { character: helper.person, tone: characterKit.tone(helper) }),
      "recorded-dialogue-control"
    );
    b.dataset.explicitAudio = "true";
    talk.append(b);
  }
  scene.append(art, talk);
  section.append(
    scene,
    button("Close activity conversation", () => {
      clearSkillHelper();
      render();
      focusTitle();
    })
  );
  /** Sends what the person said and shows the answer. */
  function send(value, method, preserveDraft = false) {
    try {
      helper = skillPlay.reply(helper, s, value, method);
      if (!preserveDraft) {
        helperTokens = [];
        helperText = "";
      }
      render();
      focusTitle();
      announce(helper.reply);
      if (!helper.paused && document.getElementById("audio-auto").checked)
        practiceAudio.readAuthored(helper.reply, { character: helper.person, tone: characterKit.tone(helper) });
    } catch (e) {
      announce(e.message);
    }
  }
  if (helper.paused) {
    section.append(
      button("Resume activity conversation", () => {
        helper = skillPlay.resume(helper);
        render();
        focusTitle();
      })
    );
    p.append(section);
    return;
  }
  const modes = el("div", undefined, "actions communication-modes");
  for (const [id, label] of [
    ["choice", "Choose an activity reply"],
    ["text", "Write an activity reply"],
    ["aac", "Build an activity AAC sentence"]
  ]) {
    const b = button(label, () => {
      helperMethod = id;
      render();
      focusTitle();
    });
    visualKit.decorate(b, visualKit.icon(id));
    b.setAttribute("aria-pressed", String(helperMethod === id));
    modes.append(b);
  }
  if (helperMethod === "choice") {
    skillPlay.choices.forEach((choice, i) => {
      const row = el("div", undefined, "spoken-choice"),
        hear = button("Hear activity choice " + (i + 1), () => practiceAudio.readAuthored(choice), "choice-audio");
      hear.setAttribute("aria-label", "Hear activity choice " + (i + 1));
      hear.textContent = "🔊";
      hear.dataset.explicitAudio = "true";
      row.append(
        hear,
        button(choice, () => send(choice, "choice"), "choice-response")
      );
      section.append(row);
    });
  }
  section.append(
    modes,
    characterRepairControls(
      value => send(value, "text", true),
      () => practiceAudio.readAuthored(helper.reply, { character: helper.person, tone: "clear" })
    )
  );
  if (helperMethod === "text") {
    const label = el("label", "Activity reply");
    label.htmlFor = "skill-text";
    const input = el("textarea");
    input.id = "skill-text";
    input.maxLength = 600;
    input.value = helperText;
    const submit = button("Send activity reply", () => send(helperText, "text"), "primary");
    submit.disabled = !helperText.trim();
    input.addEventListener("input", () => {
      helperText = input.value;
      submit.disabled = !helperText.trim();
    });
    section.append(label, input, submit);
  }
  if (helperMethod === "aac") {
    const groups = el("div", undefined, "actions");
    for (const [id, label] of [
      ["all", "All activity words"],
      ["context", "Activity words"],
      ["repair", "Activity communication repair"],
      ["custom", "My activity words"]
    ]) {
      const b = button(label, () => {
        helperGroup = id;
        render();
        focusTitle();
      });
      b.setAttribute("aria-pressed", String(helperGroup === id));
      groups.append(b);
    }
    section.append(groups);
    const message = el("p", helperTokens.join(" ") || "Your message is empty.", "message");
    message.setAttribute("aria-live", "polite");
    section.append(message);
    const board = el("div", undefined, "board symbol-board"),
      submit = button("Communicate activity AAC sentence", () => send(helperTokens.join(" "), "aac"), "primary"),
      speak = button("Speak activity sentence", () => practiceAudio.readText(helperTokens.join(" "))),
      undo = button("Undo activity word", () => {
        helperTokens = helperTokens.slice(0, -1);
        sync();
      }),
      clear = button("Clear activity sentence", () => {
        helperTokens = [];
        sync();
      });
    speak.dataset.explicitAudio = "true";
    function sync() {
      message.textContent = helperTokens.join(" ") || "Your message is empty.";
      practiceUI.syncMessage(helperTokens, helperTokens.join(" "), { undo, send: submit, speak });
    }
    for (const [word, symbol] of helperGroup === "context"
      ? skillPlay.vocabulary(kind, s.id, s)
      : helperGroup === "repair"
        ? characterKit.vocabulary()
        : activityKit.board(helperGroup, helperWords)) {
      const b = button(word, () => {
        if (helperTokens.length < 24) {
          helperTokens = [...helperTokens, word];
          sync();
        }
      });
      const item = d.items.find(i => i.label === word),
        icon = item && dailyArt.ids.includes(item.art) ? dailyArt.art(item.art) : el("span", symbol, "board-symbol");
      icon.setAttribute("aria-hidden", "true");
      b.prepend(icon);
      b.dataset.scan = "true";
      board.append(b);
    }
    for (const b of [undo, clear, speak, submit]) b.dataset.scan = "true";
    section.append(board, undo, clear, speak, submit);
    const scan = el("div", undefined, "actions");
    scan.append(...manualScanControls(section));
    section.append(scan);
    sync();
    const label = el("label", "Add activity word");
    label.htmlFor = "skill-word";
    const input = el("input");
    input.id = "skill-word";
    input.maxLength = 40;
    section.append(
      label,
      input,
      button("Add activity word", () => {
        try {
          helperWords = activityKit.addCustom(helperWords, input.value);
          render();
          focusTitle();
        } catch (e) {
          announce(e.message);
        }
      })
    );
  }
  p.append(section);
}
