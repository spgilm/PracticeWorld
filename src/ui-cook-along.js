/** ui-cook-along.js — Cook a recipe in a kitchen on screen, then make it for real with the picture steps (roadmap item 176). */
function openCookAlong(id) {
  const C = cookAlong,
    dialog = dayWorkspace.open("Cook it on screen"),
    page = el("div");
  dialog.classList.add("lessons", "cook-along");
  dialog.append(page);
  /** What the person wrote about themselves in My tools, read for allergies to warn about in a recipe. */
  const about = (() => {
      try {
        return myToolsKit.restoreTools(localStorage.getItem("practiceworld.mytools.v1")).about;
      } catch {
        return {};
      }
    })(),
    allergies = recipeBook.allergiesFrom(Object.values(about).join(" "));
  /** A heading that can take the focus. */
  const title = t => {
    const h = el("h3", t);
    h.tabIndex = -1;
    return h;
  };
  let timer = null;
  dialog.addEventListener("close", () => clearInterval(timer), { once: true });
  /** What do you want to cook: the recipes by level. */
  function list(focus) {
    const h = title("What do you want to cook?"),
      out = [h];
    // The recipes, grouped by how hard they are.
    for (const [level, label] of Object.entries(recipeBook.levels)) {
      const g = el("div", undefined, "lesson-choices");
      // A button for each recipe at this level.
      for (const r of recipeBook.recipes.filter(x => x.level === level))
        g.append(button(r.pic + " " + r.title, () => cook(r), "lesson-entry"));
      out.push(el("h4", label), g);
    }
    page.replaceChildren(...out);
    if (focus) h.focus();
  }
  /** Cook a recipe one step at a time, tapping to do each step, with allergy warnings first. */
  function cook(r) {
    let s = C.start(r);
    const warn = recipeBook.allergyWarnings(r, allergies),
      h = title(r.title),
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      card = el("div", undefined, "cook-card"),
      what = el("p", undefined, "lesson-prompt"),
      bar = el("div", undefined, "cook-bar"),
      fill = el("span"),
      nav = el("div", undefined, "day-actions"),
      say = el("p", undefined, "vs-note");
    say.setAttribute("role", "status");
    bar.setAttribute("aria-hidden", "true");
    bar.append(fill);
    svg.setAttribute("viewBox", "0 0 720 360");
    svg.setAttribute("class", "cook-scene");
    svg.setAttribute("aria-hidden", "true");
    const act = button(
      "",
      /** Does the step. A wait or cool step counts down first. */
      () => {
        const step = C.now(s);
        if (step.action === "wait" || step.action === "cool") return wait();
        go();
      },
      "vs-primary cook-act"
    );
    /** Skips this step. */
    const skip = button("Skip this step", () => {
        s = C.skip(s);
        draw(true);
      }),
      /** Goes back one step, stopping any wait. */
      back = button("Go back", () => {
        clearInterval(timer);
        s = C.back(s);
        draw(true);
      });
    /** Taps once, and draws again if the step changed. */
    function go() {
      const before = s.at;
      s = C.tap(s);
      draw(s.at !== before);
    }
    /** Waiting is quick here. The words say how long it takes for real. */
    function wait() {
      let n = 3;
      act.disabled = true;
      const need = C.now(s).taps;
      say.textContent = "Waiting… " + n;
      timer = setInterval(
        /** Counts down the wait, then says it is ready. */
        () => {
          n--;
          say.textContent = n > 0 ? "Waiting… " + n : "Ding! It’s ready.";
          if (n <= 0) {
            clearInterval(timer);
            act.disabled = false;
            // Every tap the wait needs, so the step is done.
            for (let i = 0; i < need; i++) s = C.tap(s);
            draw(true);
          }
        },
        document.body.classList.contains("reduce-motion") ? 250 : 900
      );
    }
    /** Draws the kitchen for the current step, or finishes when the last is done. */
    function draw(moved) {
      svg.innerHTML = C.art(s);
      if (C.done(s)) return finish();
      const step = C.now(s),
        item = step.action === "get" ? r.ingredients[s.taps] : null;
      what.textContent = (step.safety ? "🛡️ Safety: " : "") + (item ? "Get the " + item[0].toLowerCase() + "." : step.text + ".");
      act.textContent = item ? item[1] + " " + C.verbs.get : C.verbs[step.action];
      fill.style.width = (s.at / s.plan.steps.length) * 100 + "%";
      card.classList.toggle("is-safety", step.safety);
      skip.hidden = !C.canSkip(s);
      back.disabled = !s.at;
      if (step.taps > 1 && !item) say.textContent = s.taps ? s.taps + " of " + step.taps : step.taps + " taps";
      else if (moved) say.textContent = "Step " + (s.at + 1) + " of " + s.plan.steps.length;
      if (moved) act.focus();
    }
    /** The food is ready: open the recipe card, cook it again, or go back. */
    function finish() {
      const end = title(r.title + " is ready!");
      globalThis.practiceEvents?.emit("game-tried", { id: "cook" });
      const { scene, words } = storySpread(page, end);
      scene.append(svg);
      words.append(
        el("p", r.level === "stove" ? "The stove is off. Good cooking!" : "Good cooking!"),
        button(
          "Make it for real with picture steps",
          /** Closes this and opens the recipe with picture steps. */
          () => {
            dialog.close();
            openRecipes(r.id);
          },
          "vs-primary"
        ),
        button("Cook it again", () => cook(r)),
        button("Pick another recipe", () => list(true))
      );
      end.focus();
    }
    card.append(what, act);
    nav.append(
      back,
      skip,
      authoredLineButton("Read aloud", () => what.textContent.replace("🛡️ ", "")),
      /** Stops any wait and shows the recipes. */
      button("Pick another recipe", () => {
        clearInterval(timer);
        list(true);
      })
    );
    const { scene, words } = storySpread(page, h);
    if (warn.length)
      scene.append(el("p", "Allergy reminder: this recipe has " + warn.join(" and ") + ". Check your real plan.", "place-note"));
    scene.append(svg, bar);
    words.append(card, say, nav);
    draw();
    say.textContent = "Step 1 of " + s.plan.steps.length;
    h.focus();
  }
  const wanted = id && recipeBook.find(id);
  if (wanted) cook(wanted);
  else list();
}
