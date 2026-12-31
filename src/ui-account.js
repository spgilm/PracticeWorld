/** ui-account.js — The "Account (optional)" screen. Opened from Settings and the Staff academy.
 * It explains what an account does before anything loads, and staying signed out is always fine. */
"use strict";

/** Sync code is loaded on demand, once someone is signed in. */
const loadSync = () => (globalThis.practiceSync ? Promise.resolve() : practiceLoader.loadAll(practiceLoader.lazy.sync));

/** What an account does, then ways to sign in. Everything else works without one. */
function openAccount() {
  globalThis.visitCounter?.note("account");
  const acct = globalThis.practiceAccount;
  const dialog = dayWorkspace.open("Account (optional)", { tools: false });
  dialog.classList.add("lessons", "account-screen");
  const status = el("p", undefined, "account-status");
  status.setAttribute("role", "status");
  const body = el("div");
  const what = el("details", undefined, "account-what");
  const saved = el("ul"),
    notSaved = el("ul");
  /** What an account saves, as a list. */
  ["My day", "Display and reading settings", "Stickers", "Goals", "Staff academy progress", "My resume"].forEach(t =>
    saved.append(el("li", t))
  );
  [
    "Photos, unless you also turn on photo saving",
    "Videos and recordings",
    "Memory pages and health cards",
    "Notes, drafts and talk board messages",
    "Names typed for printing",
    "Demo data and team dashboard files"
  ].forEach(t => notSaved.append(el("li", t)));
  what.append(
    el("summary", "What an account saves"),
    el("p", "With sync on, these are copied to your account:"),
    saved,
    el("p", "These stay on this device only:"),
    notSaved,
    el(
      "p",
      "Each player's cloud copy is capped at 100 KB, plus 20 MB of photos if you turn those on. Only you can open your copies. You can delete your account and its cloud copy at any time.",
      "vs-note"
    )
  );
  dialog.append(
    el("p", "You don't need an account. Everything in PracticeWorld works on this device without one.", "vs-note"),
    el("p", "An account keeps your things on more than one device."),
    what,
    status,
    body
  );
  let unsubscribe = () => {},
    googleOn = false,
    guestOn = false; // Hidden until the server says it is on, so it never shows and then vanishes.
  // Offer only the sign-in ways this project has switched on (a public settings read; no data).
  if (acct && navigator.onLine !== false && !acct.snapshot().user)
    fetch(acct.CONFIG.url + "/auth/v1/settings", { headers: { apikey: acct.CONFIG.key } })
      .then(r => (r.ok ? r.json() : null))
      /** Shows the sign-in ways the server has turned on, such as Google and guest. */
      .then(j => {
        if (!j?.external) return;
        googleOn = !!j.external.google;
        guestOn = j.external.anonymous_users !== false;
        const g = dialog.querySelector(".account-google"),
          t = dialog.querySelector(".account-guest");
        if (g) g.hidden = !googleOn;
        if (t) t.hidden = !guestOn;
      })
      .catch(() => {});
  dialog.addEventListener("close", () => unsubscribe(), { once: true });

  if (!acct) {
    status.textContent = "Accounts aren't available here.";
    return;
  }
  /** An email box with its label. */
  const field = (id, label) => {
    const input = el("input");
    input.type = "email";
    input.id = id;
    input.autocomplete = "email";
    input.inputMode = "email";
    const l = el("label", label, "vs-field");
    l.append(input);
    return [l, input];
  };
  /** Runs something slow with its button turned off, so it isn't pressed twice. */
  const busy = async (run, b) => {
    b.disabled = true;
    b.setAttribute("aria-busy", "true");
    try {
      await run();
    } finally {
      b.disabled = false;
      b.removeAttribute("aria-busy");
    }
  };

  // Rebuild the form only when who is signed in changes. A message alone must not wipe a half-typed email.
  let shown = null;
  /** The screen for signed in or signed out. It is only rebuilt when that changes, so a half-typed email stays. */
  function draw(s) {
    status.textContent = s.message || "";
    const who =
      s.status === "signed-in" && s.user
        ? "in:" + s.user.id + ":" + s.user.guest + ":" + s.user.email
        : "out" + (acct.hasSaved() && navigator.onLine === false);
    if (who === shown) return;
    shown = who;
    if (s.status === "signed-in" && s.user) {
      const whoText = s.user.guest ? "You're signed in as a guest on this device." : "You're signed in as " + s.user.email + ".";
      const parts = [el("p", whoText, "account-who")];
      if (s.user.guest) {
        const [label, input] = field("account-keep-email", "Add an email to keep this account");
        const keep = button("Keep my account", () => busy(() => acct.keepWithEmail(input.value), keep), "vs-primary");
        parts.push(
          el("p", "Guest accounts last as long as this browser keeps them. Add an email so you can sign in on another device.", "vs-note"),
          label,
          keep
        );
      }
      if (globalThis.syncPanel) parts.push(syncPanel(acct));
      else {
        const holder = el("p", "Loading sync…", "vs-note sync-loading");
        parts.push(holder);
        loadSync()
          .then(() => holder.replaceWith(syncPanel(acct)))
          .catch(() => {
            // Sync is a separate file. Without internet it can't load.
            holder.textContent = "Sync couldn't load. Try again when you're back online.";
          });
      }
      const out = button("Sign out", () => busy(() => acct.signOut(), out));
      const del = button(
        "Delete my account…",
        /** Shows the question before deleting. */
        () => {
          confirmBox.hidden = false;
          yes.focus();
        },
        "account-delete"
      );
      const confirmBox = el("div", undefined, "account-confirm");
      confirmBox.hidden = true;
      const yes = button("Yes, delete my account and its cloud copy", () => busy(() => acct.deleteAccount(), yes), "account-delete-yes");
      confirmBox.append(
        el("p", "This can't be undone. Things saved on this device stay here."),
        yes,
        /** Keeps the account and hides the question. */
        button("Keep my account", () => {
          confirmBox.hidden = true;
          del.focus();
        })
      );
      const actions = el("div", undefined, "day-actions");
      actions.append(out, del);
      parts.push(actions, confirmBox);
      body.replaceChildren(...parts);
      return;
    }
    // Without internet the account can't be shown, but the sign-in is still on this device. It can be taken off (959).
    if (acct.hasSaved() && navigator.onLine === false) {
      const leave = button("Sign out on this device", () => busy(() => acct.signOut(), leave), "vs-primary");
      body.replaceChildren(el("p", "Someone is signed in on this device. The account opens again when you’re back online."), leave);
      return;
    }
    const guest = button("Try as a guest", () => busy(() => acct.guest(), guest), "vs-primary");
    const [label, input] = field("account-email", "Email");
    const send = button("Email me a sign-in link", () => busy(() => acct.email(input.value), send));
    /** Enter in the email box sends the link. */
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        send.click();
      }
    });
    const google = button("Sign in with Google", () => busy(() => acct.google(), google), "account-google");
    google.hidden = !googleOn;
    const guestBox = el("div", undefined, "account-guest");
    guestBox.hidden = !guestOn;
    guestBox.append(el("p", "Try as a guest signs in with no email, so you can try it in seconds."), guest);
    body.replaceChildren(
      guestBox,
      el("h3", "Sign in with an email link"),
      label,
      send,
      google,
      el("p", "Staying signed out is always fine.", "account-fine")
    );
  }
  unsubscribe = acct.onChange(draw);
  draw(acct.snapshot());
  if (navigator.onLine === false) {
    status.textContent = acct.friendly("offline");
  } else
    acct
      .restore()
      .then(draw)
      .catch(() => {});
}

// A sign-in link brings the person back here: finish signing in and show the Account screen.
if (globalThis.practiceAccount && accountKit.authReturn()) {
  /** Takes the sign-in out of the address, then opens Account. */
  practiceAccount.restore().then(s => {
    try {
      history.replaceState(null, "", location.pathname);
    } catch {}
    if (s.status === "signed-in") practiceAccount.ensureProfile();
    openAccount();
  });
} else if (globalThis.practiceAccount && practiceAccount.hasSaved()) {
  /** Turns sync on again when the person is signed in and had it on. */
  practiceAccount.restore().then(s => {
    let on = false;
    try {
      on = localStorage.getItem("pw-sync-on") === "true";
    } catch {}
    if (s.status === "signed-in" && on) loadSync().catch(() => {});
  });
}
