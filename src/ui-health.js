/** ui-health.js — Health tools: where it hurts, cards for a visit and the hospital, food labels, my calm plan and winding down (roadmap items 141, 142, 145, 147 and 148). */
/** One big card, full screen, to show to someone. */
function showCardBig(title, lines, back) {
  const dialog = dayWorkspace.open(title),
    box = el("div", undefined, "big-card");
  dialog.classList.add("lessons", "show-card");
  // Each line: a sentence, or a group with its own heading.
  for (const line of lines)
    box.append(
      typeof line === "string"
        ? el("p", line)
        : /** A group of lines on the big card: its name as a heading and the lines as a list. */
          (() => {
            const s = el("section"),
              ul = el("ul");
            s.append(el("h3", line.name));
            // Each line of the group.
            for (const i of line.items) ul.append(el("li", i));
            s.append(ul);
            return s;
          })()
    );
  const words = lines.map(l => (typeof l === "string" ? l : l.name + ": " + l.items.join(", ") + ".")).join(" ");
  const tools = el("div", undefined, "day-actions");
  tools.append(
    button("Read aloud", () => practiceAudio.readText(words)),
    button("Print it", () => printSheet(title, [...box.cloneNode(true).children])),
    button(back || "Done", () => dialog.close(), "vs-primary")
  );
  dialog.append(box, tools);
}
/** The outline of a person, front or back. The dots over it are the buttons. */
function bodyPicture(side) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 200 440");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("body-picture");
  const skin = "#d9a27c",
    shade = "#b9805c",
    hair = "#4b3529",
    shirt = "#3f97e8",
    pants = "#27408f";
  svg.innerHTML =
    '<ellipse cx="100" cy="430" rx="62" ry="7" fill="#1b2150" opacity=".12"/>' +
    `<path d="M58 104Q34 112 30 150L18 214Q14 232 24 236Q34 238 38 222L56 160ZM142 104Q166 112 170 150L182 214Q186 232 176 236Q166 238 162 222L144 160Z" fill="${skin}"/>` +
    `<path d="M66 216H98V404Q96 418 78 420Q60 420 62 410L68 396ZM134 216H102V404Q104 418 122 420Q140 420 138 410L132 396Z" fill="${skin}"/>` +
    `<path d="M86 70H114V100H86Z" fill="${skin}"/><path d="M62 98Q100 88 138 98Q160 104 166 140L146 156L142 134V226H58V134L54 156L34 140Q40 104 62 98Z" fill="${shirt}"/>` +
    `<path d="M58 210H142L140 300H106L100 244L94 300H60Z" fill="${pants}"/>` +
    `<ellipse cx="100" cy="44" rx="29" ry="34" fill="${skin}"/><ellipse cx="70" cy="46" rx="6" ry="9" fill="${skin}"/><ellipse cx="130" cy="46" rx="6" ry="9" fill="${skin}"/>` +
    (side === "front"
      ? `<path d="M70 38Q70 8 100 8T130 38Q118 24 100 26T70 38Z" fill="${hair}"/><circle cx="89" cy="44" r="3" fill="#2b2320"/><circle cx="111" cy="44" r="3" fill="#2b2320"/><path d="M100 48L97 57H102" fill="none" stroke="${shade}" stroke-width="2"/><path d="M90 65Q100 71 110 65" fill="none" stroke="#7a3f34" stroke-width="2.6" stroke-linecap="round"/><path d="M84 98Q100 112 116 98" fill="none" stroke="#2a72bd" stroke-width="3"/>`
      : `<path d="M68 52Q66 8 100 8T132 52Q128 74 100 76T68 52Z" fill="${hair}"/><path d="M100 104V206" stroke="#2a72bd" stroke-width="2.5" opacity=".6"/><path d="M100 226V244" stroke="#1a2c68" stroke-width="2.5"/>`);
  return svg;
}
/** Point to where it hurts and make a card to show someone. It never says what may be wrong. */
function openBodyMap() {
  const B = bodyMap,
    dialog = dayWorkspace.open("Show where it hurts"),
    page = el("div");
  dialog.classList.add("lessons", "body-map");
  dialog.append(page);
  dialog.addEventListener("close", stopSpeech, { once: true });
  // One or two places on the card. `card` is the one being filled in.
  let places = [],
    card = B.clean(null),
    side = "front";
  /** The places on the card kept on this device, if there is one. */
  const kept = (() => {
    try {
      return B.places(JSON.parse(localStorage.getItem(B.KEY) || "null"));
    } catch {
      return [];
    }
  })();
  /** The signs that mean "Get help now", always at the top. */
  function urgent() {
    const box = el("details", undefined, "urgent-box"),
      out = el("p", undefined, "urgent-now");
    out.setAttribute("role", "alert");
    box.append(el("summary", "Is it one of these?"));
    const list = el("div", undefined, "lesson-choices");
    // A button for each sign that means get help now.
    for (const [, text] of B.urgent)
      list.append(
        button(
          text,
          /** Says to get help now, and reads it aloud. */
          () => {
            out.textContent = B.hurry;
            practiceAudio.readText(text + ". " + B.hurry);
          },
          "lesson-answer"
        )
      );
    box.append(list, out);
    return box;
  }
  /** Pick a place, on the picture or from the list beside it. */
  function where() {
    const h = el("h3", places.length ? "Where else does it hurt?" : "Where does it hurt?"),
      picture = el("div", undefined, "body-frame"),
      list = el("div", undefined, "body-list");
    h.tabIndex = -1;
    /** Chooses where it hurts and goes on. A place that is on the card already opens again, so it is never on it twice. */
    const pick = id => {
      card = places.find(p => p !== card && p.area === id) || card;
      card.area = id;
      more();
    };
    /** The front or the back, with a dot for each place on that side. */
    const draw = key => {
      side = key;
      const here = B.areas.filter(a => a.side === side);
      picture.replaceChildren(
        bodyPicture(side),
        /** A dot on the body picture for one area. Pressing it picks that area. */
        ...here.map(a => {
          const b = button("", () => pick(a.id), "body-dot");
          b.setAttribute("aria-label", a.name);
          b.title = a.name;
          b.style.left = a.x + "%";
          b.style.top = a.y + "%";
          return b;
        })
      );
      list.replaceChildren(...here.map(a => button(a.name, () => pick(a.id))));
    };
    const both = el("div", undefined, "body-both");
    both.append(picture, list);
    page.replaceChildren(
      urgent(),
      h,
      el("p", "Tap the picture, or pick from the list."),
      pageChoices(
        "Side of the body",
        [
          ["front", "Front"],
          ["back", "Back"]
        ],
        side,
        draw
      ),
      both,
      // Pointing isn't the only answer, and not answering is one, too (item 370).
      el("h4", "Or say it another way"),
      /** A button for each other card to show. */
      (() => {
        const box = el("div", undefined, "day-actions");
        // Each other card, shown big.
        for (const [name, lines] of B.other) box.append(button(name, () => showCardBig("Show this card", lines)));
        return box;
      })(),
      ...(places.length ? [button("Back to my card", show)] : []),
      ...(kept.length && !places.length
        ? [
            /** Opens the card kept on this device. */
            button("Open the card I kept", () => {
              places = kept.map(p => ({ ...p }));
              show();
            })
          ]
        : [])
    );
  }
  /** How it feels, how much and since when. */
  function more() {
    const a = B.find(card.area),
      h = el("h3", a.name);
    h.tabIndex = -1;
    /** What pickRow() needs for a question with one answer: a second tap takes it off. */
    const one = key => [
      () => [card[key]],
      v => {
        card[key] = card[key] === v ? "" : v;
        // Whether it hurts right now is only a question when it comes and goes.
        if (card.pattern !== "comes") card.now = "";
        now.hidden = card.pattern !== "comes";
        warn();
      }
    ];
    const now = el("div");
    now.append(el("h4", "Do you feel it right now?"), pickRow("Right now", B.nows, ...one("now")));
    now.hidden = card.pattern !== "comes";
    const alarm = el("p", undefined, "urgent-now");
    alarm.setAttribute("role", "alert");
    /** Shows get help now when the card says it is urgent. */
    const warn = () => {
      alarm.textContent = B.isUrgent(card) ? B.hurry : "";
    };
    page.replaceChildren(
      h,
      alarm,
      el("h4", "How does it feel? Pick up to three."),
      pickRow(
        "How it feels",
        B.feels,
        () => card.feels,
        /** Picks how it feels, or takes it back. Up to three. */
        v => {
          card.feels = card.feels.includes(v) ? card.feels.filter(x => x !== v) : [...card.feels, v].slice(-3);
        },
        true
      ),
      el("h4", "How much does it hurt?"),
      pickRow("How much it hurts", B.amounts, ...one("amount")),
      el("h4", "Does it stay?"),
      pickRow("Whether it stays", B.patterns, ...one("pattern")),
      now,
      el("h4", "When did it start?"),
      pickRow("When it started", B.starts, ...one("start")),
      /** Puts this place on the card, with the other one if there is one. */
      button(
        "Make my card",
        () => {
          if (!places.includes(card)) places = [...places, card];
          show();
        },
        "vs-primary"
      ),
      button("Pick another place", where)
    );
    warn();
    h.focus();
  }
  /** The finished card, in the person's own words. Two places stay apart, each with its own answers. */
  function show() {
    const two = places.length > 1,
      nameOf = p => B.find(p.area).name,
      /** What the card says about a place. Under a heading with its name, "It hurts here" is left out if there is more to say. */
      about = p => {
        const all = B.sentences(p);
        return two && all.length > 1 ? all.slice(1) : all;
      },
      lines = two ? places.map(p => ({ name: nameOf(p), items: about(p) })) : about(places[0]),
      words = places.flatMap(p => B.sentences(p)).join(" "),
      h = el("h3", "My card"),
      box = el("div", undefined, "big-card");
    h.tabIndex = -1;
    // Each place on the card. Two places get a heading each.
    for (const p of places) {
      const part = two ? el("section") : box;
      if (two) part.append(el("h4", nameOf(p)));
      // Each line about this place.
      for (const l of about(p)) part.append(el("p", l));
      if (two) box.append(part);
    }
    const note = el("p", undefined, "vs-note");
    note.setAttribute("role", "status");
    const tools = el("div", undefined, "day-actions"),
      changes = el("div", undefined, "day-actions");
    tools.append(
      button("Show it big", () => showCardBig("It hurts here", lines), "vs-primary"),
      button("Read aloud", () => practiceAudio.readText(words)),
      button("Print it", () => printSheet("It hurts here", [...box.cloneNode(true).children]))
    );
    /** Opens one place again, to change it. */
    const change = p => () => {
      card = p;
      more();
    };
    /** Takes one place off. The other one stays as it is, and Undo puts this one back. */
    const takeOff = p => () => {
      const old = places;
      places = places.filter(x => x !== p);
      show();
      undoNote(nameOf(p) + " is off the card.", () => {
        places = old;
        show();
      });
    };
    if (two)
      // Each place has its own two buttons.
      for (const p of places) changes.append(button("Change: " + nameOf(p), change(p)), button("Take off: " + nameOf(p), takeOff(p)));
    else
      changes.append(
        button("Change it", change(places[0])),
        /** A second place, with its own words. */
        button("Add another place", () => {
          card = B.clean(null);
          where();
          page.querySelector("h3").focus();
        })
      );
    changes.append(
      /** Keeps the card on this device. */
      button("Keep this", () => {
        try {
          localStorage.setItem(B.KEY, JSON.stringify(B.together(places)));
          note.textContent = "Kept on this device.";
        } catch {
          note.textContent = "This browser is not saving right now.";
        }
      }),
      /** Starts the card again and forgets the one kept. */
      button("Start again", () => {
        places = [];
        kept.length = 0;
        card = B.clean(null);
        try {
          localStorage.removeItem(B.KEY);
        } catch {}
        where();
        page.querySelector("h3").focus();
      })
    );
    page.replaceChildren(
      h,
      ...(places.some(B.isUrgent) ? [el("p", B.hurry, "urgent-now")] : []),
      box,
      tools,
      changes,
      note,
      el("p", "This card helps you tell someone. It can’t tell you what is wrong.", "vs-note")
    );
    h.focus();
  }
  where();
}
/** Cards for a visit and for the hospital. They stay on this device. */
function openHealthCards(which = "visit") {
  const H = healthCards,
    dialog = dayWorkspace.open("My health cards"),
    page = el("div");
  dialog.classList.add("lessons", "health-cards");
  /** The visit and hospital cards, as saved on this device. */
  let data = (() => {
    try {
      return H.clean(JSON.parse(localStorage.getItem(H.KEY) || "null"));
    } catch {
      return H.clean(null);
    }
  })();
  /** Keeps the cards on this device, and says so when it can't. */
  const save = () => {
    try {
      localStorage.setItem(H.KEY, JSON.stringify(H.clean(data)));
    } catch {
      announce("This browser is not saving right now.");
    }
  };
  dialog.append(
    el("p", "You pick what goes on each card. Every part can stay empty. It stays on this device until you print or show it.", "vs-note")
  );
  dialog.append(
    pageChoices(
      "Which card",
      Object.entries(H.cards).map(([id, c]) => [id, c.title]),
      which,
      draw
    ),
    page
  );
  /** One card as questions to answer. Every one can be skipped. */
  function draw(id) {
    const c = H.cards[id],
      /** Each question on the card: picks, my own words, and a way to clear it. */
      fields = c.fields.map(f => {
        const v = data[id][f.id],
          box = el("fieldset", undefined, "card-field"),
          own = el("input"),
          label = el("label", "In my own words", "vs-field");
        box.append(el("legend", f.name));
        own.maxLength = H.TEXT;
        own.value = v.own;
        /** Saves my own words as they are typed. */
        own.oninput = () => {
          v.own = own.value;
          save();
        };
        label.append(own);
        // Each part can go on its own, without touching the rest of the card (item 378).
        const clear = button("Clear this part", () => {
          const old = data[id][f.id];
          data[id][f.id] = H.clean(null)[id][f.id];
          save();
          draw(id);
          page.querySelector('[data-clear="' + f.id + '"]')?.focus();
          /** Puts this part back. */
          undoNote("“" + f.name + "” was cleared.", () => {
            data[id][f.id] = old;
            save();
            draw(id);
          });
        });
        clear.setAttribute("aria-label", "Clear this part: " + f.name);
        clear.dataset.clear = f.id;
        // Someone may need to see one part and not the rest. Closing it leads back here, with everything still on the card (591).
        const only = button("Show only this part", () => {
          const line = H.lines(id, data).find(l => l.name === f.name);
          line ? showCardBig(f.name, line.items, "Back to my card") : announce("Pick something for this part first.");
        });
        only.setAttribute("aria-label", "Show only this part: " + f.name);
        const partTools = el("div", undefined, "day-actions");
        partTools.append(only, clear);
        if (f.id === "break")
          partTools.append(button("Practice my signal", () => openBreakSignal(H.lines(id, data).find(l => l.name === f.name)?.items)));
        box.append(
          pickRow(
            f.name,
            f.picks.map(p => [p, p]),
            () => v.picks,
            /** Picks this, or takes it back. */
            p => {
              v.picks = v.picks.includes(p) ? v.picks.filter(x => x !== p) : [...v.picks, p];
              save();
            },
            true
          ),
          label,
          partTools
        );
        return box;
      });
    /** Runs `fn` with the card's lines, unless the card is still empty. */
    const ready = fn => () => {
      const lines = H.lines(id, data);
      if (!lines.length) {
        announce("Pick something for the card first.");
        return;
      }
      fn(lines);
    };
    const tools = el("div", undefined, "day-actions");
    tools.append(
      button(
        "Show it big",
        ready(lines => showCardBig(c.title, lines)),
        "vs-primary"
      ),
      button(
        "Print it",
        /** Prints the health card as a sheet, one line per item. */
        ready(lines =>
          printSheet(
            c.title,
            /** Each part of the card, for printing. */
            lines.map(l => {
              const s = el("section", undefined, "card-print"),
                ul = el("ul");
              s.append(el("h2", l.name));
              // Each line of this part.
              for (const i of l.items) ul.append(el("li", i));
              s.append(ul);
              return s;
            })
          )
        )
      ),
      ...(id === "visit" ? [button("After the visit", afterVisit)] : []),
      /** Clears the whole card, with Undo. */
      button("Clear this card", () => {
        const old = data[id];
        data[id] = H.clean(null)[id];
        save();
        draw(id);
        page.querySelector("button")?.focus();
        /** Puts the card back. */
        undoNote("The card was cleared.", () => {
          data[id] = old;
          save();
          draw(id);
        });
      })
    );
    page.replaceChildren(el("h3", c.title), el("p", c.about), ...fields, tools);
  }
  /** After the visit: mark which questions were answered. The list is for now and isn't kept; the card doesn't change. */
  function afterVisit() {
    const asked = H.questions(data);
    if (!asked.length) {
      announce("Pick a question for the card first.");
      return;
    }
    let answered = [];
    const h = el("h3", "What was answered?"),
      tools = el("div", undefined, "day-actions");
    h.tabIndex = -1;
    tools.append(
      button("Show my list", () => showCardBig("My questions after the visit", H.takeaway(asked, answered), "Back"), "vs-primary"),
      button("Back to my card", () => {
        draw("visit");
        page.querySelector("button")?.focus();
      })
    );
    page.replaceChildren(
      h,
      el("p", "Pick the questions that got an answer. The others stay open for another time."),
      pickRow(
        "Questions that were answered",
        asked.map(q => [q, q]),
        () => answered,
        /** Marks a question as answered, or open again. */
        q => {
          answered = answered.includes(q) ? answered.filter(x => x !== q) : [...answered, q];
        },
        true
      ),
      tools,
      el("p", "This list isn’t kept. You can print it from “Show my list.”", "vs-note")
    );
    h.focus();
  }
}
/**
 * Try my break signal: Dana checks an arm, and stops when the signal comes. Only a choice makes her go on.
 * @param {string[]} [mine] The signals on the visit card.
 */
