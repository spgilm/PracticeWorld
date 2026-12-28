/** ui-pet-school.js — Pet school: pick a pet, teach four things, then go to the park (roadmap item 180). */
function openPetSchool() {
  const S = petSchool,
    dialog = dayWorkspace.open("Pet school"),
    page = el("div"),
    NS = "http://www.w3.org/2000/svg";
  dialog.classList.add("lessons", "pet-school");
  dialog.append(page);
  /** A heading that can take the focus. */
  const title = t => {
    const h = el("h3", t);
    h.tabIndex = -1;
    return h;
  };
  let all = S.load(localStorage),
    kind = petCare.load().kind;
  /** The pet's picture for kind `k` doing `p`, as an SVG. */
  const art = (k, p, cls = "pet-stage") => {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "-120 -110 240 170");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("class", cls);
    s.innerHTML =
      '<ellipse cx="0" cy="42" rx="112" ry="16" fill="#cfe6d3"/><g transform="scale(1.15)">' +
      S.pose(sleep => petCare.art(k, "older", sleep), p, ["dog", "cat", "rabbit"].includes(k)) +
      "</g>";
    return s;
  };
  const pets = [
    ["dog", "Dog"],
    ["cat", "Cat"],
    ["rabbit", "Rabbit"],
    ["bird", "Bird"],
    ["guinea pig", "Guinea pig"],
    ["turtle", "Turtle"]
  ];
  /** Who comes to school: pick a pet. */
  function choose(focus) {
    const h = title("Who comes to school?"),
      grid = el("div", undefined, "pet-choices");
    // A button for each kind of pet.
    for (const [k, n] of pets) {
      /** Chooses this pet, remembers it, and opens its school. */
      const b = button("", () => {
        kind = k;
        petCare.save(petCare.choose(petCare.load(), k));
        school(true);
      });
      b.append(art(k, "sit", "pet-thumb"), el("span", n));
      b.setAttribute("aria-pressed", String(kind === k));
      grid.append(b);
    }
    page.replaceChildren(h, el("p", "Your pet learns at its own pace. Short tries, treats and rest work best."), grid);
    if (focus) h.focus();
  }
  const nameOf = () => "Your " + kind;
  /** What will you teach: the lessons, with the ones the pet already knows marked. */
  function school(focus) {
    const h = title("What will you teach?"),
      list = el("div", undefined, "lesson-choices"),
      n = S.lessons.filter(l => S.knows(all, kind, l.id)).length;
    // A button for each lesson, saying whether the pet knows it or is learning.
    for (const l of S.lessons)
      list.append(
        button(
          l.name + (S.knows(all, kind, l.id) ? " · Knows it" : S.level(all, kind, l.id) ? " · Learning" : ""),
          () => teach(l),
          "lesson-entry"
        )
      );
    page.replaceChildren(
      h,
      art(kind, n === S.lessons.length ? "happy" : "sit"),
      el("p", nameOf() + " knows " + n + " of " + S.lessons.length + " things."),
      list,
      button("Go to the park together", park),
      button("A visit to the vet", () => openVetVisit()),
      button("Pick another pet", () => choose(true))
    );
    if (focus) h.focus();
  }
  /** Teach one lesson: pick a way to teach, rest when the pet is tired, and see how it went. */
  function teach(l) {
    let rested = false;
    const h = title("Teach: " + l.name),
      stage = el("div"),
      say = el("p", undefined, "lesson-feedback"),
      bar = el("p", undefined, "pet-steps"),
      list = el("div", undefined, "lesson-choices"),
      nav = el("div", undefined, "day-actions");
    say.setAttribute("role", "status");
    /** Shows how far the pet has come in this lesson, as paw prints. */
    const steps = () => {
      const at = S.level(all, kind, l.id);
      bar.textContent = "🐾".repeat(at) + "▫️".repeat(S.ENOUGH - at);
      bar.setAttribute("role", "img");
      bar.setAttribute("aria-label", at + " of " + S.ENOUGH + " steps learned");
    };
    // A button for each way to try the lesson.
    for (const t of S.tries)
      list.append(
        button(
          t.label,
          /** Tries one way of teaching and shows how the pet responds. */
          () => {
            const r = S.attempt(all, kind, l.id, t.id, rested, nameOf());
            all = r.all;
            rested = r.rested;
            S.save(localStorage, all);
            say.textContent = r.text;
            stage.replaceChildren(
              art(kind, t.id === "rest" ? "rest" : S.knows(all, kind, l.id) && t.gain ? l.id : t.id === "praise" ? "happy" : "sit")
            );
            steps();
            if (r.learned) {
              say.textContent += " " + nameOf() + " learned “" + l.name + "”!";
              globalThis.practiceEvents?.emit("game-tried", { id: "pet-school" });
              next.className = "vs-primary";
              next.focus();
            }
          },
          "lesson-entry"
        )
      );
    const next = button("Back to school", () => school(true));
    nav.append(next);
    stage.append(art(kind, S.knows(all, kind, l.id) ? l.id : "sit"));
    steps();
    page.replaceChildren(
      h,
      stage,
      bar,
      el("p", "You want " + nameOf().toLowerCase() + " to know “" + l.say + ".” What do you do?", "lesson-prompt"),
      list,
      say,
      nav
    );
    h.focus();
  }
  /** At the park: Bea asks before petting, and the pet practices what it has learned, such as Wait. */
  function park() {
    const h = title("At the park"),
      walks = S.knows(all, kind, "walk"),
      say = el("p", undefined, "lesson-feedback"),
      list = el("div", undefined, "lesson-choices");
    say.setAttribute("role", "status");
    const scene = sceneWithPeople("park", "role-scene", [{ name: "Player", doing: "wave" }, "Bea"]),
      spot = document.createElementNS(NS, "g");
    spot.setAttribute("transform", "translate(210 306) scale(1.05)");
    spot.innerHTML = petCare.art(kind, "older");
    scene.append(spot);
    // A button for each thing to try when someone wants to meet the pet.
    for (const [words, then] of [
      ["Let Bea say hello", "Bea asks first, “Can I pet your " + kind + "?” You say yes. Your " + kind + " likes her."],
      [
        "Practice “Wait”",
        S.knows(all, kind, "wait")
          ? nameOf() + " waits while a bike goes by. Good job, both of you."
          : nameOf() + " looks at the bike, then at you. A treat helps."
      ],
      ["Go home when it gets tired", "You can tell it’s tired. You go home and rest."]
    ])
      list.append(
        button(
          words,
          /** Says what happens. */
          () => {
            say.textContent = then;
          },
          "lesson-entry"
        )
      );
    page.replaceChildren(
      h,
      scene,
      el("p", walks ? nameOf() + " walks next to you the whole way." : nameOf() + " stops to smell everything. That’s fine, too."),
      list,
      say,
      button("Back to school", () => school(true))
    );
    h.focus();
  }
  if (kind && S.lessons[0].does[kind]) school();
  else choose();
}
