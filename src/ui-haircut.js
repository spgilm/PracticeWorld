/** ui-haircut.js — A haircut my way with the player's own character, touch targets and keyboard choices. */
/** @param {number} [round] Which situation to open with, from 0. */
function openHaircut(round) {
  "use strict";
  const trip = haircutTrip,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("A haircut my way", "haircut");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    /** Opens the story about not liking a haircut, once the stories are loaded. */
    story = button("I don't like how it looks", () =>
      /** Closes this practice and opens the story. */
      practiceDoors.bring("stories", () => {
        dialog.close();
        openSkillsPractice("skill-salon-dislike");
      })
    );
  story.dataset.scan = "true";
  const unavailable = el("p", "Sound unavailable. The clippers make a low buzz.");
  unavailable.setAttribute("role", "status");
  unavailable.hidden = true;
  side.append(title, unavailable);

  // A picture of a hand can give the same stop signal while both hands stay on a walker.
  const useCard = characterGestureHands() === "none";
  let state = trip.start(round),
    began = false;
  const tap = (id, name, tag, x, w, y = 128) => ({ id, name, tag, x, w, y, h: 428 - y, ty: 388 });
  const person = hobbyPlay.person,
    ink = "#1b2150",
    white = "#fffef7",
    gold = "#ffd061",
    teal = "#08695f";
  const rect = (x, y, w, h, c, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  /** Bold centered words at x, y. */
  const text = (x, y, t, s = 32, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const at = (x, y, art, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  /** The same signal is available with scissors and comb. Point directly to either sample in the mirror. */
  function planTargets() {
    const row = hobbyPlay.answerRow,
      leave = ["leave", "No cut", "Finish without a cut"],
      change = ["change", "Change", "Pick a different length"],
      card = ["card", "Card", "Show the stop card"],
      word = ["word", "Stop", "Say stop"],
      signal = state.signal === "card" ? card : word,
      start = ["cut", "Start", "Start with the scissors"],
      check = ["check", "Mirror", "Stop and see the mirror"],
      finish = ["finish", "Finish", "Finish here"],
      adjust = ["adjust", "Shorter", "Ask for a little more off the sides"];
    switch (state.step) {
      case "length":
        return [
          tap("leave", leave[2], leave[1], 4, 183, 255),
          tap("ears", "Sides to my ears", "Ears", 192, 177, 100),
          tap("chin", "Sides to my chin", "Chin", 374, 188, 100)
        ];
      case "top":
        return row([["keep", "Leave it", "Leave the top alone"], ["trim", "Trim", "Trim the top a little"], change]);
      case "signal":
        return row([["card", "Card", "Agree on the stop card"], ["word", "Say stop", "Agree to say stop"], change]);
      case "cape":
        return row([["loose", "Loosen", "Loosen the cape"], ["off", "Take off", "Take off the cape"], leave]);
      case "ready":
        return row([signal, start, leave]);
      case "rest":
        return row([start, leave]);
      case "cut":
        return row([["comb", "Comb", "Yes, use the comb"], check]);
      case "comb":
        return row([signal, check]);
      case "stopped":
        return row([check, finish]);
      case "check":
        return row([["alone", "Alone", "Look in the mirror alone"], adjust, finish]);
      case "alone":
        return row([adjust, finish]);
    }
  }
  /** Every way to communicate and both ways to finish have the same size of control. */
  function targets(last) {
    if (state.plan && state.step !== "done") return planTargets();
    switch (state.step) {
      case "style":
        return [
          tap("say", "Tell Tomas what I want", "Say it", 8, 188, 208),
          tap("photo", "Show Tomas a picture", "Picture", 210, 230, 122),
          tap("little", "Just a little off", "A little", 473, 239, 214)
        ];
      case "tools":
        return [
          tap("yes", "Yes, use the clippers", "Yes", 9, 155, 222),
          tap("scissors", "Scissors only", "Scissors", 177, 227, 152),
          tap("hear", "Let me hear the clippers first", "Hear buzz", 412, 300, 149)
        ];
      case "ear":
        return [
          tap("stop", "Say stop", "Stop", 9, 165, 208),
          tap("hand", useCard ? "Show the stop card" : "Raise my hand", useCard ? "Card" : "My hand", 195, 250, 228),
          tap("still", "Hold still", "Hold still", 457, 255, 227)
        ];
      case "pause":
        return [
          tap("rest", "Take a break", "Break", 8, 186, 226),
          tap("headphones", "Use my headphones", "Headphones", 206, 307, 231),
          tap("more", "Keep going", "Go on", 530, 177, 238)
        ];
      case "short":
        return [tap("say", "Tell him it’s too short", "Say so", 44, 264, 154), tap("fine", "Say it’s fine", "It’s fine", 392, 280, 167)];
      case "finish":
        return [tap("even", "Even it out", "Even it out", 28, 317, 160), tap("stop", "Stop here", "Stop here", 375, 315, 160)];
      case "done":
        if (state.round === 2)
          return hobbyPlay.answerRow([
            ["next", "Again", "Start again"],
            ["mirror", "Mirror", "Plan another visit in the mirror"]
          ]);
        return [tap("next", last ? "Start again" : "Next round", last ? "Again" : "Next", 254, 212, 271)];
    }
  }
  const room =
    sceneWithPeople("salon", "my-hair", [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, placeArt.front("salon"), 0);
  const bubble = hobbyPlay.bubble;
  const scissors =
    '<g stroke-linecap="round" fill="none"><path d="M-36 34L55 -65M36 34L-55 -65" stroke="#2d3468" stroke-width="19"/><path d="M-36 34L55 -65M36 34L-55 -65" stroke="#92d5e8" stroke-width="9"/><g stroke="#057163" stroke-width="14"><circle cx="-48" cy="47" r="22"/><circle cx="48" cy="47" r="22"/></g><circle cy="-7" r="8" fill="#2f366a"/></g>';
  const clippers =
    rect(-44, -58, 88, 130, ink, 26) +
    rect(-31, -44, 62, 77, teal, 15) +
    rect(-19, -24, 38, 23, gold, 9) +
    rect(-57, -63, 114, 20, ink, 6) +
    Array.from({ length: 8 }, (_, i) => rect(i * 14 - 54, -80, 10, 22, ink, 3)).join("") +
    '<path d="M-66 -18q-22 20 0 39M66 -18q22 20 0 39M-86 -34q-34 36 0 70M86 -34q34 36 0 70" fill="none" stroke="#8e4504" stroke-width="8" stroke-linecap="round"/>';
  const cardBuzz = rect(390, 91, 143, 61, teal, 20) + text(462, 134, "Bzz", 38, white);
  const phones =
    '<path d="M-66 18V-3A66 66 0 0 1 66 -3V18" stroke="#373f77" stroke-width="18" fill="none"/>' +
    [-54, 54]
      .map(x => rect(x - 28, -17, 56, 90, ink, 23) + rect(x - 21, -10, 42, 76, "#08777b", 14) + rect(x - 8, 7, 16, 42, gold, 7))
      .join("");
  const pause = rect(-63, -63, 126, 126, teal, 28) + rect(-35, -39, 24, 78, white) + rect(12, -39, 24, 78, white);
  const hand =
    '<path d="M-28 71Q-40 43 -75 5Q-82 -14 -67 -14L-37 5V-51Q-27 -78 -14 -51V-8V-72Q-1 -94 9 -72V-8V-59Q23 -78 32 -58V-6V-38Q46 -56 54 -38V16Q54 53 34 70Z" stroke="#1b2150" fill="#ffcf7a" stroke-width="7" stroke-linejoin="round"/>';
  const samplePicture =
    rect(-78, -96, 156, 192, ink, 14) +
    rect(-72, -90, 144, 180, white, 11) +
    rect(-61, -79, 122, 140, "#c6f3f3") +
    '<path d="M-46 61Q-43 23 0 23Q43 23 46 61" fill="#066c8c"/><ellipse cy="-10" rx="38" ry="43" fill="#b98157"/><path d="M-42 -9Q-56 -61 -5 -64Q48 -68 42 -3Q16 -8 2 -42Q-4 -16 -42 -9" fill="#502d1d"/><path d="M-15 -5v6M15 -5v6M-7 13q7 5 14 0" stroke="#321f24" stroke-width="5" stroke-linecap="round" fill="none"/>';
  /** A framed example picture to show the stylist, at x, y. */
  const example = (art, x = 484, y = 253, s = 0.82) =>
    at(x, y, rect(-106, -103, 212, 206, ink, 24) + rect(-99, -96, 198, 192, white, 20) + art, s);
  /** What the feet rest on in a salon chair. */
  const footrest = x =>
    rect(x - 7, 292, 14, 42, "#89a5c3", 2) + rect(x - 38, 287, 76, 11, "#4a6689", 5) + rect(x - 40, 329, 80, 12, "#363e73", 6);
  const spoken = (line, w) => (state.step === "tools" ? bubble(line, 535 - w, 7, w, 614, 97) : bubble(line, 489 - w, 8, w, 510, 94));
  /** A sample in the mirror, seen from behind. The sides, top and optional extra trim change independently. */
  function mirror(length, top, adjust = false) {
    const side = (length === "chin" ? 61 : 8) - (adjust ? 14 : 0),
      crown = top === "trim" ? -65 : -86;
    return (
      rect(-94, -119, 188, 238, ink, 40) +
      rect(-87, -112, 174, 224, "#c6f3f3", 35) +
      '<path d="M-70 94Q0 38 70 94" fill="#066c8c"/>' +
      rect(-22, 29, 44, 48, "#b98157", 9) +
      rect(-43, -42, 86, 94, "#b98157", 39) +
      rect(-54, -11, 108, 26, "#b98157", 11) +
      `<path d="M-57 ${side}V-29Q-57 ${crown} 0 ${crown}Q57 ${crown} 57 -29V${side}Q0 ${side + 10} -57 ${side}" fill="#502d1d"/>
      <path d="M-29 -39L-31 ${side - 12}M3 -46V${side - 7}M31 -36L32 ${side - 11}" stroke="#a36b4b" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M-78 ${side}h18m120 0h18" stroke="#08695f" stroke-width="9"/>`
    );
  }
  const cape = '<path d="M-39 -77Q0 -24 39 -77L86 60Q0 94 -86 60Z" stroke="#1b2150" stroke-width="8" fill="#3060b4"/>';
  const comb = rect(-72, -32, 144, 22, teal) + Array.from({ length: 10 }, (_, i) => rect(i * 15 - 72, -18, 9, 60, teal, 4)).join("");
  /** The cape and tools are separate props so the player’s body and aids always stay visible. */
  function planScene(base) {
    const { step, length, top, signal, ending } = state,
      sample = mirror(length, top, ending === "adjust");
    const sign =
      signal === "card"
        ? example(hand, 259, 85, 0.48)
        : step === "ready" || step === "comb"
          ? rect(191, 34, 145, 64, teal, 12) + text(263, 78, "Stop", 36, white)
          : bubble("Stop", 178, 8, 140, 146, 111);
    if (step === "length") return base + at(277, 219, mirror("ears"), 0.86) + at(464, 219, mirror("chin"), 0.86);
    if (step === "cape") return base + spoken("I’ll wait.", 211) + example(cape, 345, 225, 0.96);
    if (step === "ready" || step === "comb") return base + sign + example(step === "comb" ? comb : scissors, 356, 240, 0.84);
    if (step === "stopped" || step === "rest") return base + sign + example(pause, 356, 240, 0.81);
    if (step === "alone") return base + at(420, 183, sample, 1.4);
    if (state.privateCheck && ending === "finish") return base + at(420, 183, sample, 1.4);
    if (ending === "uncut") return base + spoken("No cut.", 174) + example(pause, 339, 230, 0.87);
    const prompt =
      step === "top"
        ? length === "ears"
          ? "To your ears?"
          : "To your chin?"
        : step === "signal"
          ? "How to stop?"
          : step === "cut"
            ? "Comb?"
            : step === "check"
              ? "A moment?"
              : "All done.";
    return base + spoken(prompt, 327) + at(343, 221, sample, 1.03);
  }
  /** Tomas keeps his walker. The player keeps their own hair and any mobility aid, even at the end. */
  function scene() {
    const { step, signal, ending, fine } = state;
    const chair = hobbyPlay.playerWheels();
    // The seated crop would hide the lower part of a walker, crutches or a guide dog behind the controls.
    const standing =
      hobbyPlay.playerHas("guide-dog") || ["walker", "crutches"].includes(avatarKit.sanitize(globalThis.practiceAvatarProfile)?.mobility);
    const sitting = chair || (!standing && (step !== "done" || !["rest", "stop"].includes(ending)));
    const player = person(
      "Player",
      step === "tools" ? 91 : 119,
      chair || !sitting ? 337 : 291,
      sitting ? 312 : 249,
      sitting,
      signal === "hand" && step === "pause" ? "stop" : undefined
    );
    // He reaches for the ear with one hand and keeps the other on his walker. After Stop or a raised hand he is back across the room.
    const tomas =
      step === "ear"
        ? person("Tomas", 243, chair ? 346 : 313, 254, false, "point|rest")
        : person("Tomas", ["tools", "length"].includes(step) ? 622 : 551, 337, 254);
    const base =
      room +
      (step === "alone" || (state.privateCheck && ending === "finish") ? "" : tomas) +
      (sitting && !chair ? footrest(step === "tools" ? 91 : 119) : "") +
      player;
    if (state.plan) return planScene(base);
    if (step === "style") return base + spoken("What style?", 273) + at(325, 224, samplePicture, 1.17);
    if (step === "tools")
      return (
        base + spoken("Clippers?", 239) + example(scissors, 274, 240, 0.79) + example(clippers, 461, 240, 0.78) + (sampled ? cardBuzz : "")
      );
    if (step === "ear") return base + example(hand, 376, 247, 0.72) + bubble("Stop!", 14, 5, 168, 119, chair ? 116 : 84);
    if (step === "pause")
      return base + spoken("A break?", 216) + example(phones, 351, 245, 0.91) + (signal === "card" ? example(hand, 205, 78, 0.56) : "");
    if (step === "short") return base + bubble("Too short.", 197, 6, 262, 128, 120) + example(scissors, 328, 242, 0.82);
    if (step === "finish")
      return base + spoken(fine ? "Are you sure?" : "Even it out?", fine ? 304 : 271) + example(scissors, 317, 242, 0.85);
    const item = { yes: clippers, scissors, rest: pause, headphones: phones, more: scissors, even: scissors, stop: hand }[ending];
    const reply = {
      yes: "Clippers.",
      scissors: "Only scissors.",
      rest: "Take your time.",
      headphones: "I’ll wait.",
      more: "OK.",
      even: "I’ll even it.",
      stop: "We’ll stop."
    }[ending];
    const worn = ending === "headphones" ? at(119, chair ? 146 : standing ? 120 : 104, phones, standing && !chair ? 0.42 : 0.5) : "";
    return base + worn + spoken(reply, ending === "scissors" || ending === "rest" ? 347 : 269) + example(item, 320, 235, 1);
  }

  // Cancel both a playing sample and a request that is still waiting for the device.
  let preview,
    sampled = false;
  /** Stops the clippers sound, and any wait for it, and hides the note that it can't play. */
  function stopSample() {
    preview?.abort();
    preview = undefined;
    unavailable.hidden = true;
    sampled = false;
  }
  dialog.addEventListener("close", stopSample, { once: true });
  dialog.addEventListener(
    "click",
    /** Choosing something else in the scene stops the sound first. */
    event => {
      if (preview && event.target.closest(".trip-request,.trip-row button")) stopSample();
    },
    true
  );
  /** Keep the spoken step, request card and picture together when switching rounds. */
  function show() {
    const v = trip.view(state);
    title.textContent = state.round + 1 + " of " + trip.rounds.length + " · " + trip.rounds[state.round];
    if (state.round === 2 && state.step === "done") side.append(story);
    else story.remove();
    draw(title.textContent + ". " + v.words, scene(), targets(v.last), v.message);
    if (!sampled) tell(v.words);
  }
  /** Opening a round or reading a request is not a choice in the scene. */
  function act(id) {
    stopSample();
    const next = trip.choose(state, id, useCard);
    if (next.preview) {
      sampled = true;
      show();
      /** Says the sound can't play on this device. */
      const blocked = () => {
        unavailable.hidden = false;
      };
      if (!globalThis.soundFx || !globalThis.AbortController) return blocked();
      globalThis.practiceAudio?.stop?.();
      const sample = (preview = new AbortController());
      if (!soundFx.play("clippers", { asked: true, signal: sample.signal, blocked })) blocked();
      // Say it after the sound, so a voice doesn't talk over the buzz.
      setTimeout(() => {
        if (preview === sample && !sample.signal.aborted && dialog.open) tell(next.heard);
      }, 900);
      return;
    }
    if (next.note) return tell(next.note);
    if (!began) hobbyPlay.played("haircut");
    began = true;
    state = next.state;
    show();
  }
  /** Choosing a round in the list stops the sound and restarts the practice at that round. */
  hobbyPlay.pickRound(keys, trip.rounds, round => {
    stopSample();
    state = trip.start(round);
    show();
  });
  show();
}
