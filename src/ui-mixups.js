/**
 * ui-mixups.js — When a message or a call goes wrong: the screens for mixups.js, inside Texting and Video calls. The practice phone uses
 * `stepPractice` for its own steps, too (ui-phone-changes.js).
 */

/**
 * One short practice: a picture of the screen, a line that says what is going on, and the choices.
 * @param {HTMLElement} box Where it is drawn.
 * @param {object} practice From mixups.js or phone-changes.js.
 * @param {(view: object) => Node[]} draw The picture of the screen for this step.
 * @param {HTMLButtonElement} leave The button back to the list. It is there at every step.
 */
function stepPractice(box, practice, draw, leave) {
  let state = practice.start();
  const screen = el("div", undefined, "mix-screen"),
    say = el("p", undefined, "mix-say"),
    picks = el("div", undefined, "lesson-choices mix-choices"),
    tools = el("div", undefined, "day-actions");
  say.setAttribute("role", "status");
  tools.append(
    authoredLineButton("Read aloud", () => [say.textContent, ...[...picks.children].map(b => b.dataset.line)].filter(Boolean).join(" ")),
    leave
  );
  box.replaceChildren(screen, say, picks, tools);
  /** Draws this step. After a press the focus goes to the first choice, so a keyboard or a switch stays in place. */
  function show(focus) {
    const view = practice.view(state);
    screen.replaceChildren(...draw(view));
    say.textContent = view.words;
    const list = view.choices.map(([id, label, pic]) => {
      const b = button("", () => press(id), "lesson-answer");
      pic ? pictured(b, pic, label) : b.append(label);
      b.dataset.line = label;
      return b;
    });
    picks.replaceChildren(
      ...(list.length
        ? list
        : [
            /** From the first step again. Nothing from before is kept. */
            button(
              "Start again",
              () => {
                state = practice.start();
                show(true);
              },
              "vs-primary"
            )
          ])
    );
    if (!focus) return;
    picks.firstChild.focus();
    // What was said comes before the choices, so it stays in view above them.
    say.scrollIntoView?.({ block: "nearest" });
  }
  /** One choice. When it doesn't lead on, the reason is read and the screen stays. */
  function press(id) {
    const next = practice.choose(state, id);
    if (next.note) {
      say.textContent = next.note;
      return;
    }
    state = next.state;
    show(true);
  }
  show();
}

/** The messages or the calls that can go wrong, folded under the list that was there before. */
function mixupList(list, words, open) {
  const fold = el("details", undefined, "setting-fold mix-list"),
    rows = el("div", undefined, "phone-list");
  // One row for each practice: what goes wrong, and what there is to do.
  for (const p of list) {
    const b = button("", () => open(p), "phone-row");
    b.append(el("strong", p.title), el("span", p.about));
    rows.append(b);
  }
  fold.append(el("summary", words), rows);
  return fold;
}

/** Someone's face, or the picture a contact has. A screen reader hears the name next to it. */
function mixupFace({ face, pic }) {
  const box = el("span", face ? undefined : pic, "mix-face");
  box.setAttribute("aria-hidden", "true");
  if (face) box.append(characterPortrait(face));
  return box;
}
/** Messages, the newest last. Each says who wrote it, and a small line says whether it went out. */
function mixupLog(log) {
  const list = el("ol", undefined, "chat-log");
  // One bubble for each message, mine on the right.
  for (const m of log) {
    const li = el("li", undefined, "chat-bubble " + (m.who === "You" ? "is-mine" : "is-theirs"));
    li.append(el("strong", m.who));
    if (m.pic) li.append(pictured(el("span", undefined, "mix-picture" + (/didn’t/.test(m.mark) ? " is-missing" : "")), m.pic, m.text));
    else li.append(el("span", m.text));
    if (m.mark) li.append(el("small", m.mark, "mix-mark" + (/^(Not|The picture didn’t)/.test(m.mark) ? " is-waiting" : "")));
    if (m.gone) li.classList.add("is-gone");
    list.append(li);
  }
  return list;
}

/** One practice with messages, in the pretend phone. `back` goes to the list of messages. */
function textMixup(page, practice, back) {
  const h = el("h3", practice.title),
    box = el("div");
  h.tabIndex = -1;
  page.replaceChildren(h, box);
  stepPractice(
    box,
    practice,
    view => {
      const { frame, screen } = phoneFrame("Messages");
      if (view.to) {
        const top = el("div", undefined, "mix-to"),
          names = el("p");
        names.append(el("strong", view.to.name), el("span", view.to.about));
        top.append(mixupFace(view.to), names);
        screen.append(top);
        if (view.to.seen) screen.append(el("p", view.to.seen, "mix-seen"));
      }
      if (view.signal !== undefined)
        screen.append(el("p", view.signal ? "Signal: back" : "Signal: none", "mix-signal" + (view.signal ? "" : " is-off")));
      if (view.log.length) screen.append(mixupLog(view.log));
      else if (view.to) screen.append(el("p", "No messages here.", "mix-empty"));
      if (view.draft !== undefined) {
        // What is written and not sent yet stands in the box at the bottom, as on a real phone.
        const draft = el("p", undefined, "mix-draft");
        draft.append(
          el("small", view.draft ? "In the box, not sent yet" : "The box is empty"),
          ...(view.draft ? [el("span", view.draft)] : [])
        );
        screen.append(draft);
      }
      if (!view.to) screen.append(el("p", "Who is this message for?", "mix-empty"));
      return [frame];
    },
    button("Back to messages", back)
  );
  h.focus();
}

/** One practice with a call: who is there, the caption, the chat, and what is on. `back` goes to the list of calls. */
function callMixup(page, practice, back) {
  const h = el("h3", practice.title),
    box = el("div");
  h.tabIndex = -1;
  page.replaceChildren(h, box);
  stepPractice(
    box,
    practice,
    view => {
      const tiles = el("div", undefined, "video-tiles mix-call"),
        state = el("ul", undefined, "mix-on");
      // Everyone who is on the call now. When it dropped, nobody is.
      for (const name of view.people) {
        const tile = el("figure", undefined, "video-tile");
        tile.append(sceneWithPeople(name === "Pat" ? "office" : "home", "video-face", [name]), el("figcaption", name));
        tiles.append(tile);
      }
      if (!view.people.length)
        tiles.append(el("p", view.on.mic ? "On the phone with Rosa" : "You are not in the call", "video-off mix-away"));
      if (view.on.share) {
        const mine = el("figure", undefined, "video-tile");
        mine.append(sceneWithPeople("park", "video-face", []), el("figcaption", "Your pictures. They see this."));
        tiles.append(mine);
      }
      state.setAttribute("aria-label", "What is on");
      // Each with a word, so nobody has to know the colors.
      for (const [key, words] of [
        ["mic", "Microphone"],
        ["cam", "Camera"],
        ["share", "Sharing"]
      ]) {
        const li = el("li", undefined, view.on[key] ? "is-on" : "");
        li.append(el("span", words), el("strong", view.on[key] ? "On" : "Off"));
        state.append(li);
      }
      return [
        tiles,
        ...(view.caption ? [el("p", "Caption: “" + view.caption + "”", "mix-caption")] : []),
        ...(view.chat ? [el("h4", "Chat"), mixupLog(view.chat)] : []),
        state
      ];
    },
    button("Back to video calls", back)
  );
  h.focus();
}
