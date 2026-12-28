"use strict";

/** The scene stays on the current decision while the learner tries an object,
 * rehearses a message or asks to hear one option. No draft is sent or stored. */
function practiceScene(story, state, choose) {
  const id = story.id.slice("practice-".length);
  const [setting, person, prop, icon] = practiceTools.scenes[id];
  const { lines: info, counter: currentCounter, updated } = practiceTools.prop(id, state.node);
  const node = story.nodes[state.node],
    first = state.node === "start";
  const root = el("div", undefined, "situation-room");
  const stage = el("div", undefined, "situation-stage");
  const garden = id === "timetable" && state.node === "shared";
  const backdrop = placeArt.draw(garden ? "park" : setting);
  stage.append(backdrop, characterIllustration("Player", "waiting"), characterIllustration(person, "listening"));
  const quantities = currentCounter?.items.map(() => 0);
  const tools = el("div", undefined, "situation-tools");
  const sheet = el("div", undefined, "situation-sheet");
  sheet.hidden = true;
  const switches = [];
  /** A button that shows or hides a drawing (such as a sheet of information), marked open or closed. */
  function toggle(label, art, draw) {
    /** Opens this sheet (closing any other), or closes it. */
    const control = button(label, () => {
      const open = control.getAttribute("aria-expanded") !== "true";
      stopSpeech();
      // Every sheet button shows closed first.
      for (const b of switches) b.setAttribute("aria-expanded", "false");
      sheet.hidden = !open;
      if (open) {
        control.setAttribute("aria-expanded", "true");
        sheet.replaceChildren();
        draw();
        /** Closes the sheet and goes back to the button that opened it. */
        const close = button("Back to the situation", () => {
          stopSpeech();
          sheet.hidden = true;
          control.setAttribute("aria-expanded", "false");
          control.focus();
        });
        sheet.append(close);
        const heading = sheet.querySelector("h4");
        heading.tabIndex = -1;
        heading.focus();
      }
    });
    control.setAttribute("aria-expanded", "false");
    control.prepend(toolIcon(art));
    switches.push(control);
    tools.append(control);
  }
  /** Takes the step in the story that this tool's result leads to. */
  function confirm(next, label) {
    const index = node.choices.findIndex(c => c.next === next);
    if (index < 0) throw Error("Practice action missing from story");
    choose(index, label);
  }
  /** Lines to try saying: each can be heard, and the chosen one is shown as a draft. */
  function tryLines(title, lines) {
    const group = el("div", undefined, "situation-lines"),
      draft = el("div");
    const label = el("p", title);
    group.append(label);
    for (const [line, target] of lines) {
      /** Picks a line to try, hears it and shows it below. */
      const sample = button(line, () => {
        stopSpeech();
        // Only the line picked is pressed.
        for (const other of group.querySelectorAll("button")) other.setAttribute("aria-pressed", String(other === sample));
        const words = el("p", line);
        words.setAttribute("aria-live", "polite");
        draft.replaceChildren(
          words,
          authoredLineButton("Hear this option", () => line),
          button("Use this option", () => (typeof target === "number" ? choose(target) : confirm(target, line)), "primary")
        );
      });
      sample.setAttribute("aria-pressed", "false");
      group.append(sample);
    }
    sheet.append(group, draft);
  }
  /** A counter: pick how many of each thing, with the total and whether it meets what is asked. */
  function counter(spec) {
    const counts = quantities;
    const summary = el("p", undefined, "situation-total"),
      status = el("p"),
      apply = button(
        "Use my result",
        /** Uses the result in the story, if it leads somewhere. */
        () => {
          const result = practiceTools.check(id, counts, state.node);
          if (result.next) confirm(result.next, spec.summary(counts));
        },
        "primary"
      );
    summary.setAttribute("aria-live", "polite");
    status.setAttribute("role", "status");
    /** One row of the counter: the name, a tray of pictures and less and more buttons. */
    const rows = spec.items.map(([name, art, max], i) => {
      const row = el("div", undefined, "count-row"),
        tray = el("div", undefined, "count-tray");
      tray.setAttribute("aria-hidden", "true");
      const count = el("strong");
      const less = button("−", () => adjust(-1)),
        more = button("+", () => adjust(1));
      /** Changes this count by `step`, within 0 and the most allowed. */
      function adjust(step) {
        if (counts[i] + step < 0 || counts[i] + step > max) return;
        counts[i] += step;
        refresh();
      }
      const unit = id === "deadline" ? "5 minutes " : "";
      less.setAttribute("aria-label", "Remove " + unit + name);
      more.setAttribute("aria-label", "Add " + unit + name);
      row.append(less, count, more, tray);
      return {
        row,
        /** Shows the row's count and turns off less at zero and more at the most allowed. */
        update() {
          count.textContent = name + " · " + counts[i] * (id === "deadline" ? 5 : 1);
          less.setAttribute("aria-disabled", String(counts[i] === 0));
          more.setAttribute("aria-disabled", String(counts[i] === max));
          tray.replaceChildren();
          const base = spec.base || 0;
          // A picture for each place in the tray: already there, added, or empty.
          for (let j = 0; j < max + base; j++) {
            const symbol = toolIcon(art);
            symbol.classList.add(j < base ? "existing" : j < counts[i] + base ? "added" : "empty");
            tray.append(symbol);
          }
        }
      };
    });
    /** Shows every count and the total again, and hides the result until it is checked. */
    function refresh() {
      // Each row shows its count.
      for (const r of rows) r.update();
      summary.textContent = spec.summary(counts);
      status.textContent = "";
      apply.hidden = true;
    }
    /** Checks the counts and says what they mean. If they lead somewhere, Use my result shows. */
    const check = button("Check my work", () => {
      const result = practiceTools.check(id, counts, state.node);
      status.textContent = result.message;
      apply.hidden = !result.next;
    });
    sheet.append(el("p", spec.title), ...rows.map(r => r.row), summary, check, status, apply);
    refresh();
  }
  /** The information sheet for a prop: the original, then the updated version when it changes. */
  toggle(prop, icon, () => {
    sheet.append(el("h4", updated ? "Updated · " + prop : first ? prop : "Original information · " + prop));
    // Each line of the information, on its own line.
    for (const line of info.split("|")) sheet.append(el("div", line, "prop-line"));
    sheet.append(authoredLineButton("Read information", () => info.replaceAll("|", ". ")));
    if (currentCounter) counter(currentCounter);
    else if (first && practiceTools.choices[id]) {
      const [title, ...lines] = practiceTools.choices[id];
      tryLines(title, lines);
    } else if (first) tryLines("Rehearse a response", practiceTools.conversations[id]);
    else sheet.append(el("p", "Now · " + node.text));
  });
  /** Practice what to say to the person, before choosing. */
  toggle("Practice with " + person, "talk", () => {
    sheet.append(el("h4", "Try a response"), el("p", "You can listen before choosing. Nothing is sent."));
    const lines = (first && practiceTools.conversations[id]) || node.choices.map((choice, i) => [choice.label, i]);
    tryLines(node.text, lines);
  });
  root.append(stage, tools, sheet);
  return root;
}
