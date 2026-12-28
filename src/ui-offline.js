/** ui-offline.js — "Use without internet": a small note when the connection drops, and the voice download (roadmap item 95). */
(() => {
  "use strict";
  let note = null;
  function show() {
    // Only promise it works once a copy is saved on this device.
    const away = navigator.onLine === false && practiceOffline.supported && !!navigator.serviceWorker.controller;
    if (!away) {
      note?.remove();
      note = null;
      return;
    }
    const text =
      "No internet right now. " +
      (practiceOffline.state() === "ready" ? "PracticeWorld still works." : "What is saved on this device still opens.");
    if (!note) {
      note = el("p", undefined, "offline-note");
      note.setAttribute("role", "status");
      document.querySelector("main").before(note);
    }
    if (note.textContent !== text) note.textContent = text;
  }
  addEventListener("offline", show);
  addEventListener("online", show);
  addEventListener("load", show);
  addEventListener("practice-offline", show);

  /** What is saved on this device, and the voice download. */
  function openOffline() {
    const dialog = dayWorkspace.open("Use without internet", { tools: false });
    dialog.classList.add("offline-tools");
    const words = {
      ready: "Saved on this device. Every activity opens without internet.",
      saving: "Saving a copy on this device now. You can keep playing. Until it is done, some activities need internet.",
      waiting: "Saving starts a few seconds after PracticeWorld opens.",
      partly: "Home, My day and the talk board open without internet. Some activities aren't saved yet, so they need it.",
      off: "This browser can't save a copy, so PracticeWorld needs internet here."
    };
    const about = el("p"),
      rest = button("Save every activity now", () => practiceOffline.saveExtras(true), "vs-primary");
    about.setAttribute("role", "status");
    /** What is true right now. It changes while the window is open. */
    const tell = () => {
      const state = practiceOffline.state();
      about.textContent = words[state];
      rest.hidden = state !== "partly" || navigator.onLine === false;
    };
    dialog.append(el("h3", "Activities"), about, rest);
    tell();
    // Hear about the internet coming and going while this is open.
    for (const type of ["practice-offline", "online", "offline"]) addEventListener(type, tell);
    /** Stop listening once the window closes. */
    dialog.addEventListener("close", () => {
      // Each event this window listened for.
      for (const type of ["practice-offline", "online", "offline"]) removeEventListener(type, tell);
    });
    if (!practiceOffline.supported) return;
    const status = el("p", "Checking…"),
      bar = el("progress"),
      actions = el("div", undefined, "vs-actions");
    status.setAttribute("role", "status");
    bar.hidden = true;
    bar.max = 1;
    bar.setAttribute("aria-label", "Voice download");
    dialog.append(
      el("h3", "Recorded voices"),
      el("p", "Recorded voices are about 4 MB. Without them, your device's own voice reads the words.", "vs-note"),
      status,
      bar,
      actions
    );
    const get = button("Download voices for offline", download, "vs-primary"),
      /** Deletes the saved voices and checks again. */
      drop = button("Remove saved voices", async () => {
        await practiceOffline.ask("remove-voices");
        await check();
        get.focus();
      });
    /** Says whether the voices are saved on this device, and which buttons make sense now. */
    async function check() {
      const { voices } = await practiceOffline.ask("status"),
        all = voices >= practiceLoader.lazy.dialogue.length;
      status.textContent = all ? "Voices are saved on this device." : "Voices are not saved yet.";
      actions.replaceChildren(...(all ? [drop] : [get]));
    }
    /** Downloads the recorded voices for offline use, with a progress bar and a message when it is done or fails. */
    async function download() {
      get.disabled = true;
      bar.hidden = false;
      bar.value = 0;
      status.textContent = "Downloading voices…";
      let ok = false;
      try {
        // Ask for every voice; the bar moves as each is saved. It worked if none failed.
        ok = !(
          await practiceOffline.ask("voices", now => {
            bar.value = (now.saved + now.failed) / now.total;
          })
        ).failed;
      } catch {
        /* told below */
      }
      get.disabled = false;
      bar.hidden = true;
      if (ok) {
        await check();
        drop.focus();
      } else status.textContent = "Some voices did not download. Check your internet, then try again.";
    }
    /** If the check fails, says so. */
    check().catch(() => {
      status.textContent = "Voices can't be checked right now.";
    });
  }
  globalThis.openOffline = openOffline;
})();
