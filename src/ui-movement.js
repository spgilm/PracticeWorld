/** ui-movement.js — Move my way: your character shows each move (roadmap item 146). Nothing counts or times you. */
function openMovement() {
  const V = movement,
    dialog = dayWorkspace.open("Move my way"),
    page = el("div");
  dialog.classList.add("lessons", "movement");
  dialog.append(page);
  const still = reduceMotion || matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("reduce-motion");
  let how = "stand",
    mood = "slow",
    music = false,
    timer = 0;
  /** The person in a movement pose, standing or in their chair. */
  function figure(frame) {
    const person = characterIllustration("Player", "listening", undefined, undefined, frame.arms),
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      chair = /chair/.test(person.dataset.mobility || "");
    setExpression(person, "happy");
    svg.setAttribute("viewBox", how === "sit" && !chair ? "-150 -110 540 470" : "-150 -110 540 800");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("move-figure");
    // Seated: only the upper body, with the back of a chair behind it. Someone who uses a wheelchair is always shown in theirs.
    svg.innerHTML =
      (how === "sit" && !chair
        ? '<rect x="34" y="150" width="172" height="230" rx="22" fill="#8a5a3c"/><rect x="48" y="166" width="144" height="200" rx="14" fill="#a97149"/>'
        : "") +
      '<g transform="translate(' +
      (how === "sit" ? 0 : frame.step) +
      " " +
      (how === "sit" ? 0 : frame.dip) +
      ") rotate(" +
      frame.lean +
      " 120 " +
      (how === "sit" ? 340 : 640) +
      ')">' +
      person.innerHTML +
      "</g>" +
      (how === "sit" && !chair ? '<rect x="-150" y="344" width="540" height="30" fill="#c9d9e6"/>' : "");
    svg.querySelectorAll(".avatar-mouth-open").forEach(n => n.remove());
    return svg;
  }
  /** Stops the moving pictures and the music. */
  const quiet = () => {
    clearInterval(timer);
    timer = 0;
    songPlayer.stop();
  };
  /** Choose how to move: standing or seated, and what feels right, then start. Stopping any time is fine. */
  function choose() {
    quiet();
    const go = button("Start", () => play(V.plan(mood, Math.floor(Math.random() * 8)), 0), "vs-primary"),
      all = el("div", undefined, "move-list");
    // A button for each move, to play it alone.
    for (const m of V.moves) all.append(button(m.name, () => play([m], 0)));
    /** Standing or seated, remembered for the moves. */
    page.replaceChildren(
      el("p", "Move as much or as little as you like. If something hurts, stop. You can stop at any time."),
      pageChoices(
        "How will you move?",
        [
          ["stand", "Standing"],
          ["sit", "Seated"]
        ],
        how,
        k => {
          how = k;
        }
      ),
      pageChoices(
        "What feels right?",
        [
          ["slow", "Slow and easy"],
          ["lively", "Lively"]
        ],
        mood,
        k => {
          mood = k;
        }
      ),
      (() => {
        const l = el("label", "Play music", "move-music"),
          box = el("input");
        box.type = "checkbox";
        box.checked = music;
        /** Remembers whether music plays with the moves. */
        box.onchange = () => {
          music = box.checked;
        };
        l.prepend(box);
        return l;
      })(),
      go,
      el("h3", "Or pick one move"),
      all
    );
  }
  /** One move: two poses taking turns (or side by side when moving pictures are off), what to do, and back, next or done. */
  function play(moves, at) {
    quiet();
    const m = moves[at],
      h = el("h3", m.name),
      stage = el("div", undefined, "move-stage"),
      nav = el("div", undefined, "day-actions"),
      say = how === "sit" ? m.seated : m.say;
    h.tabIndex = -1;
    if (still) {
      stage.classList.add("is-still");
      stage.append(...m.frames.map(figure));
    } else {
      let i = 0;
      /** Switches between the two pictures of the move. */
      const draw = () => {
        stage.replaceChildren(figure(m.frames[i]));
        i = 1 - i;
      };
      draw();
      timer = setInterval(() => (stage.isConnected ? draw() : quiet()), m.mood === "slow" ? 2600 : 1100);
    }
    if (at) nav.append(button("Back", () => play(moves, at - 1)));
    nav.append(
      at < moves.length - 1
        ? button("Next move", () => play(moves, at + 1), "vs-primary")
        : button(
            "That’s enough for today",
            /** Ends the moves and asks how the body feels. */
            () => {
              choose();
              announce("Nice. How does your body feel now?");
            },
            "vs-primary"
          ),
      /** Ends the moves and goes back to the first button. */
      button("Stop", () => {
        choose();
        page.querySelector("button").focus();
      })
    );
    if (!still)
      /** Hold still stops the pictures; Keep moving starts them again. */
      nav.append(
        (() => {
          /** Hold still stops the pictures; pressing again starts them. */
          const b = button("Hold still", () => {
            if (timer) {
              clearInterval(timer);
              timer = 0;
              b.textContent = "Keep moving";
            } else play(moves, at);
          });
          return b;
        })()
      );
    page.replaceChildren(
      h,
      stage,
      el("p", say, "move-say"),
      authoredLineButton("Read aloud", () => say),
      nav,
      ...(moves.length > 1 ? [el("p", "Move " + (at + 1) + " of " + moves.length, "vs-note")] : [])
    );
    if (music) {
      const song = { ...musicMaker.idea(at + 3), mood: mood === "slow" ? "calm" : "happy" };
      songPlayer.start(
        () => song,
        () => {}
      );
    }
    h.focus();
  }
  dialog.addEventListener("close", quiet, { once: true });
  addEventListener("practice-speech-end", () => songPlayer.stop(), { once: true });
  choose();
}
