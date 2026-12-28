/** ui-practice-phone.js — The practice phone: a home screen of apps, with Back and Home that always work (roadmap item 131). The apps are in ui-phone-apps.js. */
/** @param {string} [appId] Opens one app straight away. */
function openPracticePhone(appId) {
  const P = practicePhone,
    dialog = dayWorkspace.open("Practice phone");
  dialog.classList.add("lessons", "practice-phone");
  dialog.addEventListener("close", stopSpeech, { once: true });
  const frame = el("div", undefined, "phone-frame big-phone"),
    top = el("div", undefined, "phone-top"),
    screen = el("div", undefined, "phone-screen"),
    bar = el("div", undefined, "phone-bar");
  const say = el("p", undefined, "vs-note");
  say.setAttribute("role", "status");
  top.append(
    el("span", new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })),
    el("strong", "Practice phone"),
    el("span", "Pretend")
  );
  frame.append(top, screen, bar);
  dialog.append(
    frame,
    say,
    el("p", "A pretend phone to practice with. Never type a real password, card number or code here.", "place-note")
  );
  let state = P.load(localStorage),
    stack = [];
  const save = () => P.save(localStorage, state);
  const phone = {
    screen,
    /** Says something below the phone. */
    tell(text) {
      say.textContent = text;
    },
    /** Shows a page inside the phone. Back returns to the page before it. */
    go(title, draw) {
      stack.push([title, draw]);
      show();
    },
    /** Goes back one page, or to the phone's home screen. */
    back() {
      stack.pop();
      stack.length ? show() : home();
    },
    home,
    /** Draws the page that is open now again. */
    again() {
      show();
    }
  };
  const backButton = button("Back", () => phone.back(), "phone-nav"),
    homeButton = button("Home", () => home(), "phone-nav");
  bar.append(backButton, homeButton);
  /** Shows the top screen of the phone, with Back when there is somewhere to go back to. */
  function show() {
    const [title, draw] = stack.at(-1),
      h = el("h3", title);
    h.tabIndex = -1;
    stopSpeech();
    say.textContent = "";
    screen.replaceChildren(h);
    backButton.disabled = false;
    draw(screen);
    h.focus();
    screen.scrollTop = 0;
  }
  /** Opens one app of the phone. An unknown one shows the home screen. */
  function openApp(id) {
    const app = P.apps.find(a => a[0] === id);
    if (!app) return home();
    stack = [];
    phoneApps[id](phone);
  }
  /** The practice phone’s home screen: its apps, and a new message to check when one is waiting. */
  function home() {
    stopSpeech();
    stack = [];
    say.textContent = "";
    backButton.disabled = true;
    const grid = el("div", undefined, "phone-apps"),
      h = el("h3", "Home screen");
    h.tabIndex = -1;
    // An app button on the home screen for each app.
    for (const [id, name, icon, color] of P.apps) {
      const b = button("", () => openApp(id), "phone-app app-" + color);
      b.dataset.app = id;
      const tile = el("span", undefined, "phone-app-icon");
      tile.append(toolIcon(icon));
      b.append(tile, el("span", name));
      grid.append(b);
    }
    const note = state.waiting && scamCheck.find(state.waiting),
      top = [];
    if (note) {
      const card = button(
        "",
        /** Opens the new message and marks it read. */
        () => {
          state = { ...state, waiting: "" };
          save();
          phoneApps.message(phone, note);
        },
        "phone-notice"
      );
      card.append(
        el("strong", "New: " + scamCheck.kinds[note.kind].toLowerCase() + " from " + note.from),
        el("span", "Open it and look for clues")
      );
      top.push(card);
    } else
      top.push(
        button(
          "See if something arrives",
          /** Lets a practice message arrive, and goes to it. */
          () => {
            state = P.arrive(state, scamCheck.messages);
            save();
            home();
            phone.tell("Something arrived.");
            screen.querySelector(".phone-notice").focus();
          },
          "phone-arrive"
        )
      );
    screen.replaceChildren(h, ...top, grid);
    h.focus();
  }
  if (appId) openApp(appId);
  else {
    home();
    dialog.querySelector("h2")?.focus();
  }
}
