/** ui-share-setup.js — Make a setup link and QR code, and ask before adding a setup someone opened. */
async function openShareSetup() {
  const dialog = dayWorkspace.open("Set up another device", { tools: false });
  dialog.classList.add("share-setup");
  const note = el(
    "p",
    "On the other device, open this link or scan the code. It copies settings and My day, not stickers, notes or progress. Nothing goes through a server.",
    "vs-note"
  );
  const status = el("p", undefined, "vs-note");
  status.setAttribute("role", "status");
  dialog.append(note, status);
  let link;
  try {
    link = location.origin + location.pathname + "#setup=" + (await shareSetup.encode(shareSetup.collect(localStorage)));
  } catch (e) {
    status.textContent = e.message || "This setup can't be shared as a link.";
    return;
  }
  const field = el("label", "Setup link", "vs-field"),
    input = el("input");
  input.id = "setup-link";
  input.readOnly = true;
  input.value = link;
  field.append(input);
  /** Copies the link. If the browser won't, the link is selected for copying by hand. */
  const copy = button("Copy the link", async () => {
    try {
      await navigator.clipboard.writeText(link);
      status.textContent = "Link copied.";
    } catch {
      input.select();
      status.textContent = "Select the link and copy it.";
    }
  });
  const qr = el("div", undefined, "setup-qr");
  qr.setAttribute("role", "img");
  qr.setAttribute("aria-label", "QR code for the setup link");
  dialog.append(field, copy, qr);
  try {
    await practiceLoader.loadAll(practiceLoader.lazy.qr);
    const code = qrcode(0, "M");
    code.addData(link);
    code.make();
    qr.innerHTML = code.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
  } catch {
    qr.replaceChildren(el("p", "The QR code couldn't load. The link above works the same way.", "vs-note"));
  }
}
/** Opens a setup someone shared as a link: says what it would replace on this device and asks first. No thanks changes nothing. */
async function openSharedSetup(hash) {
  try {
    history.replaceState(null, "", location.pathname + location.search);
  } catch {}
  const result = await shareSetup.decode(hash);
  const dialog = dayWorkspace.open("Add this setup?", { tools: false });
  dialog.classList.add("shared-setup");
  if (!result.ok) {
    dialog.append(el("p", result.error, "vs-note"));
    return;
  }
  dialog.append(
    playerTag("This would change "),
    el(
      "p",
      "Someone shared a PracticeWorld setup. It will replace these on this device: " +
        shareSetup.describe(result.data).join(", ") +
        ". Stickers and progress stay as they are.",
      "vs-note"
    )
  );
  const tools = el("div", undefined, "day-actions");
  tools.append(
    button(
      "Add this setup",
      /** Saves every setting from the link and reloads without the link in the address. */
      () => {
        if (playerChanged()) return;
        try {
          // Each setting from the link, saved on this device.
          for (const [k, v] of Object.entries(result.data)) localStorage.setItem(k, v);
        } catch {}
        location.replace(location.pathname + location.search);
      },
      "vs-primary"
    ),
    /** Closes without changing anything. */
    button("No thanks", () => {
      dialog.close();
      announce("Nothing was changed.");
    })
  );
  dialog.append(tools);
}
