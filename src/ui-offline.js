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
    if (note) return;
    note = el("p", "No internet right now. PracticeWorld still works.", "offline-note");
    note.setAttribute("role", "status");
    document.querySelector("main").before(note);
  }
  addEventListener("offline", show);
  addEventListener("online", show);
  addEventListener("load", show);

  /** What is saved on this device, and the voice download. */
  function openOffline() {
    const dialog = dayWorkspace.open("Use without internet");
    dialog.classList.add("offline-tools");
    const words = {
      ready: "Saved on this device. Every activity opens without internet.",
      saving: "Saving a copy on this device now. You can keep playing.",
      waiting: "Saving starts a few seconds after PracticeWorld opens.",
      partly: "The main activities are saved. Some extra pages still need internet.",
      off: "This browser can't save a copy, so PracticeWorld needs internet here."
    };
    dialog.append(el("h3", "Activities"), el("p", words[practiceOffline.state()]));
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
      drop = button("Remove saved voices", async () => {
        await practiceOffline.ask("remove-voices");
        await check();
        get.focus();
      });
    async function check() {
      const { voices } = await practiceOffline.ask("status"),
        all = voices >= practiceLoader.lazy.dialogue.length;
      status.textContent = all ? "Voices are saved on this device." : "Voices are not saved yet.";
      actions.replaceChildren(...(all ? [drop] : [get]));
    }
    async function download() {
      get.disabled = true;
      bar.hidden = false;
      bar.value = 0;
      status.textContent = "Downloading voices…";
      let ok = false;
      try {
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
    check().catch(() => {
      status.textContent = "Voices can't be checked right now.";
    });
  }
  globalThis.openOffline = openOffline;
})();