function openBreakSignal(mine) {
  const S = healthCards.signal,
    dialog = dayWorkspace.open("Practice my break signal"),
    page = el("div"),
    scene = el("div"),
    say = el("p", undefined, "wind-say"),
    choices = el("div", undefined, "lesson-choices");
  say.setAttribute("role", "status");
  dialog.classList.add("lessons", "break-signal");
  dialog.append(page);
  const spread = storySpread(page);
  spread.scene.append(scene, say);
  spread.words.append(choices);
  let state = S.start();
  /** The picture, what happens, and what I can do now. Dana's hands are down while she waits. */
  function draw(moved) {
    const v = S.view(state, mine),
      waiting = state.step === "waiting";
    scene.replaceChildren(
      sceneWithPeople(
        "clinic",
        "role-scene",
        [
          { name: "Player", feeling: "calm", doing: waiting && !state.waited ? "stop" : undefined },
          { name: "Dana", feeling: "calm", doing: state.step === "going" ? "clipboard" : undefined }
        ],
        { phase: "day", season: "none" }
      )
    );
    say.textContent = v.words;
    choices.replaceChildren(
      ...v.choices.map(([key, text]) =>
        button(
          text,
          () => {
            state = S.choose(state, key);
            draw(true);
          },
          "lesson-answer"
        )
      )
    );
    if (moved) choices.querySelector("button").focus();
  }
  draw();
}
/** Read a pretend food label: what is in it, how much, and is it safe for me? */
function openFoodLabels() {
  const F = foodLabels,
    dialog = dayWorkspace.open("Read a food label"),
    page = el("div");
  dialog.classList.add("lessons", "food-labels");
  dialog.append(page);
  // Starts with an allergy from "About me" when there is one.
  const about = (() => {
    try {
      return Object.values(myToolsKit.restoreTools(localStorage.getItem("practiceworld.mytools.v1")).about)
        .join(" ")
        .toLowerCase();
    } catch {
      return "";
    }
  })();
  let mine = F.allergies.find(([, name]) => about.includes(name.toLowerCase().replace(/s$/, "")))?.[0] || "peanuts";
  /** Pick a food to read about. */
  function shelf(from) {
    const grid = el("div", undefined, "label-shelf"),
      pick = el("select"),
      label = el("label", "Practice looking for", "vs-field");
    // Each allergy, as a choice in the menu.
    for (const [id, name] of F.allergies) pick.append(new Option(name, id));
    pick.value = mine;
    /** Remembers my allergy for the labels. */
    pick.onchange = () => {
      mine = pick.value;
    };
    label.append(pick);
    // A button for each food.
    for (const f of F.foods) {
      const b = button("", () => read(f), "label-food");
      b.dataset.food = f.id;
      b.append(el("span", f.pic, "fix-pic"), el("strong", f.name));
      grid.append(b);
    }
    page.replaceChildren(
      el("p", "Pick a food and read its label. For your real food, ask someone you trust if you aren’t sure."),
      label,
      grid
    );
    if (from) grid.querySelector('[data-food="' + from + '"]')?.focus();
  }
  /** One label with questions about it. */
  function read(f) {
    const h = el("h3", f.name),
      box = el("div", undefined, "food-label"),
      dl = el("dl"),
      names = ids => ids.map(i => F.allergies.find(a => a[0] === i)[1]).join(", "),
      asks = el("div"),
      say = el("p", undefined, "task-say");
    h.tabIndex = -1;
    say.setAttribute("role", "status");
    // Each line of the label: what is in it, what it contains, and more.
    for (const [a, b] of [
      ["What’s in it", f.inside],
      ["Contains", f.has.length ? names(f.has) : "None of the foods people are often allergic to"],
      ...(f.may.length ? [["May contain", names(f.may)]] : []),
      ["Use by", F.date(f, new Date())],
      ["Keep it", f.keep],
      ["How to cook", f.cook]
    ])
      dl.append(el("dt", a), el("dd", b));
    box.append(el("p", f.pic, "fix-pic"), dl);
    const list = F.questions(f, mine);
    let at = 0;
    /** The next question. */
    const ask = () => {
      const q = list[at],
        picks = el("div", undefined, "lesson-choices"),
        top = el("h4", at + 1 + " of " + list.length + ": " + q.ask);
      top.tabIndex = -1;
      // The right answer isn't always first.
      const order = q.answers.map((_, i) => i);
      if ((at + f.name.length) % 2 && q.answers.length > 2) order.reverse();
      // A button for each answer, not always in the same order.
      for (const i of order)
        picks.append(
          button(
            q.answers[i],
            /** Checks an answer and explains why. A right answer locks the question. */
            () => {
              say.textContent = (i === q.right ? "Yes. " : "Look again. ") + q.why;
              if (i !== q.right) return;
              // Once right, no other answer can be pressed.
              for (const b of picks.children) b.disabled = true;
              at++;
              const next = button(
                at < list.length ? "Next question" : "Pick another food",
                () => (at < list.length ? ask() : shelf(f.id)),
                "vs-primary"
              );
              asks.append(next);
              next.focus();
            },
            "lesson-answer"
          )
        );
      asks.replaceChildren(top, picks);
      if (at) {
        say.textContent = "";
        top.focus();
      }
    };
    page.replaceChildren(
      h,
      box,
      asks,
      say,
      button("Back to the shelf", () => shelf(f.id))
    );
    ask();
    h.focus();
  }
  shelf();
}
/** A plan for a hard day, made of the person's own signs, helpers and people. */
function openCalmPlan() {
  const C = calmPlan,
    dialog = dayWorkspace.open("My calm plan"),
    page = el("div");
  dialog.classList.add("lessons", "calm-plan");
  dialog.append(page);
  let plan = C.load(localStorage),
    at = 0;
  /** Saves the calm plan, or says the browser isn't saving. */
  const save = () => {
    if (!C.save(localStorage, plan)) announce("This browser is not saving right now.");
  };
  /** What to do when it can't wait. Always at the top. */
  const needNow = () => {
    const box = el("details", undefined, "urgent-box"),
      ol = el("ol");
    // Each step to take right away.
    for (const s of C.now.steps) ol.append(el("li", s));
    box.append(
      el("summary", C.now.ask),
      ol,
      button("Read aloud", () => practiceAudio.readText(C.now.steps.join(" ")))
    );
    return box;
  };
  /** One of the four parts: pick, or write your own. */
  function draw() {
    const p = C.parts[at],
      v = plan[p.id],
      h = el("h3", at + 1 + " of 4: " + p.name),
      own = el("input"),
      label = el("label", "In my own words", "vs-field"),
      nav = el("div", undefined, "day-actions"),
      // Any part can stay empty, and nothing is said about it.
      forward = () => (at === 3 ? "See my plan" : v.picks.length || v.own.trim() ? "Next" : "Skip this part");
    h.tabIndex = -1;
    own.maxLength = C.TEXT;
    own.value = v.own;
    /** Saves my own words as they are typed. */
    own.oninput = () => {
      v.own = own.value;
      next.textContent = forward();
      save();
    };
    label.append(own);
    /** Back one part. */
    const back = button("Back", () => {
      at--;
      draw();
      h2();
    });
    back.disabled = !at;
    const next = button(
      forward(),
      /** On to the next part, or to the plan after the last. */
      () => {
        if (at < 3) {
          at++;
          draw();
          h2();
        } else show();
      },
      "vs-primary"
    );
    nav.append(back, next);
    page.replaceChildren(
      h,
      el("p", p.about),
      pickRow(
        p.name,
        p.picks.map(([pic, t]) => [t, t, pic]),
        () => v.picks,
        /** Picks this, or takes it back. Up to six. */
        t => {
          v.picks = v.picks.includes(t) ? v.picks.filter(x => x !== t) : [...v.picks, t].slice(-6);
          next.textContent = forward();
          save();
        },
        true
      ),
      label,
      nav,
      needNow()
    );
  }
  const h2 = () => page.querySelector("h3").focus();
  /** One idea at a time. Any of them can be passed over, and stopping is an answer, too. */
  function use(turn = 0) {
    const ideas = C.ideas(plan),
      idea = ideas[turn % ideas.length],
      h = el("h3", "Right now"),
      tools = el("div", undefined, "day-actions");
    h.tabIndex = -1;
    /** A calm screen after trying something, with a way back to the plan. */
    const rest = text => {
      const top = el("h3", "Okay"),
        more = el("div", undefined, "day-actions");
      top.tabIndex = -1;
      more.append(
        button("Quiet space", openQuietSpace),
        button("Show me another idea", () => use(turn + 1)),
        button("Back to my plan", show)
      );
      page.replaceChildren(top, el("p", text, "calm-idea"), more, needNow());
      top.focus();
    };
    tools.append(
      button("I’ll do this", () => rest("Take all the time you need. You can stop whenever you like."), "vs-primary"),
      ...(ideas.length > 1 ? [button("Another idea", () => use(turn + 1))] : []),
      button("None of these", () => rest("That’s fine. You don’t have to do anything right now.")),
      button("Back to my plan", show)
    );
    page.replaceChildren(h, el("p", "You could try this:"), el("p", idea, "calm-idea"), tools, needNow());
    h.focus();
  }
  /** The whole plan on one page. */
  function show() {
    const lines = C.lines(plan),
      h = el("h3", "My calm plan"),
      box = el("div", undefined, "big-card"),
      tools = el("div", undefined, "day-actions"),
      stories = el("div", undefined, "day-actions");
    h.tabIndex = -1;
    // Each part of the plan, with its picks.
    for (const l of lines) {
      const s = el("section"),
        ul = el("ul");
      s.append(el("h4", l.name));
      // Each pick in this part.
      for (const i of l.items) ul.append(el("li", i));
      s.append(ul);
      box.append(s);
    }
    if (!lines.length) box.append(el("p", "Your plan is empty. You can fill in one part or all four."));
    tools.append(
      ...(C.ideas(plan).length ? [button("I’d like to use it now", () => use(), "vs-primary")] : []),
      // One filled button at a time: using the plan now comes first when there is something in it.
      button("Show it big", () => showCardBig("My calm plan", lines), C.ideas(plan).length ? undefined : "vs-primary"),
      /** Prints the plan small enough for a wallet. */
      button("Print a wallet card", () => {
        const w = el("div", undefined, "wallet-card calm-wallet");
        // Every part of the plan, on the wallet card.
        for (const c of box.cloneNode(true).children) w.append(c.cloneNode(true));
        printSheet("My calm plan", [w]);
      }),
      /** Changes the plan, from the first part. */
      button("Change it", () => {
        at = 0;
        draw();
        h2();
      }),
      /** Clears the plan, with Undo. */
      button("Clear it", () => {
        const old = plan;
        plan = C.clean(null);
        save();
        at = 0;
        draw();
        h2();
        /** Puts the plan back. */
        undoNote("The plan was cleared.", () => {
          plan = old;
          save();
          show();
        });
      })
    );
    stories.append(
      button("Practice at work", () => openSkillsPractice("calm-plan-work")),
      button("Practice with people", () => openSkillsPractice("calm-plan-people"))
    );
    page.replaceChildren(
      h,
      box,
      tools,
      el("h4", "Try it in a story"),
      stories,
      el("p", "For supporters: this plan belongs to the person. Read it, follow it, and ask before you add to it.", "vs-note"),
      needNow()
    );
    h.focus();
  }
  C.lines(plan).length ? show() : draw();
}
/** An evening routine from pictures, one at a time, while the screen gets warmer and darker. */
function openWindDown() {
  const steps = [
    ["📵", "Put the phone away"],
    ["🌙", "Dim the lights"],
    ["🧼", "Wash up"],
    ["📖", "Read or listen to something"],
    ["🌬️", "Breathe slowly"]
  ];
  const dialog = dayWorkspace.open("Winding down"),
    page = el("div"),
    scene = el("div"),
    row = el("ol", undefined, "wind-steps"),
    say = el("p", undefined, "wind-say"),
    tools = el("div", undefined, "day-actions");
  say.setAttribute("role", "status");
  dialog.classList.add("lessons", "wind-down");
  dialog.append(page);
  const spread = storySpread(page);
  spread.scene.append(scene, say);
  spread.words.append(row, tools);
  let done = 0;
  /** One winding-down step: pressing it marks it done and dims the room a little more. */
  steps.forEach(([pic, text], i) => {
    const li = el("li"),
      b = button(
        "",
        /** Marks steps done up to this one, or takes this one back. */
        () => {
          done = done === i + 1 ? i : i + 1;
          draw();
        },
        "wind-step"
      );
    b.append(el("span", pic, "pick-pic"), el("span", text));
    li.append(b);
    row.append(li);
  });
  tools.append(
    /** Puts the five steps on My day as a routine. */
    button("Add these five steps to My day", () => {
      try {
        dayWorkspace.addCustom(
          "Winding down",
          "🌙",
          steps.map(([emoji, label]) => ({ label, emoji }))
        );
        announce("Winding down is on your day.");
      } catch (error) {
        announce(error.message);
      }
    }),
    button("A noisy night (story)", () => openSkillsPractice("noisy-night")),
    button("Quiet space", () => openQuietSpace())
  );
  /** The bedroom picture: it turns from evening to night, and the person grows tired, as steps are done. */
  function draw() {
    dialog.dataset.dim = String(done);
    scene.replaceChildren(
      sceneWithPeople("home", "role-scene", [{ name: "Player", feeling: done > 3 ? "tired" : "calm" }], {
        phase: done > 1 ? "night" : "evening",
        season: practiceSky.now().season
      })
    );
    [...row.querySelectorAll("button")].forEach((b, i) => b.setAttribute("aria-pressed", String(i < done)));
    say.textContent =
      done === 0
        ? "Do these in any order that works for you."
        : done < steps.length
          ? "Next: " + steps[done][1].toLowerCase() + "."
          : "Good night. You can close this now.";
  }
  draw();
}
